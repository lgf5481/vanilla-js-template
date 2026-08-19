# ADR-001：前端不引入框架，改用原生 Web Components

- 状态：已接受
- 日期：2026-08-19

## 决策

前端组件化采用原生 Custom Elements + Shadow DOM，不引入 React/Vue/Svelte。

## 理由

- 满足「零第三方运行时依赖」硬约束（`package.json` 依赖恒为空）。
- Shadow DOM 天然提供组件级样式隔离，契合模块解耦要求。
- 自定义属性可穿透 Shadow DOM，暗黑模式只需切换 `<html data-theme>`。
