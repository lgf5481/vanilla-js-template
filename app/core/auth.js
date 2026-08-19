/**
 * 前端鉴权状态：无状态派生令牌的本地保存与读取。
 * - 定时会话（小时/天）存 localStorage；
 * - "直到下次浏览器打开" 存 sessionStorage。
 */

const STORAGE_KEY = 'nova:auth';
let unauthorizedHandler = null;

const state = { token: null, expiresAt: 0, scope: 'local' };

/** 当前令牌（用于 X-Auth-Password 请求头） */
export function getToken() {
  return state.token;
}

/** 是否处于有效登录态 */
export function isAuthed() {
  return Boolean(state.token) && state.expiresAt > Date.now();
}

/** 会话作用域：local | session */
export function getScope() {
  return state.scope;
}

/**
 * 写入会话。scope=session 表示"直到下次浏览器打开"。
 * @param {string} token
 * @param {number} expiresAt 毫秒时间戳
 * @param {'local'|'session'} scope
 */
export function setSession(token, expiresAt, scope = 'local') {
  state.token = token;
  state.expiresAt = expiresAt;
  state.scope = scope;
  const payload = JSON.stringify({ token, expiresAt });
  const target = scope === 'session' ? sessionStorage : localStorage;
  target.setItem(STORAGE_KEY, payload);
  if (scope === 'session') localStorage.removeItem(STORAGE_KEY);
  else sessionStorage.removeItem(STORAGE_KEY);
}

/** 从本地存储恢复（优先 sessionStorage） */
export function restore() {
  for (const storage of [sessionStorage, localStorage]) {
    try {
      const raw = storage.getItem(STORAGE_KEY);
      if (!raw) continue;
      const data = JSON.parse(raw);
      state.token = data.token;
      state.expiresAt = data.expiresAt;
      state.scope = storage === sessionStorage ? 'session' : 'local';
      return;
    } catch {
      /* 忽略损坏数据 */
    }
  }
}

/** 清空本地凭证 */
export function clear() {
  state.token = null;
  state.expiresAt = 0;
  localStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(STORAGE_KEY);
}

/** 设置 401 兜底回调（bootstrap 注入：清凭证并回到登录页） */
export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

/** 触发 401 兜底 */
export function handleUnauthorized() {
  if (unauthorizedHandler) unauthorizedHandler();
}
