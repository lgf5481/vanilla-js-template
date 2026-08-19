# ADR-004：数据库用适配器模式，SQL-first，不引入 ORM

- 状态：已接受
- 日期：2026-08-19

## 决策

数据库访问统一为 `DBAdapter` 接口（query/execute/transaction/close），三实现：`node:sqlite`、Cloudflare D1、Turso HTTP(Hrana)。查询集中在 `server/db/query/*.queries.js`，一律参数化。

## 理由

- ORM 引入依赖且在边缘环境体积/冷启动代价高。
- SQL-first 更可控、可预测性能；适配器模式屏蔽平台差异。
