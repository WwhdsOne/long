SHELL := /bin/sh
GO ?= go
CARGO ?= cargo
ROOM_WORKER := $(CURDIR)/room-worker/target/release/long-room
LONG_ROOM_ROOT ?= $(CURDIR)/.long-rooms
BUN ?= bun
MAKEFLAGS += --no-print-directory

.DEFAULT_GOAL := help

.PHONY: help deps deps-ci dev build test check room-build room-test \
	backend-run backend-test backend-vet backend-fix backend-backfill-boss-kills backend-check-boss-kills \
	frontend-dev frontend-build frontend-preview frontend-test hooks-install

help: ## 显示可用命令
	@awk 'BEGIN {FS = ":.*## "}; /^[a-zA-Z0-9_.-]+:.*## / {printf "%-18s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

deps: ## 安装前端依赖
	$(BUN) --cwd=frontend install

deps-ci: ## 以 CI 模式安装前端依赖
	$(BUN) --cwd=frontend install --frozen-lockfile

dev: room-build ## 同时启动后端和前端开发环境
	@backend_pid=''; frontend_pid=''; status=0; \
	trap 'test -n "$$backend_pid" && kill $$backend_pid 2>/dev/null || true; test -n "$$frontend_pid" && kill $$frontend_pid 2>/dev/null || true' INT TERM EXIT; \
	LONG_ROOM_ROOT="$(LONG_ROOM_ROOT)" LONG_ROOM_WORKER="$(ROOM_WORKER)" $(GO) -C backend run ./cmd/server & backend_pid=$$!; \
	$(BUN) --cwd=frontend run dev & frontend_pid=$$!; \
	while :; do \
		if ! kill -0 $$backend_pid 2>/dev/null; then \
			wait $$backend_pid || status=$$?; \
			break; \
		fi; \
		if ! kill -0 $$frontend_pid 2>/dev/null; then \
			wait $$frontend_pid || status=$$?; \
			break; \
		fi; \
		sleep 1; \
	done; \
	kill $$backend_pid $$frontend_pid 2>/dev/null || true; \
	wait $$backend_pid 2>/dev/null || true; \
	wait $$frontend_pid 2>/dev/null || true; \
	exit $$status

build: frontend-build ## 构建前端产物到 backend/public

test: backend-test ## 运行后端测试

check: build ## 先生成 go:embed 所需的前端产物，再执行全量校验
	$(MAKE) room-test backend-vet frontend-test backend-lint frontend-lint

room-build: ## 构建本地 Rust 战斗房间
	$(CARGO) build --locked --release --manifest-path room-worker/Cargo.toml

room-test: room-build ## 校验房间实现、跨语言回放和全部 Go 测试
	$(CARGO) fmt --manifest-path room-worker/Cargo.toml --check
	$(CARGO) test --locked --manifest-path room-worker/Cargo.toml
	$(CARGO) clippy --locked --manifest-path room-worker/Cargo.toml --all-targets -- -D warnings
	LONG_ROOM_TEST_BINARY="$(ROOM_WORKER)" LONG_COMBAT_RUST_TEST=1 LONG_BROWSER_INTEROP=1 $(GO) -C backend test -count=1 ./...

backend-run: room-build ## 单独启动后端服务
	LONG_ROOM_ROOT="$(LONG_ROOM_ROOT)" LONG_ROOM_WORKER="$(ROOM_WORKER)" $(GO) -C backend run ./cmd/server

backend-test: ## 运行后端测试
	$(GO) -C backend test ./...

backend-vet: ## 运行 go vet
	$(GO) -C backend vet ./...

backend-lint: ## 运行 golangci-lint
	cd backend && golangci-lint run ./...

backend-fix: ## 运行 go fix
	$(GO) -C backend fix ./...

backend-backfill-boss-kills: ## 回填 Boss 击杀统计到 Redis
	$(GO) -C backend run ./cmd/backfillbosskills

backend-check-boss-kills: ## 检查 Redis 中的 Boss 击杀统计
	$(GO) -C backend run ./cmd/checkbosskills

frontend-dev: ## 单独启动前端开发服务器
	$(BUN) --cwd=frontend run dev

frontend-build: ## 构建前端产物
	$(BUN) --cwd=frontend run build

frontend-lint: ## 运行前端 ESLint
	$(BUN) --cwd=frontend run lint

frontend-test: ## 运行前端测试
	$(BUN) --cwd=frontend run test

frontend-preview: ## 预览前端产物
	$(BUN) --cwd=frontend run preview

hooks-install: ## 安装 Git hooks（需要本地已安装 lefthook）
	lefthook install

update-all:
	cd $(PROJECT_ROOT)./backend && $(GO) get -u ./... && $(GO) mod tidy
	$(BUN) --cwd=frontend update
