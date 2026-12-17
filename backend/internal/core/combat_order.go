package core

// 房间数量由后台控制。同房的攻击、流血、关房和换景使用同一把锁。
func (s *Store) lockRoom(roomID string) func() {
	mu := s.serialRoom(roomID)
	mu.Lock()
	return mu.Unlock
}
