/**
 * 统一 fetch 封装：自动附加 X-Auth-Password、统一错误处理、401 触发重新鉴权。
 */
import { getToken, handleUnauthorized } from '../core/auth.js';

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * 调用后端 API（路径以 / 开头，自动补 /api 前缀）。
 * @param {string} path
 * @param {object} [options]
 */
export async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getToken();
  if (token) headers['X-Auth-Password'] = token;
  if (options.body !== undefined && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`/api${path}`, { ...options, headers });

  if (res.status === 401) handleUnauthorized();

  if (!res.ok) {
    let message = res.statusText;
    try {
      const data = await res.json();
      if (data && data.error) message = data.error;
    } catch {
      /* 保留 statusText */
    }
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export const http = {
  get: (path) => api(path),
  post: (path, body) => api(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path, body) => api(path, { method: 'PUT', body: JSON.stringify(body) }),
  del: (path) => api(path, { method: 'DELETE' }),
};
