/**
 * 手写 History API 路由。
 * 路由表由模块注册表派生（bootstrap 组装），支持 `:param` 路径参数。
 */

const routes = []; // { pattern: string[], handler }

/** 注册一条路由（pattern 支持 `:param` 段） */
export function registerRoute(pattern, handler) {
  routes.push({ pattern: split(pattern), handler });
}

/** 程序化跳转 */
export function navigate(path) {
  if (location.pathname === path) return dispatch();
  history.pushState({}, '', path);
  dispatch();
}

/** 当前路径 */
export function currentPath() {
  return location.pathname;
}

/** 启动路由：监听 popstate 并首次派发 */
export function start() {
  window.addEventListener('popstate', dispatch);
  dispatch();
}

function split(path) {
  return path.split('/').filter(Boolean);
}

/** 匹配路径，返回 { handler, params } 或 null */
export function match(path) {
  const segs = split(path);
  for (const { pattern, handler } of routes) {
    if (pattern.length !== segs.length) continue;
    const params = {};
    let ok = true;
    for (let i = 0; i < segs.length; i++) {
      if (pattern[i].startsWith(':')) params[pattern[i].slice(1)] = decodeURIComponent(segs[i]);
      else if (pattern[i] !== segs[i]) { ok = false; break; }
    }
    if (ok) return { handler, params };
  }
  return null;
}

function dispatch() {
  const found = match(location.pathname);
  if (found) found.handler(found.params);
}
