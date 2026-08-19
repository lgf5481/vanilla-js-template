import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runMigrations } from './db/migrate.js';
import { handleRequest } from './app.js';

function makeEnv() {
  const dir = mkdtempSync(join(tmpdir(), 'nova-test-'));
  return {
    dir,
    env: {
      NODE_ENV: 'development',
      SQLITE_PATH: join(dir, 'test.sqlite'),
      ENCRYPTION_KEY: 'test-encryption-key',
    },
  };
}

function jsonRequest(url, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (token) headers['X-Auth-Password'] = token;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  return new Request(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

test('鉴权建立 → 笔记 CRUD → 统计', async (t) => {
  const { dir, env } = makeEnv();
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  await runMigrations(env);

  const base = 'http://test.local';

  // 初始未配置
  let res = await handleRequest(jsonRequest(`${base}/api/auth/status`, { method: 'POST' }), env);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { configured: false });

  // 设置管理密码
  res = await handleRequest(
    jsonRequest(`${base}/api/auth/setup`, { method: 'POST', body: { password: 'secret-password' } }),
    env,
  );
  assert.equal(res.status, 200);
  const session = await res.json();
  assert.ok(session.token);
  assert.ok(session.expiresAt > Date.now());

  // 已配置
  res = await handleRequest(jsonRequest(`${base}/api/auth/status`, { method: 'POST' }), env);
  assert.deepEqual(await res.json(), { configured: true });

  // 错误密码 → 401
  res = await handleRequest(
    jsonRequest(`${base}/api/auth/login`, { method: 'POST', body: { password: 'wrong' } }),
    env,
  );
  assert.equal(res.status, 401);

  // 未带令牌访问受保护接口 → 401
  res = await handleRequest(jsonRequest(`${base}/api/notes`), env);
  assert.equal(res.status, 401);

  // 创建笔记（含标签）
  res = await handleRequest(
    jsonRequest(`${base}/api/notes`, {
      method: 'POST',
      token: session.token,
      body: { title: 'Hello', content: 'world', tags: ['b', 'a'] },
    }),
    env,
  );
  assert.equal(res.status, 201);
  const created = await res.json();
  assert.equal(created.note.title, 'Hello');
  assert.deepEqual(created.note.tags.sort(), ['a', 'b']);

  // 列表
  res = await handleRequest(jsonRequest(`${base}/api/notes`, { token: session.token }), env);
  const list = await res.json();
  assert.equal(list.notes.length, 1);

  // 更新
  res = await handleRequest(
    jsonRequest(`${base}/api/notes/${created.note.id}`, {
      method: 'PUT',
      token: session.token,
      body: { title: 'Hello!', content: 'world', tags: ['a'] },
    }),
    env,
  );
  assert.equal((await res.json()).note.title, 'Hello!');

  // 标签列表
  res = await handleRequest(jsonRequest(`${base}/api/notes/tags`, { token: session.token }), env);
  assert.equal((await res.json()).tags.length, 2);

  // dashboard 统计
  res = await handleRequest(jsonRequest(`${base}/api/dashboard/stats`, { token: session.token }), env);
  const stats = await res.json();
  assert.equal(stats.notesCount, 1);
  assert.equal(stats.tagCount, 2);

  // 删除
  res = await handleRequest(
    jsonRequest(`${base}/api/notes/${created.note.id}`, { method: 'DELETE', token: session.token }),
    env,
  );
  assert.deepEqual(await res.json(), { deleted: true });
});

test('设置模块：display/profile/security 读写（含加密）', async (t) => {
  const { dir, env } = makeEnv();
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  await runMigrations(env);

  const base = 'http://test.local';
  const { token } = await (
    await handleRequest(
      jsonRequest(`${base}/api/auth/setup`, { method: 'POST', body: { password: 'secret-password' } }),
      env,
    )
  ).json();

  // 默认 display
  let res = await handleRequest(jsonRequest(`${base}/api/settings/display`, { token }), env);
  assert.deepEqual(await res.json(), { theme: 'system', lang: 'zh-CN' });

  // 更新 display
  res = await handleRequest(
    jsonRequest(`${base}/api/settings/display`, { method: 'PUT', token, body: { theme: 'dark' } }),
    env,
  );
  assert.equal((await res.json()).theme, 'dark');

  // profile 加密写入/读取
  res = await handleRequest(
    jsonRequest(`${base}/api/settings/profile`, {
      method: 'PUT',
      token,
      body: { name: 'Nova', email: 'nova@example.com' },
    }),
    env,
  );
  assert.deepEqual(await res.json(), { name: 'Nova', email: 'nova@example.com' });

  res = await handleRequest(jsonRequest(`${base}/api/settings/profile`, { token }), env);
  assert.deepEqual(await res.json(), { name: 'Nova', email: 'nova@example.com' });

  // security 会话时长
  res = await handleRequest(
    jsonRequest(`${base}/api/settings/security`, { method: 'PUT', token, body: { session: '7d' } }),
    env,
  );
  assert.deepEqual(await res.json(), { session: '7d' });
});
