// Package roomcontrol 管理单房租约、进程及串行战斗流。
package roomcontrol

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"
	"log/slog"
	"os"
	"path/filepath"
	"strconv"
	"sync"
	"sync/atomic"
	"time"

	"github.com/redis/go-redis/v9"
	"google.golang.org/grpc"
	"google.golang.org/grpc/backoff"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/credentials/insecure"
	"google.golang.org/grpc/status"
	"google.golang.org/protobuf/proto"
	"long/internal/roompb"
)

const lease = 12 * time.Second

var ErrUnavailable = errors.New("战斗房间恢复中")

type Manager struct {
	db                   redis.UniversalClient
	prefix, root, worker string
	runner               *grpc.ClientConn
	rooms                sync.Map
	rules                atomic.Pointer[roompb.BattleLease]
	temporary            bool
	reportOnline         func(int)
}

type room struct {
	mu       sync.Mutex
	checking atomic.Bool
	online   int
	until    atomic.Int64
	epoch    atomic.Uint64
	owner    *roompb.Owner
	conn     *grpc.ClientConn
	process  *os.Process
	done     <-chan struct{}
	stream   roompb.Room_PlayClient
	cancel   context.CancelFunc
	last     int64
	boss     string
	retryAt  time.Time
	failures int
}

func dial(path string) (*grpc.ClientConn, error) {
	return grpc.NewClient("unix://"+path,
		grpc.WithTransportCredentials(insecure.NewCredentials()),
		grpc.WithConnectParams(grpc.ConnectParams{Backoff: backoff.Config{
			BaseDelay: 25 * time.Millisecond, Multiplier: 1.5, Jitter: 0.2, MaxDelay: 250 * time.Millisecond,
		}, MinConnectTimeout: time.Second}),
		grpc.WithDefaultCallOptions(grpc.MaxCallRecvMsgSize(256<<10), grpc.MaxCallSendMsgSize(256<<10)))
}

// 生产连接执行器。显式指定本机二进制时，使用私有临时目录运行相同的 gRPC 服务。
func New(db redis.UniversalClient, prefix, root, worker string) (*Manager, error) {
	m := &Manager{db: db, prefix: prefix + "room:control:", root: root, worker: worker}
	if worker != "" {
		info, err := os.Stat(worker)
		if err != nil || !info.Mode().IsRegular() || info.Mode()&0111 == 0 {
			return nil, errors.New("房间程序不可执行")
		}
		if root == "" {
			m.temporary = true
			m.root, err = os.MkdirTemp("", "lr-")
			if err != nil {
				return nil, err
			}
		} else if !filepath.IsAbs(root) || filepath.Clean(root) != root || root == "/" {
			return nil, errors.New("本机战斗目录必须使用独立绝对路径")
		} else if err = os.MkdirAll(root, 0700); err != nil {
			return nil, err
		}
	} else {
		if !filepath.IsAbs(root) {
			return nil, errors.New("房间运行目录必须为绝对路径")
		}
		conn, err := dial(filepath.Join(root, "runner.sock"))
		if err != nil {
			return nil, err
		}
		m.runner = conn
	}
	return m, nil
}

func validID(id string) bool {
	n, e := strconv.ParseUint(id, 10, 32)
	return e == nil && n > 0 && strconv.FormatUint(n, 10) == id
}

func (m *Manager) slot(id string) *room {
	v, ok := m.rooms.Load(id)
	if !ok {
		v, _ = m.rooms.LoadOrStore(id, &room{})
	}
	return v.(*room)
}

// 启动前设置，租约丢失时立即扣回该进程最后上报的人数。
func (m *Manager) OnBattleSubscribers(report func(int)) {
	m.reportOnline = report
}

func (m *Manager) updateOnline(r *room, online int) {
	if m.reportOnline != nil && r.online != online {
		m.reportOnline(online - r.online)
	}
	r.online = online
}

func (m *Manager) SetBattleRules(rules []*roompb.RateRule, debounceMs int64) {
	m.rules.Store(&roompb.BattleLease{Rules: rules, DebounceMs: debounceMs})
}

// 长轮询不能占用续租锁。换代后原连接会关闭，落库还要再次核对所有者。
func (m *Manager) BattleClient(id string) (*roompb.Owner, roompb.DirectClient, error) {
	v, ok := m.rooms.Load(id)
	if !ok {
		return nil, nil, ErrUnavailable
	}
	r := v.(*room)
	r.mu.Lock()
	defer r.mu.Unlock()
	if r.conn == nil || r.until.Load() <= time.Now().UnixMilli() {
		return nil, nil, ErrUnavailable
	}
	return r.owner, roompb.NewDirectClient(r.conn), nil
}

func (m *Manager) Invalidate(id string, epoch uint64) {
	if v, ok := m.rooms.Load(id); ok {
		r := v.(*room)
		r.mu.Lock()
		defer r.mu.Unlock()
		if r.owner != nil && r.owner.Epoch == epoch {
			m.disconnect(r, "starting", "房间同步中断，正在恢复检查点")
		}
	}
}

func (m *Manager) Ready(_ context.Context, id string) bool {
	v, ok := m.rooms.Load(id)
	return ok && v.(*room).until.Load() > time.Now().UnixMilli()
}

func (m *Manager) RoomEpoch(_ context.Context, id string) uint64 {
	if v, ok := m.rooms.Load(id); ok {
		return v.(*room).epoch.Load()
	}
	return 0
}

const redisNow = `
local t=redis.call('TIME')
local now=t[1]*1000+math.floor(t[2]/1000)
`

var claim = redis.NewScript(redisNow + `
if redis.call('HGET',KEYS[1],'desired')~='1' then return 0 end
if tonumber(redis.call('HGET',KEYS[1],'lease_until') or 0)>now then return -1 end
local epoch=redis.call('HINCRBY',KEYS[1],'epoch',1)
redis.call('HSET',KEYS[1],'lease_until',now+ARGV[2],'instance',ARGV[1])
if redis.call('HGET',KEYS[1],'state')~='waiting' then redis.call('HSET',KEYS[1],'state','starting') end
return epoch`)

var renew = redis.NewScript(redisNow + `
local r=redis.call('HMGET',KEYS[1],'desired','instance','epoch','lease_until','state')
if r[1]~='1' or r[2]~=ARGV[1] or r[3]~=ARGV[2] or tonumber(r[4] or 0)<=now then return 0 end
if r[5]=='waiting' then redis.call('HINCRBY',KEYS[1],'generation',1) end
redis.call('HSET',KEYS[1],'lease_until',now+ARGV[3],'state','open')
redis.call('HDEL',KEYS[1],'error','new_open')
return 1`)

var release = redis.NewScript(`
if redis.call('HGET',KEYS[1],'instance')~=ARGV[1] then return 0 end
redis.call('HSET',KEYS[1],'lease_until',0)
if redis.call('HGET',KEYS[1],'desired')=='1' then
 local state=ARGV[2]
 if state=='waiting' and redis.call('HGET',KEYS[1],'new_open')~='1' then state='starting' end
 redis.call('HSET',KEYS[1],'state',state,'error',ARGV[3])
end
return 1`)

func (m *Manager) OpenRoom(ctx context.Context, id string) error {
	if !validID(id) {
		return ErrUnavailable
	}
	r := m.slot(id)
	r.mu.Lock()
	defer r.mu.Unlock()
	r.failures = 0
	return m.ensure(ctx, id, r)
}

func (m *Manager) ensure(ctx context.Context, id string, r *room) error {
	if r.conn != nil {
		if err := m.check(ctx, r, false); err == nil {
			return nil
		}
		m.disconnect(r, "starting", "房间连接中断，正在恢复")
	}
	var token [16]byte
	if _, err := rand.Read(token[:]); err != nil {
		return err
	}
	instance := hex.EncodeToString(token[:])
	epoch, err := claim.Run(ctx, m.db, []string{m.prefix + id}, instance, lease.Milliseconds()).Int64()
	if err != nil {
		return err
	}
	if epoch <= 0 {
		return ErrUnavailable
	}
	r.owner = &roompb.Owner{RoomId: id, Epoch: uint64(epoch), InstanceId: instance}
	r.epoch.Store(uint64(epoch))
	ctx, cancel := context.WithTimeout(ctx, 9*time.Second)
	defer cancel()
	err = m.start(ctx, r)
	if err == nil {
		err = m.check(ctx, r, true)
	}
	if err != nil {
		state, reason := "failed", "房间程序未就绪"
		if status.Code(err) == codes.ResourceExhausted {
			state, reason = "waiting", "主机内存或房间容量不足"
			r.retryAt = time.Now().Add(5 * time.Second)
		} else {
			delays := [...]time.Duration{5 * time.Second, 15 * time.Second, 30 * time.Second}
			r.retryAt = time.Now().Add(delays[min(r.failures, len(delays)-1)])
			r.failures++
			if r.failures > len(delays) {
				reason = "启动重试次数已用完，请检查执行器后重试"
			}
		}
		m.disconnect(r, state, reason)
		slog.Warn("战斗房间启动失败", "房间", id, "代次", epoch, "原因", err)
		return err
	}
	r.failures = 0
	r.retryAt = time.Time{}
	slog.Info("战斗房间已就绪", "房间", id, "代次", epoch)
	return nil
}

func (m *Manager) check(ctx context.Context, r *room, startup bool) error {
	if !startup {
		var cancel context.CancelFunc
		ctx, cancel = context.WithTimeout(ctx, time.Second)
		defer cancel()
	}
	result, err := roompb.NewRoomClient(r.conn).Inspect(ctx, r.owner, grpc.WaitForReady(startup))
	if err != nil {
		return err
	}
	if !result.Ready || !proto.Equal(result.Owner, r.owner) {
		return ErrUnavailable
	}
	deadline := time.Now().Add(lease - time.Second).UnixMilli()
	ok, err := renew.Run(ctx, m.db, []string{m.prefix + r.owner.RoomId}, r.owner.InstanceId, r.owner.Epoch, lease.Milliseconds()).Int()
	if err != nil {
		return err
	}
	if ok != 1 {
		return ErrUnavailable
	}
	if rules := m.rules.Load(); rules != nil {
		progress, err := roompb.NewDirectClient(r.conn).Renew(ctx, &roompb.BattleLease{
			Owner: r.owner, UntilMs: deadline, Rules: rules.Rules, DebounceMs: rules.DebounceMs,
		})
		if err != nil {
			return err
		}
		m.updateOnline(r, int(progress.Online))
	}
	r.until.Store(deadline)
	return nil
}

func (r *room) resetStream() {
	if r.cancel != nil {
		r.cancel()
		r.cancel = nil
	}
	r.stream = nil
	r.boss = ""
}

func (m *Manager) disconnect(r *room, state, reason string) {
	r.until.Store(0)
	m.updateOnline(r, 0)
	r.resetStream()
	if r.conn != nil {
		if m.rules.Load() != nil && state != "draining" && r.owner != nil {
			drain, cancel := context.WithTimeout(context.Background(), 300*time.Millisecond)
			_, _ = roompb.NewRoomClient(r.conn).Drain(drain, r.owner)
			cancel()
		}
		_ = r.conn.Close()
		r.conn = nil
	}
	if r.process != nil {
		_ = r.process.Kill()
		<-r.done
		r.process = nil
	}
	if r.owner != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
		defer cancel()
		if err := release.Run(ctx, m.db, []string{m.prefix + r.owner.RoomId}, r.owner.InstanceId, state, reason).Err(); err != nil {
			slog.Warn("释放房间租约失败", "房间", r.owner.RoomId, "原因", err)
		}
		r.owner = nil
	}
}

// 每个房间独立检查。房间启动超时或执行器离线不会延迟其余房间的续租。
func (m *Manager) Run(ctx context.Context, list func(context.Context) ([]string, error)) {
	var wg sync.WaitGroup
	defer wg.Wait()
	ticker := time.NewTicker(2 * time.Second)
	defer ticker.Stop()
	for ctx.Err() == nil {
		ids, err := list(ctx)
		if err != nil && ctx.Err() == nil {
			slog.Error("读取房间目录失败", "原因", err)
		}
		for _, id := range ids {
			if !validID(id) {
				continue
			}
			r := m.slot(id)
			if !r.checking.CompareAndSwap(false, true) {
				continue
			}
			wg.Go(func() {
				defer r.checking.Store(false)
				r.mu.Lock()
				defer r.mu.Unlock()
				if r.failures > 3 || time.Now().Before(r.retryAt) {
					return
				}
				if e := m.ensure(ctx, id, r); e != nil && !errors.Is(e, ErrUnavailable) && r.failures == 0 && r.retryAt.IsZero() && ctx.Err() == nil {
					slog.Warn("房间续租失败", "房间", id, "原因", e)
				}
			})
		}
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
		}
	}
}

func (m *Manager) CloseRoom(ctx context.Context, id string) error {
	if !validID(id) {
		return ErrUnavailable
	}
	r := m.slot(id)
	r.mu.Lock()
	defer r.mu.Unlock()
	r.until.Store(0)
	if r.conn != nil {
		r.resetStream()
		drain, cancel := context.WithTimeout(ctx, time.Second)
		_, _ = roompb.NewRoomClient(r.conn).Drain(drain, r.owner)
		cancel()
	}
	m.disconnect(r, "draining", "")
	if m.runner != nil {
		// 后台重启后，尚未关完的房间也必须能按持久化的身份继续关闭。
		fields, err := m.db.HMGet(ctx, m.prefix+id, "desired", "epoch", "instance").Result()
		if err != nil {
			return err
		}
		if fields[0] != "0" {
			return ErrUnavailable
		}
		if fields[1] == nil {
			return nil
		}
		epoch, err := strconv.ParseUint(fmt.Sprint(fields[1]), 10, 64)
		if err != nil {
			return err
		}
		stop, cancel := context.WithTimeout(ctx, 10*time.Second)
		defer cancel()
		_, err = roompb.NewRunnerClient(m.runner).Stop(stop, &roompb.Owner{RoomId: id, Epoch: epoch, InstanceId: fmt.Sprint(fields[2])})
		return err
	}
	return nil
}

func (m *Manager) Close() error {
	m.rooms.Range(func(_, v any) bool {
		r := v.(*room)
		r.mu.Lock()
		m.disconnect(r, "starting", "")
		r.mu.Unlock()
		return true
	})
	if m.runner != nil {
		return m.runner.Close()
	}
	if m.temporary {
		return os.RemoveAll(m.root)
	}
	return nil
}
