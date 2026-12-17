package core

import (
	"cmp"
	"context"
	"crypto/sha256"
	"errors"
	"slices"
	"strings"

	"google.golang.org/protobuf/proto"

	"long/internal/roompb"
)

const (
	checkpointHistoryLimit = 98304
	checkpointHotLimit     = 4096
	checkpointHotBytes     = 2 << 20
	checkpointIDBytes      = 16
)

func (s *Store) checkpointReceiptKeys(room, boss string) (hot, cold string) {
	key := s.namespace + "room:receipts:" + room + ":" + roomDigest(boss)
	return key + ":hot", key + ":cold"
}

// 去重表和短时回显队列共用固定长度标识，避免在两份索引中重复保存长命令号。
func checkpointReceiptID(sessionID, commandID string) string {
	hash := sha256.Sum256([]byte(sessionID + "|" + commandID))
	return string(hash[:checkpointIDBytes])
}

// 安装时调用者持房间锁，无并发提交。冷摘要分段读取，避免单段 Lua 长时间独占 Redis。
func (s *Store) recentRoomReceipts(ctx context.Context, room, bossID string) (map[string][]*roompb.Receipt, error) {
	hot, cold := s.checkpointReceiptKeys(room, bossID)
	pipe := s.client.Pipeline()
	clock := pipe.Time(ctx)
	acks := pipe.LRange(ctx, hot, -checkpointHotLimit, -1)
	if _, err := pipe.Exec(ctx); err != nil {
		return nil, err
	}
	now := clock.Val().UnixMilli()
	type completeReceipt struct {
		result  string
		receipt *roompb.Receipt
	}
	// 完整回执最多 4096 条。即使一瞬间读回十万份冷记录，也不需要为它们建立回显索引。
	recent := make(map[string]*completeReceipt, len(acks.Val()))
	ordered := make([]completeReceipt, len(acks.Val()))
	for i, value := range acks.Val() {
		if len(value) <= checkpointIDBytes {
			return nil, ErrRoomCommandConflict
		}
		id := value[:checkpointIDBytes]
		ordered[i].result = value[checkpointIDBytes:]
		recent[id] = &ordered[i]
	}
	result := make(map[string][]*roompb.Receipt)
	seen := make(map[int64]string)
	var cursor uint64
	for {
		fields, next, err := s.client.HScan(ctx, cold, cursor, "", 2048).Result()
		if err != nil {
			return nil, err
		}
		for i := 0; i < len(fields); i += 2 {
			if i+1 >= len(fields) {
				return nil, ErrRoomCommandConflict
			}
			sid, raw, ok := strings.Cut(fields[i+1], "|")
			r := new(roompb.Receipt)
			if !ok || sid == "" || proto.Unmarshal([]byte(raw), r) != nil || r.CommandId == "" || r.Seq <= 0 ||
				len(r.Result) != 0 || checkpointReceiptID(sid, r.CommandId) != fields[i] {
				return nil, ErrRoomCommandConflict
			}
			// HEXPIREAT 向上取整到秒，恢复时按受理时间精确过滤最后不足一秒的尾部。
			age := now - r.AcceptedAtMs
			if age >= 75000 {
				continue
			}
			// HSCAN 允许重复字段，异名同序号则是损坏的历史。
			if id, exists := seen[r.Seq]; exists {
				if id != fields[i] {
					return nil, ErrRoomCommandConflict
				}
				continue
			}
			if len(seen) >= checkpointHistoryLimit {
				return nil, errors.New("房间去重历史超过 98304 条")
			}
			seen[r.Seq] = fields[i]
			result[sid] = append(result[sid], r)
			if ack := recent[fields[i]]; age < 8000 && ack != nil {
				ack.receipt = r
			}
		}
		if next == 0 {
			break
		}
		cursor = next
	}
	remaining := checkpointHotBytes
	for i := len(ordered) - 1; i >= 0; i-- {
		r := ordered[i].receipt
		if r == nil {
			continue
		}
		r.Result = []byte(ordered[i].result)
		remaining -= proto.Size(r)
		if remaining < 0 {
			r.Result = nil
			break
		}
	}
	for _, receipts := range result {
		slices.SortFunc(receipts, func(a, b *roompb.Receipt) int { return cmp.Compare(a.Seq, b.Seq) })
	}
	return result, nil
}
