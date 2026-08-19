# justfile —— 命令面速览见 README.md / ARCHITECTURE.md 第 6 节。
# 所有命令都是对 scripts/ 下零依赖脚本的薄封装。

set shell := ["bash", "-uc"]

default:
    just --list

# ---------- 开发 ----------
dev:
    node --disable-warning=ExperimentalWarning scripts/dev-server.js

# ---------- 数据库 ----------
db:migrate:
    node --disable-warning=ExperimentalWarning scripts/db-migrate.js

db:seed:
    node --disable-warning=ExperimentalWarning scripts/db-seed.js

db:reset:
    node --disable-warning=ExperimentalWarning scripts/db-migrate.js --reset

# ---------- 校验 ----------
lint:
    node scripts/lint.js

test:
    node --disable-warning=ExperimentalWarning --test

i18n:check:
    node scripts/i18n-check.js

deps:check:
    node scripts/deps-check.js

# ---------- 构建 ----------
build:
    node scripts/build.js

build:budget:
    node scripts/bundle-budget-check.js

# ---------- 部署（平台官方 CLI 通过 npx 临时调用，不写入依赖） ----------
deploy:cloudflare:
    npx wrangler@3 deploy

deploy:vercel:
    npx vercel@latest deploy --prod

deploy:deno:
    npx --yes deno deploy --project=default server/adapters/deno.entry.js

deploy:docker:
    docker build -t nova .
