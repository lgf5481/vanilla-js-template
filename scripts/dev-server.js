/**
 * 本地开发服务器：Node 适配器 + 本地 SQLite，启动前自动执行数据库迁移。
 * 用法：node scripts/dev-server.js（等价于 just dev）。
 */
import { resolve } from 'node:path';
import { loadEnv } from './lib/env.js';
import { runMigrations } from '../server/db/migrate.js';
import { startServer } from '../server/adapters/node-http.js';

const root = resolve(process.cwd());

async function main() {
  const rawEnv = loadEnv(root);
  const env = {
    ...rawEnv,
    NODE_ENV: rawEnv.NODE_ENV || 'development',
    SQLITE_PATH: rawEnv.SQLITE_PATH || './data/dev.sqlite',
    // 本地开发默认加密密钥，避免首次启动必须配置 .env；生产环境务必显式设置。
    ENCRYPTION_KEY: rawEnv.ENCRYPTION_KEY || 'nova-dev-encryption-key',
  };
  if (!rawEnv.ENCRYPTION_KEY) {
    console.warn('[dev] 未设置 ENCRYPTION_KEY，已使用开发默认值（仅限本地开发）。');
  }

  const applied = await runMigrations(env);
  if (applied.length) console.log(`[db] 已应用迁移：${applied.join(', ')}`);

  const port = Number(rawEnv.PORT || 3000);
  await startServer({ root, env, port, host: '0.0.0.0' });
  console.log(`[dev] Nova 开发服务器已启动：http://0.0.0.0:${port}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
