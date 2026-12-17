# 项目协作规则

本文件只放长期稳定的协作规则、仓库导航和工作流约束。

- 不放一次性任务单、临时 TODO、阶段性实现方案。
- 一次性设计、计划、记录统一写入 `docs/`。
- `AGENTS.md` 与 `CLAUDE.md` 必须保持正文完全一致。

## 语言

- 所有回复、解释、代码注释、commit message 均使用中文。
- 变量名、函数名、类型名遵循项目既有约定，可保留英文。
- 错误信息和日志的解读使用中文说明。

## 项目概述

Hai-world 是以 Boss 战斗为核心的实时点击游戏，包含房间分线、装备、天赋、任务、留言墙、商店与后台管理。前端使用 Vue 3、Vite 和 Bun，后端使用 Go 1.27.5、Hertz、Redis 和 MongoDB。Go、Node.js 和 Bun 版本分别以 `backend/go.mod`、根目录 `.nvmrc` 和 `frontend/package.json` 为准。

## 仓库导航

### 顶层

- `AGENTS.md` / `CLAUDE.md`
  - 长期协作规则。两份文件正文必须一致。
- `README.md`
  - 当前有效的项目入口文档。
- `Makefile`
  - 本地开发、构建、测试、hook 安装入口。
- `lefthook.yml`
  - 本地提交前检查。
- `Dockerfile`、`docker-compose.yml`、`.github/workflows/build.yml`
  - 发布镜像、容器配置和自动部署流程。
- `docs/`
  - 一次性任务文档、设计、计划、总结、归档。

### 后端 `backend/`

- 模块路径：`long`
- 启动入口：`cmd/server/main.go`
- 配置打印工具：`cmd/printcfg/main.go`
- 核心业务：`internal/core/`
- HTTP 路由层：`internal/httpapi/`
- 实时推送：`internal/events/`，协议定义在 `internal/realtimepb/realtime.proto`。
- Consul 配置：`internal/config/`
- 管理后台鉴权：`internal/admin/`
- 玩家登录鉴权：`internal/playerauth/`
- OSS 签名：`internal/oss/`
- 冷数据与日志存储：`internal/mongostore/`，异步归档在 `internal/archive/`。
- 静态资源嵌入入口：`embed_public.go`，读取前端构建产物 `public/`。

### 前端 `frontend/`

- 应用入口：`src/main.js`
- 根组件：`src/App.vue`
- 页面目录：`src/pages/`，公共页面状态在 `src/pages/publicPageState.js`。
- 后台组件：`src/components/admin/`
- 实时连接与协议：`src/utils/realtimeTransport.js`、`src/utils/realtimeProto.js`、`src/proto/realtime.js`
- 工具模块：`src/utils/`
- 静态资源：`src/assets/`、`public/`

## 当前架构事实

- 前端不引入路由库，通过 `window.location.pathname` 区分页面。
- 实时主通道为 WebSocket `/api/ws`，高频消息使用 Protobuf。主通道不可用时，状态推送回退到 SSE `/api/events`。
- Redis 保存玩家账号、资产、战斗状态、排行榜和任务进度。MongoDB 必须启用，保存任务定义、商品目录、留言、日志和归档。
- 服务通过 `CONSUL_ADDR` 和 `CONSUL_CONFIG_KEY` 从 Consul KV 读取 YAML。监听到配置索引变化后进程主动退出，由外部拉起。
- Vite 输出到 `backend/public/`，Go 通过 `go:embed` 将静态资源编入服务，由 Hertz 提供访问。

## 命令与执行位置

### 常用命令

```bash
make deps
make dev
make backend-run
make frontend-dev
make build
make test
make frontend-test
make check
make hooks-install
```

### 约束

- Go 命令必须在 `backend/` 目录执行，或使用 `go -C backend ...`。
- 前端命令默认在仓库根目录通过 `bun --cwd=frontend ...` 执行。
- 在仓库根目录执行 `make deps` 安装前端依赖，`make deps-ci` 按 `frontend/bun.lock` 冻结安装。新增前端依赖用 `bun --cwd=frontend add`，同时更新前端锁文件。
- `make test` 只运行后端测试，`make frontend-test` 等价于 `bun --cwd=frontend run test`。
- `make build` 只构建前端。编译发布二进制前先完成前端构建。
- 首次检出后运行 `make deps-ci` 和 `make check`。全量检查先构建 `go:embed` 所需的前端产物，再运行后端测试、`go vet`、前端测试、`golangci-lint` 和 ESLint。

## 提交前校验

仓库使用 `lefthook` 管理本地 `pre-commit`。按需手动执行 `make hooks-install` 安装。检查项以 `lefthook.yml` 为准，串行执行。

- 后端运行 `go -C backend fix ./...`、`cd backend && golangci-lint run ./...`、`go -C backend test ./...`、`go -C backend vet ./...`。
- 前端运行 `bun --cwd=frontend run lint` 和 `bun --cwd=frontend run test`。
- `go fix` 可能修改源码，提交前后检查工作区差异。

## 部署约束

- 根目录 `docker-compose.yml` 是服务器端 `/home/docker-images/long/docker-compose.yml` 的权威来源。
- 推送到 `main` 会触发 `.github/workflows/build.yml`。CI 从 `backend/go.mod` 读取 Go 版本，按 `.nvmrc` 和 `frontend/package.json` 安装 Node.js、Bun 并冻结安装前端依赖，构建前端和 Linux amd64 后端二进制。
- CI 将二进制、`Dockerfile`、`.dockerignore` 和 `docker-compose.yml` 打包，通过 SCP 上传到 `SERVER_IP` 指定的服务器。SSH 部署在 `/home/docker-images/long` 解包，检查网络，停止旧容器并执行 `docker compose up -d --build --force-recreate`。
- 发布镜像基于 `cgr.dev/chainguard/static:latest`，入口为 `./long`。后端发布命令如下。

```bash
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 \
  go -C backend build -trimpath -buildvcs=false -ldflags "-w -s -buildid=" -o long ./cmd/server
```

## 测试特性

- 后端常规测试使用 `miniredis` 和 `httptest`。需要外部 Redis 的调试用例默认跳过。
- 前端通过 Bun 运行 Vitest 4，主要检查源码模式和工具函数逻辑，不依赖完整浏览器渲染环境。

## Read Policy

- 先搜索，后读取。
- 先用 `rg --files`、`rg -n` 缩小范围，再按需用 `sed -n`、定点读取。
- 一次只读当前决策需要的少量文件，读到足够做决定就停止。
- 不要因为“不确定在哪”而连续展开多个目录或无目标扫仓库。

### 本地 CodeGraph

先用 `rg` 定位文件和符号。需要追踪跨文件调用时，从仓库根目录按需使用本地 CodeGraph CLI。

```bash
rtk proxy rg -n 'ClickButton\(' backend/internal
rtk proxy env DO_NOT_TRACK=1 codegraph status .
rtk proxy env DO_NOT_TRACK=1 codegraph query ClickButton -l 3
rtk proxy env DO_NOT_TRACK=1 codegraph callers ClickButton -f core/store.go -l 3
```

- 索引过期时执行 `rtk proxy env DO_NOT_TRACK=1 codegraph sync .`。索引保存在本地 `.codegraph/`，不提交。
- 接口调用和动态分派可能漏检，用 `rg` 与源码核实。没有可用索引时直接用 `rg` 和 `sed`。
- 只使用本地 CLI，不接入 MCP、不启动额外服务、不自动安装或修改 Git 钩子。

## Change Policy

- 改动前先说明准备查看哪些入口文件，以及为什么看它们。
- 只改与当前任务直接相关的文件，不顺手做无关重构、清理或风格统一。
- 如果发现相邻问题但不影响当前任务，只记录，不扩散修改。

## Tool Policy

- 本仓库内禁止使用 MCP、connector、app 和其他远程集成能力。
- 默认只用本地 shell、git、仓库文件和本地非破坏性检查。
- 优先使用本地命令：`rg`、`sed`、`git`、项目测试命令。

## RTK Priority

- 所有可由 `rtk` 代理、且与本仓库工作流重叠的命令，优先使用 `rtk`，以压缩输出、节省 token。
- 这条规则仍然服从 Tool Policy。
- 当 `rtk` 与普通 shell 命令重叠时，优先使用 `rtk` 版本。
- 若 `rtk` 没有对应能力，或属于写操作、复杂交互操作，再退回普通命令或内置编辑能力。
- 优先级默认是：先 `Makefile`，再语言原生命令。

优先探索命令：

- `rtk find`
- `rtk tree`
- `rtk ls`
- `rtk grep`
- `rtk read`

优先 Git 检查：

- `rtk git status`
- `rtk git diff`
- `rtk git log`

项目入口优先：

- `rtk make test`
- `rtk make check`
- `rtk make build`

## Git Workflow

- 遇到功能改动、接口改动、权限改动、数据模型改动时，统一切到 `dev` 分支开发。
- 禁止直接在 `main` 上做这类开发改动。
- 如果 `dev` 不存在，先从 `main` 创建；如果已存在，先切到 `dev` 并确认工作区状态。
- 完成后先在 `dev` 提交，再合并回 `main`；需要推送时，同时推送 `main` 和 `dev`。
- 最终说明中明确给出 `dev` 提交和合并后的 `main` 提交。

## docs 约束

- 一次性任务、设计说明、执行计划、阶段记录统一写入 `docs/`。
- 新文档优先放入 `docs/` 的现有分类目录，不要把大量新文件继续堆在 `docs/` 顶层。
- 已完成的一次性方案、计划、记录和明确废弃的文档按原分类归入 `docs/archive/`，保留子目录层次。仍生效的规范和开发参考留在当前分类。
- `docs/archive/` 下的文档不作为当前实现依据。
- `docs/README.md` 是文档总索引。新增、移动或归档文档时同步更新索引和相关引用。

## 工程原则

### Think Before Coding

- 明确假设，不要静默猜测。
- 有多种解释时，先把分歧讲清楚，不要悄悄选一种。
- 如果存在更简单的实现路径，要明确指出。

### Simplicity First

- 用满足需求的最小代码解决问题。
- 不为未被请求的扩展性、可配置性或抽象付出复杂度。
- 不为不可能发生的场景补复杂错误处理。

### Surgical Changes

- 每一处改动都应直接服务于当前任务。
- 只清理自己引入的冗余，不顺手清扫历史遗留问题。
- 若你的改动导致 import、变量、函数变成未使用状态，应一并清理。

### Goal-Driven Execution

- 把任务转换成可验证目标。
- 能写测试就先用测试或已有校验命令证明行为。
- 完成前至少说明你做了哪些验证；没有验证时明确说明原因。
