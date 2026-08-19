/**
 * Cloudflare Workers / Pages 入口：静态资源由 Pages 的 ASSETS 绑定托管，
 * `/api/*` 转发给同构 handleRequest（数据库走 D1，见 resolver）。
 */
import { handleRequest } from '../app.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) {
      if (env.ASSETS) return env.ASSETS.fetch(request);
      return new Response('Not found', { status: 404 });
    }
    return handleRequest(request, env);
  },
};
