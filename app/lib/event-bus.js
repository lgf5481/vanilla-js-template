/**
 * 事件总线：仅用于必须跨模块通知的极少数场景（路由变化、全局 toast 等），
 * 不能替代模块间数据依赖——模块间原则上不应有数据依赖。
 * 纯函数，无 DOM 依赖。
 */

const listeners = new Map(); // event -> Set<fn>

/**
 * @param {string} event
 * @param {(payload:any)=>void} fn
 * @returns {()=>void} 取消订阅
 */
export function on(event, fn) {
  if (!listeners.has(event)) listeners.set(event, new Set());
  listeners.get(event).add(fn);
  return () => off(event, fn);
}

/**
 * @param {string} event
 * @param {any} [payload]
 */
export function emit(event, payload) {
  const set = listeners.get(event);
  if (!set) return;
  for (const fn of [...set]) {
    try {
      fn(payload);
    } catch (err) {
      console.error('[event-bus]', event, err);
    }
  }
}

/**
 * @param {string} event
 * @param {(payload:any)=>void} fn
 */
export function off(event, fn) {
  const set = listeners.get(event);
  if (set) set.delete(fn);
}
