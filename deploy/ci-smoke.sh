#!/usr/bin/env bash
# 只在干净的 Linux CI 虚拟机上演练，拒绝接管已有主机的游戏、执行器或网络。
set -Eeuo pipefail
[[ ${GITHUB_ACTIONS:-} == true && ${RUNNER_ENVIRONMENT:-} == github-hosted ]]
for path in /home/docker-images/long /var/lib/long /etc/long /run/long-rooms /etc/systemd/system/long-roomrunner.service; do
  if sudo test -e "$path"; then exit 1; fi
done
if docker inspect long >/dev/null 2>&1 || docker network inspect docker-compose_app-net >/dev/null 2>&1; then exit 1; fi
docker network create docker-compose_app-net
# 宿主机只使用 Docker 私网和回环端口，登录凭据每次运行重新生成。
docker run -d --name long-redis --network docker-compose_app-net redis@sha256:832d7785830f3f4b559300e6191fc914b15642c1935252338825cf4332200148 redis-server --save '' --appendonly no
docker run -d --name long-mongo --network docker-compose_app-net mongo:8.0 --wiredTigerCacheSizeGB 0.25
export LONG_SMOKE_ADMIN=ciadmin LONG_SMOKE_ADMIN_PASSWORD
LONG_SMOKE_ADMIN_PASSWORD=$(openssl rand -hex 16)
export LONG_SMOKE_PASSWORD
LONG_SMOKE_PASSWORD=$(openssl rand -hex 12)
export LONG_SMOKE_URL=http://127.0.0.1:26189 LONG_SMOKE_PLAYER=测试战士 LONG_SMOKE_IDLE=测试观察 LONG_SMOKE_EXIT=测试离场
sudo install -d -m 0700 /etc/long
sudo install -d -m 0750 -g 65532 /etc/long/config
python3 - <<'PY' | sudo install -g 65532 -m 0640 /dev/stdin /etc/long/config/config.yaml
import os, secrets, yaml
with open("backend/config.example.yaml") as f:
    cfg = yaml.safe_load(f)
cfg["redis"].update(host="long-redis", password="")
cfg["admin"].update(username=os.environ["LONG_SMOKE_ADMIN"], password=os.environ["LONG_SMOKE_ADMIN_PASSWORD"], session_secret=secrets.token_hex(32))
cfg["player_auth"]["jwt_secret"] = secrets.token_hex(32)
cfg["room"].update(count=1, switch_cooldown_seconds=0)
cfg["mongo"]["uri"] = "mongodb://long-mongo:27017"
cfg.pop("oss", None)
print(yaml.safe_dump(cfg, allow_unicode=True))
PY
# 使用原始二进制，映射端口与线上区分，限制冒烟脚本只能访问本机。
work=$(mktemp -d)
cp -r release "$work/good"
sed -i 's/"16002:16002"/"127.0.0.1:26189:16002"/' "$work/good/docker-compose.yml"
sed -i 's/127.0.0.1:16002/127.0.0.1:26189/g' "$work/good/deploy.sh"
sed -i 's/-limit 10$/-limit 1/' "$work/good/long-roomrunner.service"
package() {
  (cd "$1" && sha256sum Dockerfile .dockerignore docker-compose.yml battle-nginx.conf long long-room roomrunner printcfg long-roomrunner.service deploy.sh Shanghai ca-certificates.crt >SHA256SUMS)
  tar -C "$1" -czf "$work/archive.tar.gz" .
}
publish() {
  { printf '%s\n' '隔离认证行'; cat "$work/archive.tar.gz"; } |
    bash deploy/receive.sh "$(base64 -w0 deploy/install.sh)" "$1" "$(sha256sum "$work/archive.tar.gz" | cut -d' ' -f1)"
}
cp -r "$work/good" "$work/bad"
printf '无效二进制\n' > "$work/bad/long"
sed -i 's/{1..90}/{1..12}/' "$work/bad/deploy.sh"
if [[ $GITHUB_REF == refs/heads/dev ]]; then
  # 旧版只模拟入口和环境变量。沿用线上旧 Compose，端口仅绑定回环地址。
  legacy=/home/docker-images/long
  sudo install -d -m 0755 "$legacy"
  sudo install -m 0644 deploy/testdata/legacy.yml "$legacy/docker-compose.yml"
  sudo install -m 0644 release/{.dockerignore,Dockerfile,long} "$legacy/"
  echo '2eb060f5927acc2e7cda504b577ad98eea918ce665a0110e78a2375110766b25  deploy/testdata/legacy.yml' | sha256sum --check
  sudo sed -i 's/"16002:16002"/"127.0.0.1:26189:16002"/' "$legacy/docker-compose.yml"
  fixture=$(sha256sum "$legacy/docker-compose.yml" | cut -d' ' -f1)
  sed -i "s/2eb060f5927acc2e7cda504b577ad98eea918ce665a0110e78a2375110766b25/$fixture/" "$work"/{good,bad}/deploy.sh
  docker build --quiet --network=none -t long:latest - <<'EOF'
FROM python:3-alpine
WORKDIR /probe
RUN mkdir api && echo ok >api/health && echo legacy >index.html
CMD ["sh","-ec","test \"$CONSUL_ADDR\" = legacy && test \"$CONSUL_CONFIG_KEY\" = test && exec python -m http.server 16002"]
EOF
  CONSUL_ADDR=legacy CONSUL_CONFIG_KEY=test docker compose -p long -f "$legacy/docker-compose.yml" up -d --no-build
  legacy_id=$(docker inspect long -f '{{.Image}}')
  address=$(docker inspect long -f '{{(index .NetworkSettings.Networks "docker-compose_app-net").IPAddress}}')
  package "$work/bad"
  if publish 0000000000000000000000000000000000000002; then exit 1; fi
  test "$(curl -fsS "$LONG_SMOKE_URL/")" = legacy
  sudo test ! -e /run/long-rooms/deploying
  test "$(docker inspect long -f '{{.Image}}')" = "$legacy_id"
  test "$(docker inspect long -f '{{(index .NetworkSettings.Networks "docker-compose_app-net").IPAddress}}')" = "$address"
  echo '首迁失败后已恢复旧 Compose、启动参数和地址'
fi
package "$work/good"
publish "$GITHUB_SHA"
gateway=$(docker inspect long -f '{{.Id}}')
CGO_ENABLED=0 go -C backend test -c -o "$work/history.test" ./internal/mongostore
docker run --rm --network container:long-mongo --read-only --cap-drop ALL \
  -v "$work/history.test:/history.test:ro" -e LONG_TEST_MONGO=1 --entrypoint /history.test long:latest -test.run '^TestVisitKillHistory$' -test.v
address=$(docker inspect long -f '{{(index .NetworkSettings.Networks "docker-compose_app-net").IPAddress}}')
publish "$GITHUB_SHA"
test "$(docker inspect long -f '{{.Id}}')" = "$gateway"
test "$(curl -s -o /dev/null -w '%{http_code}' "$LONG_SMOKE_URL/battle/1/realtime.Battle/Play")" = 426
test "$(curl -s -o /dev/null -w '%{http_code}' "$LONG_SMOKE_URL/battle/x/realtime.Battle/Play")" = 404
docker exec long-edge sh -ec 'test ! -e /battle/runner.sock && test -d /battle && test ! -e /run/long-rooms/runner.sock'
LONG_SMOKE_CAPACITY=1 node frontend/benchmarks/room-smoke.mjs
# 关停状态下原地址应从已确认版本恢复。
docker stop -t 20 long
package "$work/bad"
if publish 0000000000000000000000000000000000000001; then
  echo '损坏的网关不应通过发布' >&2
  exit 1
fi
sudo test -s /var/lib/long/releases/0000000000000000000000000000000000000001/gateway.id
test "$(sudo readlink -e /var/lib/long/current)" = "/var/lib/long/releases/$GITHUB_SHA"
test "$(docker inspect long --format '{{.Image}}')" = "$(sudo cat /var/lib/long/current/gateway.id)"
test "$(docker inspect long -f '{{(index .NetworkSettings.Networks "docker-compose_app-net").IPAddress}}')" = "$address"
curl -fsS "$LONG_SMOKE_URL/api/ready"
sudo test ! -e /run/long-rooms/deploying
curl -fsS "$LONG_SMOKE_URL/api/online-count"
echo '真实部署、三人战斗和失败回退检查通过'
