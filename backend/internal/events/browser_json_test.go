package events

import (
	"encoding/json"
	"math"
	"testing"
)

func TestMarshalBrowserJSON(t *testing.T) {
	value := []any{
		int64(9007199254740991), int64(-9007199254740991),
		int64(9007199254740992), int64(-9007199254740992),
		int64(math.MaxInt64), int64(math.MinInt64), uint64(math.MaxUint64),
		"房间 \\\"1234567899876543210", map[string]int64{"血量": 1234567899876543210},
	}
	data, err := MarshalBrowserJSON(value)
	if err != nil {
		t.Fatal(err)
	}
	var result []any
	if err := json.Unmarshal(data, &result); err != nil {
		t.Fatal(err)
	}
	want := []any{float64(9007199254740991), float64(-9007199254740991),
		"9007199254740992", "-9007199254740992", "9223372036854775807", "-9223372036854775808", "18446744073709551615", value[7]}
	for i, expected := range want {
		if result[i] != expected {
			t.Fatalf("字段 %d 意外变化 %s", i, data)
		}
	}
	if result[8].(map[string]any)["血量"] != "1234567899876543210" {
		t.Fatalf("嵌套整数精度丢失 %s", data)
	}
	original := []byte("[109951162777600000.5,-2.1234567890123456e17,1.2e-30,7]")
	if actual := protectIntegers(original); &actual[0] != &original[0] {
		t.Fatal("不含越界整数的 JSON 不应复制")
	}
}
