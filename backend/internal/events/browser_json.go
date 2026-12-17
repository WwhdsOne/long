package events

import (
	"bytes"

	"github.com/bytedance/sonic"
)

// MarshalBrowserJSON 在 JSON 出站边界保护 JS 安全整数范围以外的计数和血量。
func MarshalBrowserJSON(value any) ([]byte, error) {
	data, err := sonic.Marshal(value)
	if err != nil {
		return nil, err
	}
	return protectIntegers(data), nil
}

// 输入仅来自已成功编码的 JSON。跳过字符串和浮点数字面量，安全值原样返回。
func protectIntegers(data []byte) []byte {
	const limit = "9007199254740991"
	var out []byte
	last := 0
	for i := 0; i < len(data); {
		c := data[i]
		if c == '"' {
			i++
			for i < len(data) {
				switch data[i] {
				case '\\':
					i += 2
					continue
				case '"':
					i++
				default:
					i++
					continue
				}
				break
			}
			continue
		}
		if c != '-' && (c < '0' || c > '9') {
			i++
			continue
		}
		start := i
		if c == '-' {
			i++
		}
		digits := i
		integer := true
		for i < len(data) {
			c = data[i]
			if c >= '0' && c <= '9' {
				i++
				continue
			}
			if c == '.' || c == 'e' || c == 'E' || c == '-' || c == '+' {
				integer = false
				i++
				continue
			}
			break
		}
		if !integer || i-digits < len(limit) || (i-digits == len(limit) && bytes.Compare(data[digits:i], []byte(limit)) <= 0) {
			continue
		}
		if out == nil {
			out = make([]byte, 0, len(data)+32)
		}
		out = append(out, data[last:start]...)
		out = append(out, '"')
		out = append(out, data[start:i]...)
		out = append(out, '"')
		last = i
	}
	if out == nil {
		return data
	}
	return append(out, data[last:]...)
}
