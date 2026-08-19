/**
 * 极简响应式 Store 工厂（Proxy 实现）。
 * 每个模块调用一次得到私有 store，不共享全局单一 store。
 * 纯函数，无 DOM 依赖，可被 node:test 直接测试。
 */

/**
 * @template T
 * @param {T} initialState
 */
export function createStore(initialState = {}) {
  const listeners = new Set();

  /** @type {T} */
  const state = new Proxy({ ...initialState }, {
    set(target, key, value, receiver) {
      const prev = target[key];
      const result = Reflect.set(target, key, value, receiver);
      if (prev !== value) emit();
      return result;
    },
    deleteProperty(target, key) {
      const result = Reflect.deleteProperty(target, key);
      emit();
      return result;
    },
  });

  function emit() {
    for (const fn of [...listeners]) {
      try {
        fn(state);
      } catch (err) {
        console.error('[store] listener error', err);
      }
    }
  }

  return {
    /** 响应式状态对象（直接读写会触发订阅） */
    get state() {
      return state;
    },
    /** 批量合并更新 */
    set(partial) {
      Object.assign(state, partial);
    },
    /** 订阅变更，返回取消订阅函数 */
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    /** 快照（深拷贝一层） */
    snapshot() {
      return { ...state };
    },
  };
}
