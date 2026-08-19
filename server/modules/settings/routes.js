/**
 * settings 模块路由：参数校验 + 调用 service（不写 SQL/加解密）。
 */
import { getDisplay, updateDisplay, getProfile, updateProfile, getSecurity, updateSecurity } from './service.js';

export function registerSettingsRoutes(router) {
  router.add('GET', '/api/settings/display', (ctx) => getDisplay(ctx).then((d) => ctx.json(d)));
  router.add('PUT', '/api/settings/display', async (ctx) => {
    const body = await readJson(ctx.request);
    return ctx.json(await updateDisplay(ctx, body));
  });

  router.add('GET', '/api/settings/profile', (ctx) => getProfile(ctx).then((d) => ctx.json(d)));
  router.add('PUT', '/api/settings/profile', async (ctx) => {
    const body = await readJson(ctx.request);
    return ctx.json(await updateProfile(ctx, body));
  });

  router.add('GET', '/api/settings/security', (ctx) => getSecurity(ctx).then((d) => ctx.json(d)));
  router.add('PUT', '/api/settings/security', async (ctx) => {
    const body = await readJson(ctx.request);
    return ctx.json(await updateSecurity(ctx, body));
  });
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}
