package mongostore

import (
	"context"
	"crypto/rand"
	"errors"
	"os"
	"strconv"
	"testing"
	"time"

	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
	"long/internal/core"
)

func TestVisitKillHistory(t *testing.T) {
	if os.Getenv("LONG_TEST_MONGO") != "1" {
		t.Skip("仅在独立 Mongo 测试容器中执行")
	}
	client, err := mongo.Connect(options.Client().ApplyURI("mongodb://127.0.0.1:27017").SetServerSelectionTimeout(8 * time.Second))
	if err != nil {
		t.Fatal(err)
	}
	defer client.Disconnect(context.Background())
	db := client.Database("long_history_test_" + rand.Text())
	defer db.Drop(context.Background())
	store := NewBossHistoryStore(db, 3*time.Second, 3*time.Second)
	const count = 1025
	docs := make([]any, count)
	for i := range docs {
		doc := bossHistoryDocument{BossID: strconv.Itoa(i), RoomID: "2", MaxHP: 9000, Damage: []core.BossLeaderboardEntry{{Nickname: "乙", Damage: 800}}}
		if i%2 == 0 {
			doc.Damage = append(doc.Damage, core.BossLeaderboardEntry{Nickname: "甲", Damage: 400})
		}
		docs[i] = doc
	}
	ctx := t.Context()
	if _, err := store.collection.InsertMany(ctx, docs); err != nil {
		t.Fatal(err)
	}
	seen := make(map[string]bool)
	calls := 0
	err = store.VisitKillHistory(ctx, "甲", func(batch []core.BossHistoryEntry) error {
		calls++
		if len(batch) == 0 || len(batch) > 512 {
			t.Fatalf("批次大小错误 %d", len(batch))
		}
		for _, entry := range batch {
			i, err := strconv.Atoi(entry.ID)
			if err != nil || seen[entry.ID] || entry.RoomID != "2" || entry.MaxHP != 9000 || len(entry.Damage) != 1-i%2 {
				t.Fatalf("历史投影错误 %+v", entry)
			}
			if len(entry.Damage) > 0 && (entry.Damage[0].Nickname != "甲" || entry.Damage[0].Damage != 400) {
				t.Fatal("投影返回了其他玩家贡献")
			}
			seen[entry.ID] = true
		}
		return nil
	})
	if err != nil || len(seen) != count || calls != 3 {
		t.Fatalf("历史分批读取异常，读到 %d 场、%d 批，错误 %v", len(seen), calls, err)
	}
	stop := errors.New("停止回填")
	if err := store.VisitKillHistory(ctx, "甲", func([]core.BossHistoryEntry) error { return stop }); !errors.Is(err, stop) {
		t.Fatalf("应向上传递回填错误 %v", err)
	}
}
