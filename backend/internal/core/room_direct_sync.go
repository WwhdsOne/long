package core

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"sync"
	"time"

	"google.golang.org/grpc"
	"google.golang.org/protobuf/proto"

	"long/internal/roompb"
)

// 一个房间只挂一个等待请求。网络等待期间允许玩家重连、管理员关房和独立续租。
func (s *Store) syncBattle(ctx context.Context, room, bossID string) (changed, again bool, err error) {
	unlock := s.lockRoom(room)
	b, err := s.ensureBattle(ctx, room, bossID)
	unlock()
	if err != nil {
		return false, false, err
	}
	cp, err := b.next(ctx, false)
	if err != nil {
		return false, false, err
	}
	defer s.lockRoom(room)()
	if s.serialRoom(room).battle != b || s.direct.stopping.Load() || ctx.Err() != nil {
		return false, false, nil
	}
	progress, err := s.applyBattle(ctx, b, cp)
	if err != nil {
		if errors.Is(err, ErrRoomCommandConflict) || errors.Is(err, ErrRoomGenerationConflict) || errors.Is(err, ErrBattleLocked) {
			s.invalidateBattle(b)
		}
		return false, false, err
	}
	if cp.DefeatedAtMs > 0 {
		s.serialRoom(room).battle = nil
		return true, false, s.recoverRoomSettlement(ctx, room, bossID)
	}
	return cp.Seq != cp.PreviousSeq, !progress.Frozen, nil
}

func (b *battleStream) next(ctx context.Context, freeze bool) (*roompb.Checkpoint, error) {
	ctx, cancel := context.WithTimeout(ctx, 8*time.Second)
	defer cancel()
	return b.client.Next(ctx, &roompb.CheckpointRequest{Owner: b.owner, BossId: b.boss.ID, Freeze: freeze}, grpc.MaxCallRecvMsgSize(checkpointMaxBytes))
}

func (s *Store) invalidateBattle(b *battleStream) {
	s.serialRoom(b.owner.RoomId).battle = nil
	s.direct.manager.Invalidate(b.owner.RoomId, b.owner.Epoch)
}

func (s *Store) applyBattle(ctx context.Context, b *battleStream, cp *roompb.Checkpoint) (*roompb.BattleProgress, error) {
	if cp == nil || !proto.Equal(b.owner, cp.Owner) || cp.BossId != b.boss.ID || cp.PreviousSeq != b.seq ||
		!s.roomLifecycle.Ready(ctx, b.owner.RoomId) || s.RoomEpoch(ctx, b.owner.RoomId) != b.owner.Epoch {
		return nil, ErrRoomGenerationConflict
	}
	if cp.Seq == cp.PreviousSeq {
		if cp.CurrentHp != cp.PreviousHp || cp.DefeatedAtMs != 0 || len(cp.Players) != 0 || cp.TimestampMs <= 0 || cp.TimestampMs > s.now().UnixMilli()+10000 {
			return nil, ErrRoomCommandConflict
		}
		return &roompb.BattleProgress{CommittedSeq: cp.Seq, AcceptedSeq: cp.Seq}, s.recordBattleClock(ctx, b, cp.TimestampMs)
	}
	replayed, err := s.commitRoomCheckpoint(ctx, cp)
	if err != nil {
		return nil, err
	}
	if !replayed {
		s.applyBattleRisk(ctx, b, cp)
	}
	// 提交后才确认。若确认应答丢失，重发同一序号，既不重复扣血也不重发奖励。
	ack := &roompb.CheckpointAck{Owner: b.owner, BossId: cp.BossId, Seq: cp.Seq}
	for range 2 {
		ackCtx, cancel := context.WithTimeout(ctx, time.Second)
		progress, confirmErr := b.client.Confirm(ackCtx, ack)
		cancel()
		if confirmErr == nil {
			if progress.BossId != cp.BossId || progress.CommittedSeq != cp.Seq || progress.AcceptedSeq < cp.Seq {
				return nil, ErrRoomGenerationConflict
			}
			b.seq = cp.Seq
			return progress, nil
		}
		err = confirmErr
		if ctx.Err() != nil {
			break
		}
	}
	// 无法确定对端是否已进入下一批，不允许继续沿用旧序号。
	return nil, errors.Join(ErrRoomGenerationConflict, err)
}

func (s *Store) applyBattleRisk(ctx context.Context, b *battleStream, cp *roompb.Checkpoint) {
	for _, p := range cp.Players {
		if p.RateHits <= 0 || s.direct.exempt[p.Nickname] {
			continue
		}
		risk, err := s.RecordAccountRiskEvent(ctx, p.Nickname, AccountRiskEventClickRateLimitHit)
		if err == nil && risk.BanUntil > s.now().Unix() {
			req, cancel := context.WithTimeout(ctx, time.Second)
			_, err = b.client.Invite(req, &roompb.BattleInvite{Owner: b.owner, BossId: cp.BossId, Member: &roompb.BattleMember{
				Nickname: p.Nickname, SessionId: p.SessionId, MembershipVersion: p.MembershipVersion, BannedUntilMs: risk.BanUntil * 1000,
			}})
			cancel()
		}
		if err != nil {
			slog.Warn("同步房间风控失败", "房间", b.owner.RoomId, "错误", err)
		}
	}
}

// 调用者持有房间锁。先冻结输入，再依次提交已封存和冻结前新产生的两批。
func (s *Store) freezeBattle(ctx context.Context, room string) error {
	b := s.serialRoom(room).battle
	if b == nil {
		return nil
	}
	for range 2 {
		cp, err := b.next(ctx, true)
		if err != nil {
			return err
		}
		p, err := s.applyBattle(ctx, b, cp)
		if err != nil {
			return err
		}
		if cp.DefeatedAtMs > 0 {
			s.serialRoom(room).battle = nil
			return s.recoverRoomSettlement(ctx, room, cp.BossId)
		}
		if p.CommittedSeq == p.AcceptedSeq {
			return nil
		}
	}
	return ErrRoomGenerationConflict
}

// 关服时仍保持续租，所有房间并行冻结。异常退出只能恢复最后已落库的检查点。
func (s *Store) FlushDirectBattles(ctx context.Context) error {
	if s.direct == nil {
		return nil
	}
	s.direct.stopping.Store(true)
	var jobs sync.WaitGroup
	rooms := s.configuredRoomIDs()
	failures := make(chan error, len(rooms))
	for _, room := range rooms {
		jobs.Go(func() {
			defer s.lockRoom(room)()
			if err := s.freezeBattle(ctx, room); err != nil {
				failures <- fmt.Errorf("房间 %s 最终同步失败 %w", room, err)
			}
		})
	}
	jobs.Wait()
	close(failures)
	var errs []error
	for err := range failures {
		errs = append(errs, err)
	}
	return errors.Join(errs...)
}
