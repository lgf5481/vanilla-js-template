/**
 * settings 模块业务逻辑：显示偏好 / 用户资料（加密）/ 安全（会话时长）。
 * 敏感字段（用户资料）经 server/core/crypto.js 信封加密后落库，不做明文存取。
 */
import { HttpError } from '../../core/http-error.js';
import { encryptSecret, decryptSecret } from '../../core/crypto.js';
import { SETTING_KEYS, SESSION_DURATIONS } from '../../../shared/constants.js';
import { validateProfile, normalizeTheme, normalizeLang } from '../../../shared/validate.js';

const DEFAULT_DISPLAY = { theme: 'system', lang: 'zh-CN' };

function encryptionKey(ctx) {
  const key = ctx.env.ENCRYPTION_KEY;
  if (!key) throw new HttpError(500, 'ENCRYPTION_KEY is not configured');
  return key;
}

/* ---------------- 显示偏好 ---------------- */

export async function getDisplay(ctx) {
  const raw = ctx.getSetting(SETTING_KEYS.display);
  try {
    return raw ? { ...DEFAULT_DISPLAY, ...JSON.parse(raw) } : { ...DEFAULT_DISPLAY };
  } catch {
    return { ...DEFAULT_DISPLAY };
  }
}

export async function updateDisplay(ctx, input = {}) {
  const current = await getDisplay(ctx);
  const next = { ...current };
  if (input.theme !== undefined) next.theme = normalizeTheme(input.theme) || current.theme;
  if (input.lang !== undefined) next.lang = normalizeLang(input.lang) || current.lang;
  await ctx.setSetting(SETTING_KEYS.display, JSON.stringify(next));
  return next;
}

/* ---------------- 用户资料（加密） ---------------- */

export async function getProfile(ctx) {
  const raw = ctx.getSetting(SETTING_KEYS.profile);
  if (!raw) return { name: '', email: '' };
  try {
    return JSON.parse(await decryptSecret(raw, encryptionKey(ctx)));
  } catch {
    return { name: '', email: '' };
  }
}

export async function updateProfile(ctx, input = {}) {
  const { ok, errors } = validateProfile(input);
  if (!ok) throw new HttpError(400, errors.name ? 'Name is required' : 'Email is invalid');
  const profile = { name: String(input.name).trim(), email: String(input.email || '').trim() };
  const encrypted = await encryptSecret(JSON.stringify(profile), encryptionKey(ctx));
  await ctx.setSetting(SETTING_KEYS.profile, encrypted);
  return profile;
}

/* ---------------- 安全（默认会话时长） ---------------- */

export async function getSecurity(ctx) {
  return { session: ctx.getSetting(SETTING_KEYS.authSessionDefault) || '24h' };
}

export async function updateSecurity(ctx, input = {}) {
  const session = input.session;
  if (!SESSION_DURATIONS[session]) throw new HttpError(400, 'Invalid session duration');
  await ctx.setSetting(SETTING_KEYS.authSessionDefault, session);
  return { session };
}
