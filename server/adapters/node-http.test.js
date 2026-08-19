import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createNodeHandler } from './node-http.js';
import { runMigrations } from '../db/migrate.js';

test('node-http：静态服务 + SPA 回退 + /api 转发', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'nova-http-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const env = {
    NODE_ENV: 'development',
    SQLITE_PATH: join(dir, 'test.sqlite'),
    ENCRYPTION_KEY: 'test-key',
  };
  await runMigrations(env);

  const handler = createNodeHandler({ root: resolve(process.cwd()), env });
  const server = http.createServer(handler);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  t.after(() => new Promise((r) => server.close(r)));

  const base = `http://127.0.0.1:${server.address().port}`;

  // 静态 index.html
  let res = await fetch(`${base}/`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);
  assert.match(await res.text(), /bootstrap\.js/);

  // SPA 回退（无扩展名路径 → index.html）
  res = await fetch(`${base}/notes`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);

  // /api 转发
  res = await fetch(`${base}/api/auth/status`, { method: 'POST' });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { configured: false });

  // 缺失的静态资源 → 404
  res = await fetch(`${base}/missing-file.js`);
  assert.equal(res.status, 404);
});
