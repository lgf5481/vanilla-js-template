/**
 * 手写路由器：按 method + path 匹配，支持 `:param` 路径参数与 `*` 通配。
 * 平台无关，纯函数式，无框架依赖。
 */

function split(path) {
  return path.split('/').filter(Boolean);
}

export class Router {
  constructor() {
    /** @type {{method:string, pattern:string[], handler:Function, meta:object}[]} */
    this.routes = [];
  }

  /**
   * 注册路由。
   * @param {string} method GET/POST/PUT/DELETE...
   * @param {string} pattern 如 '/api/notes/:id'，'*' 表示通配
   * @param {(ctx:any)=>Promise<Response>|Response} handler
   * @param {object} [meta] 附加元数据（public 等）
   */
  add(method, pattern, handler, meta = {}) {
    this.routes.push({
      method: method.toUpperCase(),
      pattern: pattern === '*' ? ['*'] : split(pattern),
      handler,
      meta,
    });
  }

  /**
   * 匹配路由。
   * @param {string} method HTTP 方法
   * @param {string} path 请求路径
   * @returns {{handler:Function, params:object, meta:object}|null}
   */
  match(method, path) {
    const segs = split(path);
    const upper = method.toUpperCase();
    for (const { method: m, pattern, handler, meta } of this.routes) {
      if (m !== upper) continue;
      if (pattern.length === 1 && pattern[0] === '*') return { handler, params: {}, meta };
      if (pattern.length !== segs.length) continue;
      const params = {};
      let ok = true;
      for (let i = 0; i < segs.length; i++) {
        if (pattern[i].startsWith(':')) params[pattern[i].slice(1)] = decodeURIComponent(segs[i]);
        else if (pattern[i] !== segs[i]) {
          ok = false;
          break;
        }
      }
      if (ok) return { handler, params, meta };
    }
    return null;
  }
}
