package core

import (
	"context"
	"errors"
	"strconv"
	"strings"
	"time"

	"github.com/bytedance/sonic"
	"github.com/redis/go-redis/v9"
)

// SaveBossToHistory 将 Boss 快照存入历史列表。
func (s *Store) SaveBossToHistory(ctx context.Context, boss *Boss) error {
	if boss == nil || strings.TrimSpace(boss.ID) == "" {
		return nil
	}

	values := map[string]any{
		"id":                                  boss.ID,
		"name":                                boss.Name,
		"room_id":                             boss.RoomID,
		"queue_id":                            boss.QueueID,
		"status":                              boss.Status,
		"max_hp":                              strconv.FormatInt(boss.MaxHP, 10),
		"current_hp":                          strconv.FormatInt(boss.CurrentHP, 10),
		"gold_on_kill":                        strconv.FormatInt(maxInt64(0, boss.GoldOnKill), 10),
		"stone_on_kill":                       strconv.FormatInt(maxInt64(0, boss.StoneOnKill), 10),
		"inscription_stone_drop_rate_percent": strconv.FormatFloat(clampFloat(boss.InscriptionStoneDropRatePercent, 0, 100), 'f', -1, 64),
		"inscription_stone_drop_count_min":    strconv.FormatInt(maxInt64(0, boss.InscriptionStoneDropCountMin), 10),
		"inscription_stone_drop_count_max":    strconv.FormatInt(maxInt64(maxInt64(0, boss.InscriptionStoneDropCountMin), boss.InscriptionStoneDropCountMax), 10),
		"talent_points_on_kill":               strconv.FormatInt(maxInt64(0, boss.TalentPointsOnKill), 10),
		"started_at":                          strconv.FormatInt(boss.StartedAt, 10),
	}
	if strings.TrimSpace(boss.TemplateID) != "" {
		values["template_id"] = boss.TemplateID
	}
	if boss.DefeatedAt != 0 {
		values["defeated_at"] = strconv.FormatInt(boss.DefeatedAt, 10)
	}
	if len(boss.Parts) > 0 {
		partsRaw, _ := sonic.Marshal(boss.Parts)
		values["parts"] = string(partsRaw)
	}

	entry := BossHistoryEntry{
		Boss: Boss{
			ID:                 boss.ID,
			TemplateID:         boss.TemplateID,
			RoomID:             boss.RoomID,
			QueueID:            boss.QueueID,
			Name:               boss.Name,
			Status:             boss.Status,
			MaxHP:              boss.MaxHP,
			CurrentHP:          boss.CurrentHP,
			GoldOnKill:         maxInt64(0, boss.GoldOnKill),
			StoneOnKill:        maxInt64(0, boss.StoneOnKill),
			TalentPointsOnKill: maxInt64(0, boss.TalentPointsOnKill),
			Parts:              boss.Parts,
			StartedAt:          boss.StartedAt,
			DefeatedAt:         boss.DefeatedAt,
		},
	}
	loot, err := s.loadBossLoot(ctx, boss.ID)
	if err != nil {
		return err
	}
	entry.Loot = loot
	damage, err := s.ListBossLeaderboard(ctx, boss.ID, 20)
	if err != nil {
		return err
	}
	entry.Damage = damage

	// 击杀结算等待持久化成功。按实例编号幂等覆盖，失败时保留收据，由原窗口重试。
	if s.roomLifecycle != nil && boss.Status == bossStatusDefeated && s.bossHistoryStore != nil {
		return s.bossHistoryStore.SaveBossHistory(ctx, entry)
	}
	if s.bossHistoryArchiver != nil {
		if !s.bossHistoryArchiver.Enqueue(entry) {
			return errors.New("战斗历史归档队列已满")
		}
		return nil
	}

	key := s.bossHistoryPrefix + boss.ID
	if err := s.client.HSet(ctx, key, values).Err(); err != nil {
		return err
	}

	score := float64(boss.StartedAt)
	if score == 0 {
		score = float64(time.Now().Unix())
	}
	if err := s.client.ZAdd(ctx, s.bossHistoryKey, redis.Z{
		Score:  score,
		Member: boss.ID,
	}).Err(); err != nil {
		return err
	}

	return nil
}

// ListBossHistory 返回历史 Boss 列表（按时间倒序）。
func (s *Store) ListBossHistory(ctx context.Context) ([]BossHistoryEntry, error) {
	if s.bossHistoryStore != nil {
		return s.bossHistoryStore.ListBossHistory(ctx)
	}

	ids, err := s.client.ZRevRange(ctx, s.bossHistoryKey, 0, -1).Result()
	if err != nil {
		return nil, err
	}

	entries := make([]BossHistoryEntry, 0, len(ids))
	for _, id := range ids {
		values, err := s.client.HGetAll(ctx, s.bossHistoryPrefix+id).Result()
		if err != nil {
			return nil, err
		}
		if len(values) == 0 {
			continue
		}

		boss := normalizeBoss(values)
		if boss == nil {
			continue
		}

		loot, err := s.loadBossLoot(ctx, id)
		if err != nil {
			return nil, err
		}
		damage, err := s.ListBossLeaderboard(ctx, id, 20)
		if err != nil {
			return nil, err
		}

		entries = append(entries, BossHistoryEntry{
			Boss:   *boss,
			Loot:   loot,
			Damage: damage,
		})
	}

	return entries, nil
}
