#!/usr/bin/env bash
# 发布目录只放本次校验过的产物，服务配置和旧版回退凭据不进入镜像。
set -Eeuo pipefail
umask 077
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
base=/var/lib/long
app=/home/docker-images/long
unit=/etc/systemd/system/long-roomrunner.service
runner=/usr/local/lib/long/roomrunner
marker=/run/long-rooms/deploying
release=$(pwd -P)
[[ $EUID == 0 && $release =~ ^/var/lib/long/releases/([0-9a-f]{40})$ ]]
revision=${BASH_REMATCH[1]}
exec 9>"$base/deploy.lock"
flock -n 9 || { echo '已有发布正在运行' >&2; exit 1; }
sha256sum --check --strict SHA256SUMS
[[ -f /etc/long/config/config.yaml && ! -L /etc/long/config/config.yaml ]]
LONG_CONFIG_FILE=/etc/long/config/config.yaml ./printcfg
docker network inspect docker-compose_app-net >/dev/null
old_image=
unset LONG_GATEWAY_IPV4
[[ ! -L $app && ! -L $base/legacy ]]
if docker container inspect long >/dev/null 2>&1; then
  [[ $(docker inspect long --format '{{index .Config.Labels "com.docker.compose.project"}}/{{index .Config.Labels "com.docker.compose.service"}}') == long/long ]]
  old_image=$(docker inspect long --format '{{.Image}}')
  # 新版 Docker 停机后会把 IP 显示成占位文本，只有运行中的地址可信。
  if [[ $(docker inspect long --format '{{.State.Running}}') == true ]]; then
    LONG_GATEWAY_IPV4=$(docker inspect long --format '{{(index .NetworkSettings.Networks "docker-compose_app-net").IPAddress}}')
  fi
fi
if [[ -z ${LONG_GATEWAY_IPV4:-} && -f $base/current/gateway.ip ]]; then
  LONG_GATEWAY_IPV4=$(<"$base/current/gateway.ip")
fi
if [[ -n $old_image || -n ${LONG_GATEWAY_IPV4:-} ]]; then
  [[ ${LONG_GATEWAY_IPV4:-} =~ ^[0-9]+(\.[0-9]+){3}$ ]] || { echo '无法确认原网关地址' >&2; exit 1; }
  export LONG_GATEWAY_IPV4
fi
# 只使用校验过的 Compose 文件，不自动载入部署目录下的 .env 或覆盖文件。
compose() {
  local extra=()
  if [[ $1 == "$base/legacy" ]]; then extra=(-f "$1/address.yml"); fi
  docker compose --env-file /dev/null -p long -f "$1/docker-compose.yml" "${extra[@]}" "${@:2}"
}
compose "$release" config --quiet
# 先确认边缘代理镜像可用，拉取失败不影响正在服务的版本。
edge_image=$(compose "$release" config --format json | python3 -c 'import json,sys;print(json.load(sys.stdin)["services"]["edge"]["image"])')
if ! docker image inspect "$edge_image" >/dev/null 2>&1; then
  compose "$release" pull edge
fi
docker run --rm --network none --read-only --tmpfs /tmp --ulimit nofile=8192:8192 --cap-drop ALL --user 65532:65532 \
  -v "$release/battle-nginx.conf:/etc/nginx/nginx.conf:ro" --entrypoint nginx "$edge_image" -t
if docker container inspect long-edge >/dev/null 2>&1; then
  [[ $(docker inspect long-edge --format '{{index .Config.Labels "com.docker.compose.project"}}/{{index .Config.Labels "com.docker.compose.service"}}') == long/edge ]]
fi
install -d -m 0755 /usr/local/lib/long
if [[ -L $base/current ]]; then
  previous=$(readlink -e "$base/current")
  [[ $previous =~ ^/var/lib/long/releases/[0-9a-f]{40}$ ]]
  (cd "$previous" && sha256sum --quiet --check --strict SHA256SUMS)
  if [[ -z $old_image ]]; then old_image=$(<"$previous/gateway.id"); fi
  [[ $(<"$previous/gateway.id") == "$old_image" ]] || { echo '现有网关与已确认的镜像不匹配' >&2; exit 1; }
  docker image inspect "$(<"$previous/room.id")" >/dev/null
elif [[ -n $old_image ]]; then
  # 首次切换仅接管已知的旧版 Compose，保留原镜像和两个 Consul 启动参数。
  previous=$base/legacy
  install -d -m 0700 "$previous"
  [[ ! -e $unit && ! -e $runner ]]
  for file in docker-compose.yml .dockerignore Dockerfile long; do
    [[ -f $app/$file && ! -L $app/$file ]]
    cp "$app/$file" "$previous/"
  done
  (cd "$previous" && echo '2eb060f5927acc2e7cda504b577ad98eea918ce665a0110e78a2375110766b25  docker-compose.yml' | sha256sum --check)
  printf 'services:\n  long:\n    networks:\n      docker-compose_app-net:\n        ipv4_address: %s\n' "$LONG_GATEWAY_IPV4" > "$previous/address.yml"
  docker inspect long --format '{{json .Config.Env}}' | python3 -c '
import json, shlex, sys
env = dict(s.split("=", 1) for s in json.load(sys.stdin))
for k in ("CONSUL_ADDR", "CONSUL_CONFIG_KEY"):
    assert env[k]
    print("export", k + "=" + shlex.quote(env[k]))
' > "$previous/legacy.env"
  printf '%s\n' "$old_image" > "$previous/gateway.id"
  docker tag "$old_image" long:legacy
else
  [[ ! -e $unit && ! -e $runner && ! -e $app ]]
  install -d -m 0755 "$app"
  previous=
fi

healthy() {
  local target=$1
  for _ in {1..90}; do
    if curl -fs --max-time 2 http://127.0.0.1:16002/api/health >/dev/null &&
       curl -fs --max-time 2 http://127.0.0.1:16002/ >/dev/null &&
       { [[ $target == "$base/legacy" ]] ||
         { systemctl is-active --quiet long-roomrunner &&
           curl -fs --max-time 2 http://127.0.0.1:16002/api/ready >/dev/null &&
           curl -fs --max-time 2 http://127.0.0.1:16002/api/rooms >/dev/null; }; }; then
      return 0
    fi
    sleep 1
  done
  return 1
}

if [[ $previous == "$release" ]]; then
  healthy "$release"
  rm -f "$marker"
  echo "当前版本已就绪 $revision"
  exit 0
fi

docker build --network=none --quiet --target gateway -t long:next .
docker build --network=none --quiet --target room -t long-room:next .
docker image inspect long:next --format '{{.Id}}' > gateway.id
docker image inspect long-room:next --format '{{.Id}}' > room.id
if [[ -n $old_image ]]; then docker tag "$old_image" long:previous; fi
if [[ -n $previous && $previous != "$base/legacy" ]]; then
  docker tag "$(<"$previous/room.id")" long-room:previous
fi

# 上一个进程停止后再切换，避免两个权威端同时写同一份游戏数据。
activate() {
  local target=$1 file
  # 先释放共享的网络命名空间和房间连接，Go 在退出时仍能完成最后一次内部同步。
  if docker container inspect long-edge >/dev/null 2>&1; then
    docker stop -t 3 long-edge >/dev/null
    docker rm long-edge >/dev/null
  fi
  if docker container inspect long >/dev/null 2>&1; then
    docker stop -t 20 long >/dev/null
  fi
  if [[ $target == "$base/legacy" ]]; then
    rm -f "$marker"
    systemctl disable --now long-roomrunner.service 2>/dev/null || true
    docker ps -aq --filter label=long.runner=long-rooms | xargs -r docker rm -f
    rm -f "$runner" "$unit" /etc/long/runner.env
    systemctl daemon-reload
    # shellcheck disable=SC1091
    source "$target/legacy.env"
  else
    install -m 0755 "$target/roomrunner" "$runner.next"
    mv -fT "$runner.next" "$runner"
    install -m 0644 "$target/long-roomrunner.service" "$unit"
    printf 'ROOM_IMAGE=%s\n' "$(<"$target/room.id")" > /etc/long/runner.env
    docker tag "$(<"$target/room.id")" long-room:latest
    systemctl daemon-reload
    systemctl enable long-roomrunner.service
    systemctl restart long-roomrunner.service
    for _ in {1..50}; do
      if [[ -S /run/long-rooms/runner.sock ]] && systemctl is-active --quiet long-roomrunner; then break; fi
      sleep 0.2
    done
    [[ -S /run/long-rooms/runner.sock ]]
    systemctl is-active --quiet long-roomrunner
    touch "$marker"
  fi
  for file in Dockerfile .dockerignore docker-compose.yml; do
    install -T -m 0644 "$target/$file" "$app/$file"
  done
  install -T -m 0755 "$target/long" "$app/long"
  if [[ $target != "$base/legacy" ]]; then
    for file in Shanghai ca-certificates.crt; do install -T -m 0644 "$target/$file" "$app/$file"; done
    install -T -m 0755 "$target/long-room" "$app/long-room"
  fi
  if [[ -f $target/battle-nginx.conf ]]; then
    install -T -m 0644 "$target/battle-nginx.conf" "$app/battle-nginx.conf"
  fi
  docker tag "$(<"$target/gateway.id")" long:latest
  compose "$target" up -d --no-build --no-deps --force-recreate long
  if [[ -f $target/battle-nginx.conf ]]; then
    compose "$target" up -d --no-build --no-deps --force-recreate edge
  fi
  [[ $(docker inspect long --format '{{.Image}}') == "$(<"$target/gateway.id")" ]]
  healthy "$target"
  if [[ $target == "$release" ]]; then
    [[ $(curl -sS --max-time 2 -o /dev/null -w '%{http_code}' http://127.0.0.1:16002/api/online-count) == 503 ]]
  fi
  local ip
  ip=$(docker inspect long --format '{{(index .NetworkSettings.Networks "docker-compose_app-net").IPAddress}}')
  [[ $ip =~ ^[0-9]+(\.[0-9]+){3}$ && $ip == "${LONG_GATEWAY_IPV4:-$ip}" ]]
  printf '%s\n' "$ip" > "$target/gateway.ip"
}

rollback() {
  local rc=$?
  trap - EXIT INT TERM HUP
  if (( rc == 0 )); then return; fi
  if [[ -z $previous ]]; then
    echo '首次安装失败，无可用旧版本' >&2
    exit "$rc"
  fi
  echo '新版本未通过检查，正在恢复上次运行的程序' >&2
  activate "$previous"
  rm -f "$marker"
  echo '已恢复上一版并通过存活检查' >&2
  exit "$rc"
}
trap rollback EXIT
trap 'exit 1' INT TERM HUP
activate "$release"
if [[ -n $previous ]]; then ln -sfnT "$previous" "$base/previous"; fi
ln -sfnT "$release" "$base/current.next"
mv -fT "$base/current.next" "$base/current"
trap - EXIT INT TERM HUP
rm -f "$marker"
curl -fsS --max-time 3 http://127.0.0.1:16002/api/online-count >/dev/null
echo "发布成功 $revision"
# 仅清理本程序生成的旧发布目录，镜像仅轮转本项目标签。
for path in "$base"/releases/*; do
  if [[ $path =~ ^/var/lib/long/releases/[0-9a-f]{40}$ && $path != "$release" && $path != "$previous" &&
        -f $path/gateway.id && ! -L $path ]]; then
    rm -rf -- "$path"
  fi
done
