package events

// SetDebounce 从下一轮调度开始使用新的间隔，保留当前已积累的变更和定时器。
func (d *Dispatcher) SetDebounce(ms int) {
	d.mu.Lock()
	defer d.mu.Unlock()
	d.debounceMs = ms
}
