/**
 * 同构后端核心：合并各模块路由，导出运行时无关的 `handleRequest(request, env)`。
 * 平台差异全部收敛在 server/adapters/*.entry.js 的薄适配层。
 */
import { Router } from './core/router.js';
import { createContext } from './core/context.js';
import {
  compose,
  corsMiddleware,
  authMiddleware,
  rateLimitMiddleware,
  errorMiddleware,
} from './core/middleware.js';
import { registerAuthRoutes } from './modules/auth/routes.js';
import { registerNotesRoutes } from './modules/notes/routes.js';
import { registerSettingsRoutes } from './modules/settings/routes.js';
import { registerDashboardRoutes } from './modules/dashboard/routes.js';

const router = new Router();
registerAuthRoutes(router);
registerDashboardRoutes(router);
registerNotesRoutes(router);
registerSettingsRoutes(router);

/* 公开端点：无需 X-Auth-Password 校验。 */
const PUBLIC_ROUTES = [
  ['POST', '/api/auth/status'],
  ['POST', '/api/auth/setup'],
  ['POST', '/api/auth/login'],
];

function isPublic(method, path) {
  return PUBLIC_ROUTES.some(([m, p]) => m === method && p === path);
}

/**
 * @param {Request} request
 * @param {Record<string, any>} env 平台注入的环境/绑定统一视图
 * @returns {Promise<Response>}
 */
export async function handleRequest(request, env = {}) {
  const url = new URL(request.url);
  const matched = router.match(request.method, url.pathname);
  if (!matched) {
    return Response.json({ error: 'Not found' }, { status: 404 });
  }

  const ctx = await createContext(env);
  ctx.request = request;
  ctx.url = url;
  ctx.params = matched.params;

  const chain = [
    corsMiddleware,
    authMiddleware({ public: isPublic(request.method, url.pathname) }),
    rateLimitMiddleware,
  ];

  return compose(chain, errorMiddleware(matched.handler))(ctx);
}
