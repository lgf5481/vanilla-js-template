import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LRUCache } from './cache.js';

test('get/set 基本读写', () => {
  const cache = new LRUCache(10);
  cache.set('a', 1);
  assert.equal(cache.get('a'), 1);
  assert.equal(cache.get('missing'), undefined);
});

test('超过容量按 LRU 淘汰最久未使用项', () => {
  const cache = new LRUCache(2);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.get('a'); // 将 a 标记为最近使用
  cache.set('c', 3); // 淘汰 b
  assert.equal(cache.get('a'), 1);
  assert.equal(cache.get('b'), undefined);
  assert.equal(cache.get('c'), 3);
});

test('TTL 过期后读取返回 undefined', async () => {
  const cache = new LRUCache(10, 20);
  cache.set('a', 1);
  assert.equal(cache.get('a'), 1);
  await new Promise((r) => setTimeout(r, 40));
  assert.equal(cache.get('a'), undefined);
});

test('delete / clear', () => {
  const cache = new LRUCache(10);
  cache.set('a', 1);
  cache.set('b', 2);
  assert.equal(cache.delete('a'), true);
  assert.equal(cache.delete('a'), false);
  cache.clear();
  assert.equal(cache.size, 0);
});
