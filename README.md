# Hai-world

Hai-world 是一个以 Boss 战斗为核心的实时点击小游戏项目，当前实现基于 `Vue 3 + Vite + Go(Hertz) + Redis + MongoDB`，并已扩展出房间分线、装备与强化、天赋战斗态、任务系统、消息墙、商店外观、后台管理和 OSS 图片上传链路。

## 当前状态

- 前端位于 `frontend/`，不引入路由库，通过 `window.location.pathname` 切页。
- 后端位于 `backend/`，模块路径为 `long`。
- 实时链路以前端 `WebSocket /api/ws` 为主，承载 protobuf 二进制消息；链路异常时自动回退到 `SSE /api/events`。
- Redis 负责热数据；MongoDB 已固定启用，用于冷数据、任务、日志、归档等持久化内容。
- 运行时配置通过 Consul KV 拉取 YAML；配置变更后进程会主动退出，由外部拉起新进程。
- 前端构建产物先输出到 `backend/public/`，再通过 `go:embed` 编译进后端二进制。

## 目录入口

### 项目 Tree（精简）

下面这份目录树基于当前仓库结构整理，保留主要工作目录，省略了 `node_modules`、`.git`、构建缓存和大体积产物细节。

```text
.                               # 仓库根目录
├── .github/                    # GitHub 平台配置
│   └── workflows/              # GitHub Actions 工作流目录
│       └── build.yml           # 构建与发布流程
├── .nvmrc                      # 本地与 CI 使用的 Node.js 版本
├── AGENTS.md                   # 协作规则
├── CLAUDE.md                   # 协作规则镜像文件
├── Dockerfile                  # 容器镜像构建入口
├── Makefile                    # 常用开发命令入口
├── README.md                   # 项目主入口文档
├── backend/                    # Go 后端主目录
│   ├── cmd/                    # 后端可执行程序入口
│   │   ├── backfillbosskills/  # Boss 击杀回填工具
│   │   ├── checkbosskills/     # Boss 击杀核对工具
│   │   ├── internal/           # 命令行工具共享内部代码
│   │   ├── local_click_latency/# 本地点击时延测试工具
│   │   ├── migratecolddata/    # 冷数据迁移工具
│   │   ├── migrateroommodel/   # 房间模型迁移工具
│   │   ├── migratetaskmodel/   # 任务模型迁移工具
│   │   ├── printcfg/           # 配置打印工具
│   │   ├── report/             # 报表工具
│   │   └── server/             # 正式服务启动入口
│   ├── config.example.yaml     # 配置示例
│   ├── config.test.yaml        # 测试配置
│   ├── config.yaml             # 本地默认配置
│   ├── embed_public.go         # 嵌入前端静态资源
│   ├── go.mod                  # Go 模块声明
│   ├── go.sum                  # Go 依赖锁定
│   ├── internal/               # 后端内部业务代码
│   │   ├── admin/              # 后台鉴权与管理能力
│   │   ├── archive/            # 冷数据归档能力
│   │   ├── config/             # 配置加载与校验
│   │   ├── core/               # 核心玩法与状态逻辑
│   │   ├── events/             # 实时事件广播
│   │   ├── httpapi/            # HTTP 与 WebSocket 接口
│   │   ├── mongostore/         # MongoDB 存储实现
│   │   ├── nickname/           # 昵称规则处理
│   │   ├── oss/                # OSS 上传与签名
│   │   ├── playerauth/         # 玩家登录鉴权
│   │   ├── ratelimit/          # 点击限流
│   │   ├── realtimepb/         # protobuf 生成代码
│   │   ├── report/             # 报表查询逻辑
│   │   └── xlog/               # 日志封装
│   ├── public/                 # 前端构建产物目录
│   │   ├── effects/            # 特效静态资源
│   │   ├── favicon.svg         # 站点图标
│   │   ├── icons.svg           # SVG 图标集
│   │   ├── images/             # 页面图片资源
│   │   └── index.html          # 前端入口 HTML
│   └── reports/                # 后端侧报表产物
├── docs/                       # 一次性文档总目录
│   ├── README.md               # docs 索引
│   ├── architecture/           # 架构方案
│   ├── archive/                # 历史归档
│   ├── demos/                  # 静态 demo
│   ├── designs/                # 设计与策划案
│   ├── developer-reference/    # 开发参考
│   ├── effects/                # 特效说明
│   ├── implementation/         # 实施记录
│   ├── reports/                # 阶段总结
│   └── specs/                  # 当前规范
├── frontend/                   # Vue 前端主目录
│   ├── README.md               # 前端局部说明
│   ├── index.html              # 前端入口 HTML
│   ├── package.json            # 前端依赖声明
│   ├── public/                 # 原始静态资源
│   │   ├── effects/            # 特效资源
│   │   ├── favicon.svg         # 前端图标
│   │   ├── icons.svg           # 前端图标集
│   │   └── images/             # 前端图片资源
│   ├── src/                    # 前端源码
│   │   ├── App.vue             # 根组件
│   │   ├── assets/             # 源码内静态资源
│   │   ├── components/         # 可复用组件
│   │   ├── main.js             # 前端启动入口
│   │   ├── pages/              # 页面级组件
│   │   ├── proto/              # 前端 protobuf 生成代码
│   │   ├── style.css           # 全局样式
│   │   ├── utils/              # 工具逻辑
│   │   └── viteProxy.test.js   # Vite 代理相关测试
│   └── vite.config.js          # Vite 配置
├── lefthook.yml                # Git hook 配置
├── package.json                # pnpm 版本声明
├── pnpm-workspace.yaml         # 前端工作区配置
├── pnpm-lock.yaml              # 工作区依赖锁文件
├── pixel-assets/               # 像素素材工程目录
│   ├── README.md               # 像素素材说明
│   ├── oss-manifest.json       # OSS 资源清单
│   ├── oss-url-map.json        # OSS URL 映射
│   ├── output/                 # 像素输出产物
│   ├── scripts/                # 像素处理脚本
│   ├── specs/                  # 像素规格定义
│   └── thicken-report.json     # 像素加粗报告
├── scripts/                    # 仓库辅助脚本
│   ├── boss_defeated_count.py  # Boss 击杀统计脚本
│   ├── generate_equip_prompts.py # 装备提示词生成脚本
│   └── move_players_room.sh    # 玩家切房脚本
├── wclick.conf                 # Web 服务相关配置
└── 大海世界.pptx               # 展示用课件
```

### 顶层

- `AGENTS.md` / `CLAUDE.md`
  - 长期协作规则，两份文件正文保持一致。
- `README.md`
  - 当前有效的项目入口文档。
- `Makefile`
  - 本地开发、测试、构建、hook 安装入口。
- `Dockerfile`
  - 发布镜像入口，当前基于 `cgr.dev/chainguard/static:latest`。
- `.github/workflows/build.yml`
  - 当前 GitHub Actions 构建与部署流程。
- `docs/`
  - 一次性方案、实施记录、开发参考、阶段总结、归档。
- `scripts/`
  - 本地运维与数据辅助脚本。
- `pixel-assets/`
  - 像素资源与视觉素材。

### 后端 `backend/`

- `cmd/server/main.go`
  - 服务启动入口。
- `cmd/printcfg/main.go`
  - 配置打印工具。
- `cmd/backfillbosskills/main.go`
  - Boss 击杀统计回填工具。
- `cmd/checkbosskills/main.go`
  - Boss 击杀统计检查工具。
- `cmd/local_click_latency/main.go`
  - 本地点击时延测试工具。
- `internal/httpapi/`
  - HTTP 路由、WebSocket、静态资源与接口入口。
- `internal/events/`
  - SSE 订阅中心与事件广播。
- `internal/core/`
  - 主要玩法、状态与存储逻辑。
- `internal/config/`
  - Consul 配置加载。
- `internal/mongostore/`
  - MongoDB 冷数据与日志存储。
- `internal/oss/`
  - OSS 上传与签名能力。
- `public/`
  - 前端构建产物目录，由 Vite 输出并嵌入二进制。

### 前端 `frontend/`

- `src/main.js`
  - 前端入口。
- `src/App.vue`
  - 根组件。
- `src/pages/`
  - 主要页面：战斗、资料页、任务、消息、商店、后台、天赋等。
- `src/components/admin/`
  - 后台管理组件。
- `src/utils/`
  - 实时传输、状态合并、格式化等工具。
- `src/proto/`
  - 前端实时协议生成代码。

## 本地开发

### 环境要求

- Go `1.27.5`（与 `backend/go.mod` 和 CI 对齐）
- Node.js `26.15.0` LTS 和 pnpm `12.29.0`，版本分别见根目录 `.nvmrc` 和 `package.json`。
- 运行全量检查还需 golangci-lint v2。
- 可访问的 Redis、MongoDB、Consul

当前版本仍依赖 Consul。后续迁移计划见[单机中间件取舍与配置热更新方案](./docs/architecture/2026-12-14-中间件取舍与配置热更新方案.md)。完成迁移前，请保留下面的启动参数。

运行时配置由 Consul 提供，常见本地环境变量：

```bash
export CONSUL_ADDR=http://127.0.0.1:8500
export CONSUL_CONFIG_KEY=vote-wall/dev
```

配置字段参考：

- `backend/config.example.yaml`
- `backend/cmd/printcfg/main.go`

### 常用命令

在仓库根目录运行。使用 nvm 时，首次执行 `nvm install`，以后进入仓库执行 `nvm use`。如需安装 pnpm，执行 `npm install -g pnpm@12.29.0`。

```bash
make deps
make dev
make backend-run
make frontend-dev
make build
make test
make check
pnpm -C frontend run test
make hooks-install
```

补充命令：

```bash
make backend-backfill-boss-kills
make backend-check-boss-kills
go -C backend run ./cmd/printcfg
```

### 命令约束

- Go 命令必须在 `backend/` 目录执行，或使用 `go -C backend ...`。
- 用 `pnpm install` 安装整个工作区，用 `pnpm -C frontend run <脚本名>` 执行前端脚本。变更前端依赖时一并提交根目录的 `pnpm-lock.yaml`。
- `make dev` 会同时启动 Go 后端和 Vite 前端。
- `make build` 只构建前端产物到 `backend/public/`。
- `make test` 只运行后端测试。
- 首次检出后运行 `make deps-ci` 和 `make check`。全量检查先构建 `go:embed` 所需的前端产物，再运行前后端测试、`go vet`、golangci-lint 和 ESLint。

## 提交前校验

仓库使用 `lefthook` 管理本地 `pre-commit`。

安装：

```bash
make hooks-install
```

当前 `pre-commit` 会执行：

- `go -C backend fix ./...`
- `cd backend && golangci-lint run ./...`
- `go -C backend test ./...`
- `go -C backend vet ./...`
- `pnpm -C frontend run lint`
- `pnpm -C frontend run test`

## 构建与部署

### 前端产物

Vite 当前输出目录是 `frontend/vite.config.js` 中的 `../backend/public`，后端通过 `backend/embed_public.go` 将其嵌入编译产物，因此发布镜像只需要后端二进制即可承载静态资源。

### 后端发布二进制

当前发布命令：

```bash
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 \
  go -C backend build -trimpath -buildvcs=false -ldflags "-w -s -buildid=" -o long ./cmd/server
```

### GitHub Actions

当前 workflow 位于 `.github/workflows/build.yml`，在 `main` 分支 push 后执行：

1. 读取项目的 Node.js 和 pnpm 版本，执行 `make deps-ci` 和 `make build`。
2. 构建 Linux `amd64` 后端二进制，连同 Docker 和 Compose 文件打包上传至 `SERVER_IP` 指定的服务器。
3. 通过 SSH 解包，使用 Docker Compose 在服务器端构建并重建服务，最后清理悬空镜像。

### 服务器部署约束

- 当前只有一台阿里云 2C2G 主机。系统和中间件估计占用 800 MB 至 1 GB，全部游戏服务合计暂按约 1 GB 规划。两个 vCPU 由整机共享。
- 当前 Compose 运行一个 `long` 服务。后续房间独立运行时，网关、后台、Runner 和所有房间仍共享同一份[单机资源预算](./docs/implementation/room-services/README.md#单机资源预算)。
- 部署目录为 `/home/docker-images/long`。具体发布步骤见 [GitHub Actions 工作流](./.github/workflows/build.yml)，下列命令展示解包后的网络准备与构建启动步骤。

```bash
cd /home/docker-images/long
docker network inspect docker-compose_app-net >/dev/null 2>&1 || \
  docker network create docker-compose_app-net
CONSUL_ADDR=... CONSUL_CONFIG_KEY=... docker compose up -d --build --force-recreate
```

## 测试特性

- 后端测试使用 `miniredis`，不依赖真实 Redis。
- 前端测试主要使用 `vitest` 做源码模式校验和工具逻辑校验，不依赖完整浏览器渲染环境。

## 文档入口

- [项目文档索引](./docs/README.md)汇总当前方案、开发参考、数值规范和候选设计。
- [房间服务化路线](./docs/implementation/room-services/README.md)给出七阶段交付、单机资源预算、工期与回退条件。
- [战斗性能与 Rust 房间服务评估](./docs/reports/2026-12-14-战斗性能与Rust房间服务评估.md)记录进程容量与压测建议。
- [点击延迟脚本](./docs/developer-reference/2026-05-06-local-click-latency-脚本使用说明.md)用于本地排查。
- [历史归档](./docs/archive/)保存已完成或废弃的文档。
