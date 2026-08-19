/**
 * Vercel Edge Function 入口：静态资源由 Vercel 的 public/ 托管，
 * 此处处理 `/api/*`（数据库走 Turso，见 resolver）。
 * SPA 回退路由请在 Vercel 项目配置中设置 rewrite 到 `/`。
 */
import { handleRequest } from '../app.js';

export default async function handler(request) {
  const url = new URL(request.url);
  if (url.pathname.startsWith('/api/')) {
    return handleRequest(request, process.env);
  }
  return new Response('Not found', { status: 404 });
}
