/**
 * auth 模块路由：三个公开端点（无需鉴权）。
 * 业务逻辑见 service.js。
 */
import { authStatus, setupAuth, login } from './service.js';

export function registerAuthRoutes(router) {
  router.add('POST', '/api/auth/status', async (ctx) => {
    const body = await readJson(ctx.request);
    return ctx.json(authStatus(ctx));
  }, { public: true });

  router.add('POST', '/api/auth/setup', async (ctx) => {
    const body = await readJson(ctx.request);
    return ctx.json(await setupAuth(ctx, body));
  }, { public: true });

  router.add('POST', '/api/auth/login', async (ctx) => {
    const body = await readJson(ctx.request);
    return ctx.json(await login(ctx, body));
  }, { public: true });
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}
