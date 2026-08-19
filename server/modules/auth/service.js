/**
 * auth 模块业务逻辑：单密码全局鉴权 + 无状态派生令牌。
 * 路由函数不写 SQL/加解密，只做参数校验并调用本 service。
 */
import { hashPassword, verifyPassword, signToken, randomNonce } from '../../core/crypto.js';
import { HttpError } from '../../core/http-error.js';
import { SETTING_KEYS, DEFAULT_SESSION, SESSION_DURATIONS } from '../../../shared/constants.js';
import { isValidPassword } from '../../../shared/validate.js';

function storedHash(ctx) {
  return ctx.getSetting(SETTING_KEYS.authPasswordHash) || ctx.env.AUTH_PASSWORD_HASH || null;
}

/** 是否已配置管理密码（公开接口）。 */
export function authStatus(ctx) {
  return { configured: Boolean(storedHash(ctx)) };
}

/** 首次设置管理密码（仅当尚未配置时）。 */
export async function setupAuth(ctx, { password } = {}) {
  if (storedHash(ctx)) throw new HttpError(409, 'Already configured');
  if (!isValidPassword(password)) throw new HttpError(400, 'Password must be at least 8 characters');
  const hash = await hashPassword(password);
  await ctx.setSetting(SETTING_KEYS.authPasswordHash, hash);
  return issueSession(ctx, hash);
}

/** 登录：校验密码并签发令牌。 */
export async function login(ctx, { password } = {}) {
  const hash = storedHash(ctx);
  if (!hash) throw new HttpError(403, 'Auth not configured');
  if (!(await verifyPassword(password, hash))) throw new HttpError(401, 'Invalid password');
  return issueSession(ctx, hash);
}

/** 依据默认会话时长签发无状态令牌。 */
async function issueSession(ctx, hash) {
  const session = ctx.getSetting(SETTING_KEYS.authSessionDefault) || DEFAULT_SESSION;
  const duration = SESSION_DURATIONS[session] ?? SESSION_DURATIONS[DEFAULT_SESSION];
  const expiresAt = Date.now() + duration;
  const nonce = randomNonce();
  const token = await signToken(hash, expiresAt, nonce);
  return {
    token,
    expiresAt,
    scope: session === 'until-browser' ? 'session' : 'local',
  };
}
