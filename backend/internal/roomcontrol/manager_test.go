package roomcontrol

import (
	"context"
	"errors"
	"os"
	"strconv"
	"testing"
	"time"

	"github.com/alicebob/miniredis/v2"
	"github.com/redis/go-redis/v9"
	"long/internal/roompb"
)

func controlDB(t testing.TB) *redis.Client {
	t.Helper()
	db := redis.NewClient(&redis.Options{Addr: miniredis.RunT(t).Addr()})
	t.Cleanup(func() { _ = db.Close() })
	for _, id := range []string{"1", "2"} {
		if err := db.HSet(t.Context(), "room:control:"+id, "desired", "1").Err(); err != nil {
			t.Fatal(err)
		}
	}
	return db
}

func TestStaleOwnerCannotRenewOrRelease(t *testing.T) {
	ctx, db := t.Context(), controlDB(t)
	keys := []string{"room:control:1"}
	claimRoom := func(who string, want int64) {
		t.Helper()
		got, err := claim.Run(ctx, db, keys, who, 10000).Int64()
		if err != nil || got != want {
			t.Fatalf("申请 %d %v", got, err)
		}
	}
	claimRoom("a", 1)
	claimRoom("b", -1)
	if err := db.HSet(ctx, keys[0], "lease_until", 1).Err(); err != nil {
		t.Fatal(err)
	}
	claimRoom("b", 2)
	if ok, err := renew.Run(ctx, db, keys, "a", 1, 10000).Int64(); err != nil || ok != 0 {
		t.Fatal("旧实例续租", ok, err)
	}
	if ok, err := release.Run(ctx, db, keys, "a", "failed", "").Int64(); err != nil || ok != 0 {
		t.Fatal("旧实例释放", ok, err)
	}
	if ok, err := renew.Run(ctx, db, keys, "b", 2, 10000).Int64(); err != nil || ok != 1 {
		t.Fatal("新实例无法续租", ok, err)
	}
}

func TestRoomCapacityQueueOnlyBeforeFirstStart(t *testing.T) {
	ctx, db := t.Context(), controlDB(t)
	keys := []string{"room:control:1"}
	if err := db.HSet(ctx, keys[0], "generation", 2, "new_open", 1).Err(); err != nil {
		t.Fatal(err)
	}
	check := func(state, generation string) {
		t.Helper()
		r, err := db.HGetAll(ctx, keys[0]).Result()
		if err != nil || r["state"] != state || r["generation"] != generation {
			t.Fatalf("容量状态异常 %v %v", r, err)
		}
	}
	run := func(script *redis.Script, args ...any) {
		t.Helper()
		if n, err := script.Run(ctx, db, keys, args...).Int64(); err != nil || n < 1 {
			t.Fatal(n, err)
		}
	}
	run(claim, "a", 10000)
	run(release, "a", "waiting", "等待容量")
	check("waiting", "2")
	run(claim, "b", 10000)
	check("waiting", "2")
	run(renew, "b", 2, 10000)
	run(renew, "b", 2, 10000)
	// 自动开房后，旧的取消排队请求必须失效。
	check("open", "3")
	run(release, "b", "waiting", "等待容量")
	check("starting", "3")
}

func sampleCmd(seq, hp int64) *roompb.Command {
	return &roompb.Command{CommandId: "attack-" + strconv.FormatInt(seq, 10), SessionId: "player", PreviousSeq: seq,
		Input: &roompb.CombatInput{BossId: "boss", MaxHp: 10000, CurrentHp: hp, NowMs: time.Now().UnixMilli(),
			Parts: []*roompb.CombatPart{{Kind: "soft", MaxHp: 10000, CurrentHp: hp}},
			Stats: &roompb.CombatStats{AttackPower: 10, CritDamageMultiplier: 1.5}, State: &roompb.CombatState{}, ClickCount: seq + 1}}
}

func TestTwoRoomsRecoverIndependently(t *testing.T) {
	bin := os.Getenv("LONG_ROOM_TEST_BINARY")
	if bin == "" {
		t.Skip("需要设置 LONG_ROOM_TEST_BINARY")
	}
	db, ctx := controlDB(t), t.Context()
	m, err := New(db, "", "", bin)
	if err != nil {
		t.Fatal(err)
	}
	defer m.Close()
	for _, id := range []string{"1", "2"} {
		if err = m.OpenRoom(ctx, id); err != nil || !m.Ready(ctx, id) {
			t.Fatal("开房", id, err)
		}
	}
	attack := func(ctx context.Context, id string, seq, hp int64, restore bool) int64 {
		t.Helper()
		cmd := sampleCmd(seq, hp)
		res, e := m.Execute(ctx, id, cmd)
		if e != nil || cmd.Restore != restore || res.Seq != seq+1 || res.Output.CurrentHp >= hp {
			t.Fatal("执行失败", cmd.Restore, e, res)
		}
		return res.Output.CurrentHp
	}
	hp := attack(ctx, "1", 0, 10000, true)
	rolledBack := attack(ctx, "1", 1, hp, false)
	if second := attack(ctx, "1", 1, hp, true); second != rolledBack {
		t.Fatal("未提交候选被重复扣血")
	}
	a, b := m.slot("1"), m.slot("2")
	other := b.process.Pid
	if err = a.process.Kill(); err != nil {
		t.Fatal(err)
	}
	<-a.done
	if _, err = m.Execute(ctx, "1", sampleCmd(2, rolledBack)); !errors.Is(err, ErrUnavailable) {
		t.Fatal("异常进程应暂停接单", err)
	}
	if m.Ready(ctx, "1") || !m.Ready(ctx, "2") {
		t.Fatal("通信中断后必须立即停止故障房间的入场，不能等待下一轮探活")
	}
	attack(ctx, "2", 0, 10000, true)
	if err = m.OpenRoom(ctx, "1"); err != nil {
		t.Fatal(err)
	}
	if m.RoomEpoch(ctx, "1") != 2 || m.RoomEpoch(ctx, "2") != 1 || b.process.Pid != other {
		t.Fatal("重启影响了其他房间")
	}
	attack(ctx, "1", 2, rolledBack, true)
	if err = db.HSet(ctx, "room:control:1", "desired", "0").Err(); err != nil {
		t.Fatal(err)
	}
	if err = m.CloseRoom(ctx, "1"); err != nil || m.Ready(ctx, "1") || !m.Ready(ctx, "2") {
		t.Fatal("关闭房间失败", err)
	}
	if err = m.OpenRoom(ctx, "1"); !errors.Is(err, ErrUnavailable) {
		t.Fatal("关闭中的房间不应重开", err)
	}
}
