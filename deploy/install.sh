#!/usr/bin/env bash
# 从受信 SSH 通道接收发布包，先校验整个压缩包，再解出已知文件。
set -Eeuo pipefail
umask 077
revision=${1:?缺少提交号}
digest=${2:?缺少发布包校验值}
[[ $EUID == 0 && $revision =~ ^[0-9a-f]{40}$ && $digest =~ ^[0-9a-f]{64}$ ]]
base=/var/lib/long
install -d -m 0700 "$base" "$base/releases"
exec 8>"$base/install.lock"
flock -n 8 || { echo '另一份发布正在运行' >&2; exit 1; }
cd "$base"
staging=$(mktemp -d "$base"/incoming.XXXXXXXX)
trap 'rm -rf -- "$staging"' EXIT
cat > "$staging/release.tar.gz"
echo "$digest  $staging/release.tar.gz" | sha256sum --check
tar --no-same-owner -xzf "$staging/release.tar.gz" -C "$staging"
rm -f "$staging/release.tar.gz"
dest=$base/releases/$revision
if [[ -e $dest ]]; then
  # 即使重跑同一个提交也不能用未验证的二进制覆盖当前或上一版。
  if [[ $dest -ef $base/current || $dest -ef $base/previous ]]; then
    cmp "$staging/SHA256SUMS" "$dest/SHA256SUMS"
  else
    [[ ! -L $dest ]]
    rm -rf -- "$dest"
  fi
fi
if [[ ! -e $dest ]]; then mv -T "$staging" "$dest"; fi
cd "$dest"
bash ./deploy.sh
