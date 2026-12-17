# 玩家端和管理后台

项目使用 Vue 3、Vite 和 Bun。命令在仓库根目录执行，版本与启动配置见[项目入口](../README.md#本地开发)。

- `make deps-ci` 按 `frontend/bun.lock` 安装，`bun --cwd=frontend add 包名` 新增依赖。
- `make frontend-dev` 启动开发服务器，`make dev` 同时启动 Go 与 Rust。
- `make build` 构建并预压缩静态文件。产物由 Go 嵌入，使用 `make check` 验证整条链路。
- `make frontend-test` 执行 Vitest。首屏预算测试用独立目录生成生产包，递归计算同步资源和最大单个 JS 块，逐文件检查 Brotli、gzip 还原内容。两项 JS 均须小于 500,000 字节。
- `bun --cwd=frontend run proto` 从 [realtime.proto](../backend/internal/realtimepb/realtime.proto) 生成 [realtime.js](./src/proto/realtime.js)，随后运行 `make room-test` 核对 Go、JS 与 Rust 回放。

[App.vue](./src/App.vue) 按路径区分玩家、后台和演示页。[PublicPage.vue](./src/pages/PublicPage.vue) 保持战斗页同步加载，装备、留言、商店、任务、天赋分别按需加载。战斗特效仅在入房时加载，失败时保留攻击交互。大厅二维码在展开或聚焦时请求。

[realtimeTransport.js](./src/utils/realtimeTransport.js) 管理连接，[realtimeProto.js](./src/utils/realtimeProto.js) 管理协议，[bossState.js](./src/utils/bossState.js) 校验并合并增量，[battleGrid.js](./src/utils/battleGrid.js) 复用未变化的格子行。新增影响表格的状态时，同时核对行复用条件和 `v-memo` 的依赖。金额、血量和累计点击数须保留大整数精度。

## 复测

```bash
node frontend/benchmarks/combat.mjs
python3 frontend/benchmarks/battle-render.py
```

第二项需 Python Playwright 和 Chromium，可用 `CHROMIUM_PATH` 指向本机浏览器。脚本在本机临时目录构建生产版 Vue，使用模拟 Boss 测量更新至 DOM 提交和火花布局次数。三人实战脚本仅在[隔离演练](../deploy/ci-smoke.sh)中使用，禁止指向正式服务。
