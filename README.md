# Hai-world

Hai-world 是以 Boss 战斗为核心的实时点击游戏，包含动态房间、装备强化、天赋、任务、留言墙、商店和后台管理。

- **玩家只连一个网关。** Go/Hertz 负责登录、房间准入、资产、结算、WebSocket `/api/ws` 和只读降级通道 `/api/events`。Redis 存储战斗和账户热数据，MongoDB 保存目录、历史和归档。
- **后台开一房，启动一个 Rust/Tokio 进程。** 生产使用独立容器，跨 Boss 复用。Go 经 Unix 套接字上的 gRPC 调用房间，验证并提交结果后才确认攻击。Rust 没有数据库凭据或公网端口。
- **入场后锁定战斗配置。** 不点击也不会中途清退。击杀后 30 秒内可离开或继续，未确认继续者到期回大厅。离开后可调整装备、天赋和领取任务奖励。体力、自动挂机及其购买、收益、调度入口已移除。

[上线与性能实测](./docs/reports/2026-12-17-Rust战斗房间上线与性能实测.md) · [单机运维与回退](./docs/operations/单机战斗房间运维.md) · [会话与场间规则](./docs/implementation/room-services/战斗会话与场间选择规则.md) · [全部文档](./docs/README.md)

## 本地开发

使用 `backend/go.mod` 指定的 Go 1.27.5、`.nvmrc` 指定的 Node.js 26.15.0 和 `frontend/package.json` 指定的 Bun 1.3.13。房间需要 Rust 2024 edition、Cargo 和 protoc，完整检查还需要 rustfmt、Clippy 与 golangci-lint v2。运行游戏需要独立开发用 Redis 和 MongoDB。

在仓库根目录执行。首次用 nvm 可先执行 `nvm install`。复制配置后填入自己的数据库、管理员和玩家签名参数，不使用 OSS 时删除该示例段。不要用生产账号、数据库或命名空间做本地测试。

```bash
make deps-ci
make build
test -e backend/config.local.yaml || cp backend/config.example.yaml backend/config.local.yaml
export LONG_CONFIG_FILE="$PWD/backend/config.local.yaml"
# 先编辑本地配置，再检查并启动
go -C backend run ./cmd/printcfg
make dev
```

默认 Vite 使用 `http://127.0.0.1:5173`，将 `/api` 和 WebSocket 代理至 `http://127.0.0.1:2333`。可用 `LONG_DEV_API_TARGET` 指定开发后端。开发模式由 Go 直接启动本机 Rust 子进程，通信协议与生产相同，无需本地 Docker 执行器。服务未指定 `LONG_CONFIG_FILE` 时保留旧的 `CONSUL_ADDR` 和 `CONSUL_CONFIG_KEY` 入口。

| 命令 | 用途 |
| --- | --- |
| `make deps-ci` / `make deps` | 按前端锁文件冻结安装 / 开发安装 |
| `make dev` | 构建房间程序，同时运行 Go 与 Vite |
| `make backend-run` / `make frontend-dev` | 分别启动后端与前端 |
| `make build` | Vite 输出到 `backend/public/`，同时生成脚本和样式的 Brotli 与 gzip 版本 |
| `make room-build` | 构建本机 `room-worker/target/release/long-room` |
| `make test` / `make frontend-test` | Go 常规测试 / Bun 运行 Vitest |
| `make room-test` | Rust 格式、测试、Clippy，真实子进程、Go 和前端协议回放 |
| `make check` | 先构建前端，再执行跨语言测试、Go vet、前后端测试及静态检查 |
| `make hooks-install` | 按需安装 `lefthook.yml` 定义的校验，注意 `go fix` 可修改源码 |
| `make backend-check-boss-kills` / `make backend-backfill-boss-kills` | 检查 / 回填击杀统计，回填会写数据 |

Go 使用 `go -C backend ...`，前端使用 `bun --cwd=frontend ...`。新增依赖时提交对应锁文件。前端构建须先于编译 Go，`backend/embed_public.go` 将资源嵌入网关。首次检出建议运行 `make deps-ci && make check`。

## 目录入口

| 目录 | 主要职责 |
| --- | --- |
| [frontend](./frontend/README.md) | Vue 3 玩家页和管理后台，按路径切入口，按需加载非首屏页面与特效 |
| [backend/cmd/server](./backend/cmd/server/) | 权威进程装配、热配置、生命周期和后台任务 |
| [backend/internal/core](./backend/internal/core/) | 会话、战斗热状态、Redis 条件提交、奖励、任务和装备 |
| [backend/internal/httpapi](./backend/internal/httpapi/) · [events](./backend/internal/events/) | HTTP、WebSocket、SSE、同房共享帧、个人消息和静态资源 |
| [room-worker](./room-worker/) · [proto/room/v1](./proto/room/v1/) | Rust 战斗、流血、增量快照和 gRPC 契约 |
| [roomcontrol](./backend/internal/roomcontrol/) · [roomrunner](./backend/internal/roomrunner/) | 租约、双向流、重连，以及宿主机容器启停 |
| [config](./backend/internal/config/) · [配置模板](./backend/config.example.yaml) | YAML 读取、校验、热更新和兼容来源 |
| [mongostore](./backend/internal/mongostore/) · [archive](./backend/internal/archive/) | 冷数据、日志、历史和异步归档 |
| [deploy](./deploy/) · [工作流](./.github/workflows/build.yml) | 打包、隔离演练、校验安装、就绪检查和失败回退 |
| [AGENTS.md](./AGENTS.md) · [文档索引](./docs/README.md) | 协作规则、当前规范、后续方案和归档 |

## 构建与部署

`dev` 和 `main` 均执行 Bun 冻结安装、前端构建、真实 Redis 测试、Rust 与 Go 构建，以及临时主机上的三人对局和失败回退。只有 `main` 可发布到生产。Linux amd64 构建使用 Go 静态程序与 Rust musl 二进制，两个容器镜像以 `scratch` 为基础。执行器作为宿主机 systemd 服务运行。

生产主机为 2 核 2 GB，游戏合计按约 1 GB 规划。当前执行器最多同时启动 10 房，容量不足时新房排队。检查主机可用内存、战斗 P95、回执与广播延迟后再决定是否加房。限额和压测吞吐不能直接换算成同时在线人数。

[运维手册](./docs/operations/单机战斗房间运维.md)包含配置修改、发布、恢复及隔离测试方法。历史房间方案与后续拆分范围见[七阶段路线](./docs/implementation/room-services/README.md)。旧的直写 Redis 切房脚本不适用于战斗会话，管理操作使用后台。
