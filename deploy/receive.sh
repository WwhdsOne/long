#!/usr/bin/env bash
# 仅通过已校验主机公钥的 SSH 标准输入接收认证行和二进制包，不把密码放进远程命令。
set -euo pipefail
IFS= read -r password
run=()
if (( EUID != 0 )); then
  if ! sudo -n -v 2>/dev/null; then
    sudo -S -p '' -v <<< "$password"
    trap 'sudo -k' EXIT
  fi
  run=(sudo -n)
fi
unset password
installer=$(printf '%s' "$1" | base64 -d)
"${run[@]}" bash -c "$installer" install "$2" "$3"
