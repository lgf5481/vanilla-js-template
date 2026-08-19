/**
 * Deno Deploy 入口：静态资源由 Deno 的静态文件托管配置提供，
 * 此处处理 `/api/*`（数据库走 Turso，见 resolver）。
 */
import { handleRequest } from '../app.js';

Deno.serve((request) => handleRequest(request, Deno.env.toObject()));
