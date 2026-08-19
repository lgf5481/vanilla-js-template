/**
 * Node 平台生产入口（Docker / VPS）：启动前执行迁移，随后服务静态资源与 /api。
 * 默认数据库走 Turso（见 resolver 自动选型）；本地 SQLite 可用 DB_DRIVER=sqlite 覆盖。
 */
import { resolve } from 'node:path';
import { runMigrations } from '../db/migrate.js';
import { startServer } from './node-http.js';

const root = resolve(process.cwd());

async function main() {
  const env = { ...process.env, NODE_ENV: process.env.NODE_ENV || 'production' };

  try {
    const applied = await runMigrations(env);
    if (applied.length) console.log(`[db] 已应用迁移：${applied.join(', ')}`);
  } catch (err) {
    // 生产默认 Turso：未配置连接信息时记录清晰提示，仍启动以服务壳层。
    console.error('[db] 迁移失败：', err.message);
  }

  const port = Number(process.env.PORT || 3000);
  await startServer({ root, env, port, host: '0.0.0.0' });
  console.log(`[node] Nova 已启动：http://0.0.0.0:${port}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
