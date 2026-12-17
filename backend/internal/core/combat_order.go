package core

import "sync"

// 房间数量由后台控制。同房的攻击、流血、关房和换景使用同一把锁。
func (s *Store) lockRoom(roomID string) func() {
	value, ok := s.roomLocks.Load(roomID)
	if !ok {
		value, _ = s.roomLocks.LoadOrStore(roomID, new(sync.Mutex))
	}
	mu := value.(*sync.Mutex)
	mu.Lock()
	return mu.Unlock
}
