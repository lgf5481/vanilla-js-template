/**
 * 洋葱模型中间件链：CORS → 鉴权(X-Auth-Password) → 限流 → 业务路由 → 统一错误处理。
 * 纯函数，平台无关；业务路由只负责参数校验 + 调用 service。
 */
import { verifyToken } from './crypto.js';
import { HttpError } from './http-error.js';
import { AUTH_HEADER, SETTING_KEYS } from '../../shared/constants.js';

/**
 * 组合中间件链与最终处理器。
 * @param {((ctx:any, next:()=>Promise<any>)=>any)[]} chain
 * @param {(ctx:any)=>any} finalHandler
 */
export function compose(chain, finalHandler) {
  return (ctx) => {
    let index = -1;
    const run = (i) => {
      if (i <= index) return Promise.reject(new Error('next() called multiple times'));
      index = i;
      const fn = i < chain.length ? chain[i] : finalHandler;
      return Promise.resolve(fn(ctx, () => run(i + 1)));
    };
    return run(0);
  };
}

function corsHeaders(ctx) {
  const origin = ctx.request.headers.get('Origin') || '*';
  const headers = new Headers();
  headers.set('Access-Control-Allow-Origin', origin);
  headers.set('Vary', 'Origin');
  headers.set('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  headers.set('Access-Control-Allow-Headers', `Content-Type, ${AUTH_HEADER}`);
  return headers;
}

export function corsMiddleware(ctx, next) {
  if (ctx.request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(ctx) });
  }
  return next().then((res) => {
    const headers = new Headers(res.headers);
    for (const [k, v] of corsHeaders(ctx)) headers.set(k, v);
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  });
}

/**
 * 鉴权中间件。`public` 路由跳过校验。
 */
export function authMiddleware({ public: isPublic = false } = {}) {
  return async (ctx, next) => {
    if (isPublic) return next();
    const passwordHash = ctx.getSetting(SETTING_KEYS.authPasswordHash) || ctx.env.AUTH_PASSWORD_HASH || null;
    if (!passwordHash) return ctx.json({ error: 'Auth not configured' }, 403);
    const token = ctx.request.headers.get(AUTH_HEADER);
    if (!token) return ctx.json({ error: 'Unauthorized' }, 401);
    if (!(await verifyToken(passwordHash, token))) return ctx.json({ error: 'Unauthorized' }, 401);
    return next();
  };
}

/* 简单固定窗口限流（内存实现，个人自托管场景足够）。 */
const WINDOW_MS = 60_000;
const LIMIT = 600;
const hits = new Map(); // ip -> number[]

export function rateLimitMiddleware(ctx, next) {
  const ip = (ctx.request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
  const now = Date.now();
  const windowStart = now - WINDOW_MS;
  const recent = (hits.get(ip) || []).filter((t) => t > windowStart);
  if (recent.length >= LIMIT) return ctx.json({ error: 'Too many requests' }, 429);
  recent.push(now);
  hits.set(ip, recent);
  return next();
}

/** 统一错误处理：把 handler 包进 try/catch，映射 HttpError 状态码。 */
export function errorMiddleware(handler) {
  return async (ctx) => {
    try {
      return await handler(ctx);
    } catch (err) {
      const status = err instanceof HttpError ? err.status : 500;
      const message = err instanceof HttpError || status < 500 ? err.message : 'Internal server error';
      if (status >= 500) console.error('[server]', err);
      return ctx.json({ error: message }, status);
    }
  };
}
