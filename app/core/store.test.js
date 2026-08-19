import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from './store.js';

test('createStore 读取/写入并触发订阅', () => {
  const store = createStore({ count: 0 });
  let calls = 0;
  store.subscribe(() => calls++);

  store.state.count = 1;
  assert.equal(store.state.count, 1);
  assert.equal(calls, 1);

  store.state.count = 1; // 相同值不触发
  assert.equal(calls, 1);
});

test('set() 合并更新 + snapshot()', () => {
  const store = createStore({ a: 1, b: 2 });
  store.set({ b: 3, c: 4 });
  assert.deepEqual(store.snapshot(), { a: 1, b: 3, c: 4 });
});

test('subscribe 返回取消订阅函数', () => {
  const store = createStore({ x: 0 });
  let calls = 0;
  const unsub = store.subscribe(() => calls++);
  store.state.x = 1;
  unsub();
  store.state.x = 2;
  assert.equal(calls, 1);
});

test('deleteProperty 触发订阅', () => {
  const store = createStore({ x: 1, y: 2 });
  let calls = 0;
  store.subscribe(() => calls++);
  delete store.state.x;
  assert.equal(calls, 1);
  assert.equal(store.state.x, undefined);
});
