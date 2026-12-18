package core

import (
	"context"
	"errors"
	"slices"
	"strconv"
	"strings"
	"time"

	"github.com/redis/go-redis/v9"
)

const fallbackRoomID = "1"
const hallRoomID = "hall"

var ErrRoomNotFound = errors.New("room not found")
var ErrRoomSwitchCooldown = errors.New("room switch cooldown")
var ErrRoomNotJoinable = errors.New("room not joinable")
var ErrBattleLocked = errors.New("战斗中不能执行此操作")
var ErrRoomWindowClosed = errors.New("场间选择已结束")
var ErrRoomCommandConflict = errors.New("房间命令编号重复或无效")
var ErrRoomGenerationConflict = errors.New("房间代次已变化")
var ErrRoomStartFailed = errors.New("房间服务未就绪")

// RoomLifecycle 的 OpenRoom 必须等到对应的战斗进程就绪才返回。
type RoomLifecycle interface {
	OpenRoom(context.Context, string) error
	CloseRoom(context.Context, string) error
	Ready(context.Context, string) bool
}

func (s *Store) SetRoomLifecycle(lifecycle RoomLifecycle) {
	s.roomLifecycle = lifecycle
}

// RoomConfig 控制可加入房间列表与主动退出后的入房冷却。
type RoomConfig struct {
	Enabled        bool
	Count          int
	DefaultRoom    string
	SwitchCooldown time.Duration
}

// RoomInfo 描述一个可选房间的当前运行态。
type RoomInfo struct {
	RoomStatus
	AdminSettlement    *RoomSettlementStatus `json:"-"`
	ID                 string                `json:"id"`
	DisplayName        string                `json:"displayName"`
	Current            bool                  `json:"current"`
	Joinable           bool                  `json:"joinable"`
	OnlineCount        int                   `json:"onlineCount"`
	CycleEnabled       bool                  `json:"cycleEnabled"`
	QueueID            string                `json:"queueId"`
	CurrentBossID      string                `json:"currentBossId,omitempty"`
	CurrentBossName    string                `json:"currentBossName,omitempty"`
	CurrentBossStatus  string                `json:"currentBossStatus,omitempty"`
	CurrentBossHP      int64                 `json:"currentBossHp,omitempty"`
	CurrentBossMaxHP   int64                 `json:"currentBossMaxHp,omitempty"`
	CurrentBossAvgHP   int64                 `json:"currentBossAvgHp,omitempty"`
	CooldownRemainingS int64                 `json:"cooldownRemainingSeconds,omitempty"`
}

// RoomList 是玩家视角的房间列表。
type RoomList struct {
	Session                        *RoomSession `json:"session"`
	ServerTime                     int64        `json:"serverTime"`
	CurrentRoomID                  string       `json:"currentRoomId"`
	SwitchCooldownRemainingSeconds int64        `json:"switchCooldownRemainingSeconds"`
	Rooms                          []RoomInfo   `json:"rooms"`
}

// RoomSwitchResult 是切房成功后的返回载荷。
type RoomSwitchResult struct {
	Session                  *RoomSession `json:"session"`
	ServerTime               int64        `json:"serverTime"`
	CurrentRoomID            string       `json:"currentRoomId"`
	CooldownUntil            int64        `json:"cooldownUntil,omitempty"`
	CooldownRemainingSeconds int64        `json:"cooldownRemainingSeconds,omitempty"`
	Rooms                    []RoomInfo   `json:"rooms"`
}

func normalizeRoomConfig(cfg RoomConfig) RoomConfig {
	if cfg.Count <= 0 {
		cfg.Count = 1
	}
	defaultRoom := strings.TrimSpace(cfg.DefaultRoom)
	if !slices.Contains(configuredRoomIDsFromCount(cfg.Count), defaultRoom) {
		defaultRoom = fallbackRoomID
	}
	if cfg.SwitchCooldown < 0 {
		cfg.SwitchCooldown = 0
	}
	cfg.DefaultRoom = defaultRoom
	return cfg
}

func (s *Store) configuredRoomIDs() []string {
	return configuredRoomIDsFromCount(s.roomCount())
}

func configuredRoomIDsFromCount(count int) []string {
	if count <= 0 {
		count = 1
	}
	ids := make([]string, 0, count)
	for i := 1; i <= count; i++ {
		ids = append(ids, strconv.Itoa(i))
	}
	return ids
}

func (s *Store) defaultRoomID() string {
	roomID := strings.TrimSpace(s.roomConfig.DefaultRoom)
	if roomID == "" {
		return fallbackRoomID
	}
	return roomID
}

func (s *Store) isKnownRoom(roomID string) bool {
	roomID = strings.TrimSpace(roomID)
	if roomID == "" {
		return false
	}
	id, err := strconv.Atoi(roomID)
	return err == nil && id > 0 && id <= s.roomCount() && strconv.Itoa(id) == roomID
}

func isHallRoomID(roomID string) bool {
	return strings.EqualFold(strings.TrimSpace(roomID), hallRoomID)
}

func (s *Store) normalizeRoomID(roomID string) string {
	roomID = strings.TrimSpace(roomID)
	if isHallRoomID(roomID) {
		return hallRoomID
	}
	if s.isKnownRoom(roomID) {
		return roomID
	}
	return s.defaultRoomID()
}

func (s *Store) playerRoomKey(nickname string) string {
	return s.playerRoomPrefix + strings.TrimSpace(nickname)
}

func (s *Store) playerRoomCooldownKey(nickname string) string {
	return s.playerRoomCooldownPrefix + strings.TrimSpace(nickname)
}

func (s *Store) roomNamesKey() string {
	return s.namespace + "room:names"
}

func (s *Store) bossCurrentKeyForRoom(roomID string) string {
	return s.bossCurrentKey + ":" + s.normalizeRoomID(roomID)
}

func (s *Store) bossCycleKeyForRoom(roomID string) string {
	return s.bossCycleKey + ":" + s.normalizeRoomID(roomID)
}

func (s *Store) queueIDForRoom(roomID string) string {
	return s.normalizeRoomID(roomID)
}

func (s *Store) combatRoomID(roomID string) string {
	if isHallRoomID(roomID) {
		return s.defaultRoomID()
	}
	return s.normalizeRoomID(roomID)
}

func defaultRoomDisplayName(roomID string) string {
	return "房间 " + strings.TrimSpace(roomID)
}

func (s *Store) GetRoomDisplayName(ctx context.Context, roomID string) (string, error) {
	roomID = strings.TrimSpace(roomID)
	if !s.isKnownRoom(roomID) {
		return "", ErrRoomNotFound
	}
	displayName, err := s.client.HGet(ctx, s.roomNamesKey(), roomID).Result()
	if err != nil {
		if errors.Is(err, redis.Nil) {
			return defaultRoomDisplayName(roomID), nil
		}
		return "", err
	}
	displayName = strings.TrimSpace(displayName)
	if displayName == "" {
		return defaultRoomDisplayName(roomID), nil
	}
	return displayName, nil
}

func (s *Store) SetRoomDisplayName(ctx context.Context, roomID string, displayName string) error {
	roomID = strings.TrimSpace(roomID)
	if !s.isKnownRoom(roomID) {
		return ErrRoomNotFound
	}
	displayName = strings.TrimSpace(displayName)
	if displayName == "" {
		return s.client.HDel(ctx, s.roomNamesKey(), roomID).Err()
	}
	return s.client.HSet(ctx, s.roomNamesKey(), roomID, displayName).Err()
}

func (s *Store) ResolvePlayerRoom(ctx context.Context, nickname string) (string, error) {
	normalizedNickname, ok := normalizeNickname(nickname)
	if !ok {
		return hallRoomID, nil
	}
	if s.roomLifecycle != nil {
		// 升级前的房间偏好没有冻结快照，必须重新入房。
		roomID, err := s.client.HGet(ctx, s.roomSessionKey(normalizedNickname), "room_id").Result()
		if errors.Is(err, redis.Nil) || err == nil && !s.isKnownRoom(roomID) {
			return hallRoomID, nil
		}
		return roomID, err
	}
	value, err := s.client.Get(ctx, s.playerRoomKey(normalizedNickname)).Result()
	if err != nil {
		if errors.Is(err, redis.Nil) {
			return hallRoomID, nil
		}
		return "", err
	}
	return s.normalizeRoomID(value), nil
}

func (s *Store) ListRooms(ctx context.Context, nickname string) (RoomList, error) {
	if s.roomLifecycle != nil {
		if err := s.initRoomRegistry(ctx); err != nil {
			return RoomList{}, err
		}
	}
	view, err := s.GetRoomSession(ctx, nickname)
	if err != nil {
		return RoomList{}, err
	}
	remaining, err := s.roomSwitchCooldownRemaining(ctx, nickname)
	if err != nil {
		return RoomList{}, err
	}
	rooms, err := s.roomInfos(ctx, view.CurrentRoomID, remaining)
	if err != nil {
		return RoomList{}, err
	}
	return RoomList{
		Session:                        view.Session,
		ServerTime:                     view.ServerTime,
		CurrentRoomID:                  view.CurrentRoomID,
		SwitchCooldownRemainingSeconds: remaining,
		Rooms:                          rooms,
	}, nil
}

func (s *Store) SwitchPlayerRoom(ctx context.Context, nickname string, targetRoomID string) (RoomSwitchResult, error) {
	normalizedNickname, err := s.validatedNickname(nickname)
	if err != nil {
		return RoomSwitchResult{}, err
	}
	targetRoomID = strings.TrimSpace(targetRoomID)
	if !isHallRoomID(targetRoomID) && !s.isKnownRoom(targetRoomID) {
		return RoomSwitchResult{}, ErrRoomNotFound
	}
	if s.roomLifecycle != nil {
		return s.enterBattleRoom(ctx, normalizedNickname, targetRoomID)
	}

	now := s.now().UnixMilli()
	currentRoomID, err := s.ResolvePlayerRoom(ctx, normalizedNickname)
	if err != nil {
		return RoomSwitchResult{}, err
	}
	cooldownUntil, err := s.roomSwitchCooldownUntilMS(ctx, normalizedNickname)
	if err != nil {
		return RoomSwitchResult{}, err
	}
	if !isHallRoomID(targetRoomID) && targetRoomID != currentRoomID && cooldownUntil > now {
		return RoomSwitchResult{}, ErrRoomSwitchCooldown
	}
	if !isHallRoomID(targetRoomID) && targetRoomID != currentRoomID {
		joinable, err := s.roomJoinable(ctx, targetRoomID)
		if err != nil {
			return RoomSwitchResult{}, err
		}
		if !joinable {
			return RoomSwitchResult{}, ErrRoomNotJoinable
		}
	}

	nextCooldownUntil := cooldownUntil
	if nextCooldownUntil <= now {
		nextCooldownUntil = 0
	}
	pipe := s.client.TxPipeline()
	pipe.Set(ctx, s.playerRoomKey(normalizedNickname), targetRoomID, 0)
	if !isHallRoomID(currentRoomID) && targetRoomID != currentRoomID && s.roomConfig.SwitchCooldown > 0 {
		nextCooldownUntil = now + s.roomConfig.SwitchCooldown.Milliseconds()
		pipe.Set(ctx, s.playerRoomCooldownKey(normalizedNickname), nextCooldownUntil, s.roomConfig.SwitchCooldown)
	}
	if _, err := pipe.Exec(ctx); err != nil {
		return RoomSwitchResult{}, err
	}

	remaining := roomCooldownSeconds(nextCooldownUntil, now)
	rooms, err := s.roomInfos(ctx, targetRoomID, remaining)
	if err != nil {
		return RoomSwitchResult{}, err
	}
	return RoomSwitchResult{
		CurrentRoomID:            targetRoomID,
		CooldownUntil:            nextCooldownUntil / 1000,
		CooldownRemainingSeconds: remaining,
		Rooms:                    rooms,
	}, nil
}

// Redis 和准入脚本均使用毫秒，展示剩余秒数时向上取整。
func roomCooldownSeconds(untilMS, nowMS int64) int64 {
	return (max(0, untilMS-nowMS) + 999) / 1000
}

func (s *Store) roomSwitchCooldownRemaining(ctx context.Context, nickname string) (int64, error) {
	until, err := s.roomSwitchCooldownUntilMS(ctx, nickname)
	if err != nil {
		return 0, err
	}
	return roomCooldownSeconds(until, s.now().UnixMilli()), nil
}

func (s *Store) roomSwitchCooldownUntilMS(ctx context.Context, nickname string) (int64, error) {
	normalizedNickname, ok := normalizeNickname(nickname)
	if !ok {
		return 0, nil
	}
	value, err := s.client.Get(ctx, s.playerRoomCooldownKey(normalizedNickname)).Result()
	if err != nil {
		if errors.Is(err, redis.Nil) {
			return 0, nil
		}
		return 0, err
	}
	return int64FromString(value), nil
}

// 大厅只需要血量、名字、状态和队列平均血量。所有房间共享两次管线读取，不反序列化部位和掉落表。
func (s *Store) roomInfos(ctx context.Context, currentRoomID string, cooldownRemaining int64) ([]RoomInfo, error) {
	return s.roomInfosWithControls(ctx, currentRoomID, cooldownRemaining, nil)
}

// 广播同时需要每个房间的场间窗口，复用同一组控制记录可避免状态与窗口来自不同批次。
func (s *Store) roomInfosWithControls(ctx context.Context, currentRoomID string, cooldownRemaining int64, controls map[string]*redis.MapStringStringCmd) ([]RoomInfo, error) {
	ids := s.configuredRoomIDs()
	pipe := s.client.Pipeline()
	names := pipe.HGetAll(ctx, s.roomNamesKey())
	type summary struct {
		boss, cycle *redis.SliceCmd
		control     *redis.MapStringStringCmd
		count       *redis.IntCmd
		queue       []string
	}
	requests := make([]summary, len(ids))
	for i, id := range ids {
		requests[i].boss = pipe.HMGet(ctx, s.bossCurrentKeyForRoom(id), "id", "name", "status", "current_hp", "max_hp")
		requests[i].cycle = pipe.HMGet(ctx, s.bossCycleKeyForRoom(id), "enabled", bossCycleQueueField)
		if s.roomLifecycle != nil {
			requests[i].control = pipe.HGetAll(ctx, s.roomControlKey(id))
			if controls != nil {
				controls[id] = requests[i].control
			}
			requests[i].count = pipe.HLen(ctx, s.roomMembersKey(id))
		}
	}
	// 单间旧数据类型异常不能让其他房间已提交的入房请求无法返回新会话。
	// 连接故障和全局目录故障仍向调用方报告，避免给出虚假的空目录。
	if _, err := pipe.Exec(ctx); err != nil && (s.roomLifecycle == nil || names.Err() != nil || !isRedisWrongTypeError(err)) {
		return nil, err
	}
	templates := make(map[string]*redis.SliceCmd)
	for i := range requests {
		query := &requests[i]
		query.queue = decodeBossCycleQueue(stringValue(query.cycle.Val(), 1))
		for _, template := range query.queue {
			if templates[template] == nil {
				templates[template] = pipe.HMGet(ctx, s.bossTemplateKey(template), "max_hp")
			}
		}
		if id := stringValue(query.boss.Val(), 0); s.roomLifecycle == nil && id != "" {
			query.count = pipe.ZCard(ctx, s.bossDamageKey(id))
		}
	}
	if pipe.Len() > 0 {
		if _, err := pipe.Exec(ctx); err != nil && (s.roomLifecycle == nil || !isRedisWrongTypeError(err)) {
			return nil, err
		}
	}
	rooms := make([]RoomInfo, len(ids))
	for i, id := range ids {
		query := requests[i]
		boss := query.boss.Val()
		enabled := stringValue(query.cycle.Val(), 0) == "1"
		status := stringValue(boss, 2)
		info := RoomInfo{
			ID: id, DisplayName: firstNonEmpty(strings.TrimSpace(names.Val()[id]), defaultRoomDisplayName(id)),
			Current: id == currentRoomID, Joinable: enabled || status == bossStatusActive, CycleEnabled: enabled,
			QueueID: s.queueIDForRoom(id), CooldownRemainingS: cooldownRemaining,
			CurrentBossID: stringValue(boss, 0), CurrentBossName: stringValue(boss, 1), CurrentBossStatus: status,
			CurrentBossHP: int64Value(boss, 3), CurrentBossMaxHP: int64Value(boss, 4),
		}
		if query.count != nil {
			info.OnlineCount = int(query.count.Val())
		}
		if query.control != nil {
			record := query.control.Val()
			info.RoomStatus = s.roomStatus(ctx, id, record, info.OnlineCount)
			if query.boss.Err() != nil || query.cycle.Err() != nil || query.control.Err() != nil ||
				query.count.Err() != nil || record["generation"] == "" || record["desired"] != "0" && record["desired"] != "1" {
				info.State, info.Joinable, info.LastError = "failed", false, "房间数据异常，请核查房间目录"
				rooms[i] = info
				continue
			}
			info.AdminSettlement = roomSettlementStatus(record)
			info.Joinable = info.Joinable && info.State == "open" && info.Phase != phaseAwaiting && info.Phase != phaseSettling &&
				(info.Phase != phaseIntermission || int64FromString(record["deadline_at"]) > s.now().UnixMilli())
		}
		// 各模板血量可能接近 int64 上限，先拆成商和余数再求均值。
		var count int64
		for _, template := range query.queue {
			if templates[template].Err() != nil {
				info.State, info.Joinable, info.LastError = "failed", false, "循环队列的 Boss 模板数据异常"
				count = 0
				break
			}
			if templates[template].Val()[0] != nil {
				count++
			}
		}
		if count > 0 {
			var remainder int64
			for _, template := range query.queue {
				v := templates[template].Val()
				if v[0] == nil {
					continue
				}
				hp := maxInt64(1, int64Value(v, 0))
				info.CurrentBossAvgHP += hp / count
				remainder += hp % count
			}
			info.CurrentBossAvgHP += remainder / count
		}
		rooms[i] = info
	}
	return rooms, nil
}

func (s *Store) roomJoinable(ctx context.Context, roomID string) (bool, error) {
	boss, err := s.currentBossForRoom(ctx, roomID)
	if err != nil {
		return false, err
	}
	if boss != nil && boss.Status == bossStatusActive {
		return true, nil
	}
	return s.bossCycleEnabledForRoom(ctx, roomID)
}

func (s *Store) RoomEpoch(ctx context.Context, id string) uint64 {
	if r, ok := s.roomLifecycle.(interface {
		RoomEpoch(context.Context, string) uint64
	}); ok {
		return r.RoomEpoch(ctx, id)
	}
	return 0
}

// RoomsReady 用于发布验收。单个房间故障不会让存活探针或其他房间不可用。
func (s *Store) RoomsReady(ctx context.Context) bool {
	if s.roomLifecycle == nil || s.direct != nil && s.direct.stopping.Load() {
		return false
	}
	ids, err := s.openRoomIDs(ctx, true)
	if err != nil {
		return false
	}
	for _, id := range ids {
		if !s.roomLifecycle.Ready(ctx, id) {
			return false
		}
	}
	return true
}
