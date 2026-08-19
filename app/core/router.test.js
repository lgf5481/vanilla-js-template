import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerRoute, match } from './router.js';

// 注：match/registerRoute 为纯函数（不触碰 window/location/history），可在 Node 中测试。

test('registerRoute + match 精确匹配', () => {
  const handler = () => {};
  registerRoute('/notes', handler);
  const found = match('/notes');
  assert.equal(found.handler, handler);
  assert.deepEqual(found.params, {});
});

test('match 支持 :param 路径参数', () => {
  const handler = () => {};
  registerRoute('/notes/:id', handler);
  const found = match('/notes/42');
  assert.equal(found.handler, handler);
  assert.deepEqual(found.params, { id: '42' });
});

test('match 对不匹配路径返回 null', () => {
  assert.equal(match('/definitely/not/registered'), null);
});

test('match 对 param 值做 decodeURIComponent', () => {
  registerRoute('/tags/:name', () => {});
  const found = match('/tags/a%20b');
  assert.deepEqual(found.params, { name: 'a b' });
});
