package events

import (
	"testing"
	"time"
)

func TestDispatcherConfigKeepsPendingFlush(t *testing.T) {
	d := NewDispatcher(nil, nil, 50)
	d.publicDirty = true
	d.publicMeta = true
	d.publicRoomState = true
	timer := time.AfterFunc(time.Hour, func() {})
	defer timer.Stop()
	d.publicTimer = timer
	d.SetDebounce(8)
	if d.debounceMs != 8 || !d.publicDirty || !d.publicMeta || !d.publicRoomState || d.publicTimer != timer {
		t.Fatal("热更新丢失了待广播变更")
	}
}
