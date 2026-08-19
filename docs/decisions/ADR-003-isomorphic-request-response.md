# ADR-003：后端统一为 `Request → Response` 纯函数

- 状态：已接受
- 日期：2026-08-19

## 决策

后端核心导出运行时无关的 `handleRequest(request, env)`，平台差异收敛到 `server/adapters/*.entry.js` 薄适配层。

## 理由

Cloudflare Workers、Vercel Edge、Deno、Node 四平台都以标准 Web `Request → Response` 为共同语义，业务代码 100% 复用。
