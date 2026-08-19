/**
 * 数据库迁移 CLI：按序执行 server/db/migrations/*.sql。
 * 用法：node scripts/db-migrate.js [--reset]（--reset 仅对本地 SQLite 生效）。
 */
import { resolve } from 'node:path';
import { rmSync } from 'node:fs';
import { loadEnv } from './lib/env.js';
import { runMigrations } from '../server/db/migrate.js';

const reset = process.argv.includes('--reset');

function isSqlite(env) {
  return env.DB_DRIVER === 'sqlite' || (!env.DB_DRIVER && env.NODE_ENV !== 'production');
}

async function main() {
  const rawEnv = loadEnv();
  const env = { ...rawEnv, NODE_ENV: rawEnv.NODE_ENV || 'development' };

  if (reset) {
    if (!isSqlite(env)) {
      console.warn('[db] --reset 仅对本地 SQLite 生效，已跳过。');
    } else {
      const dbPath = resolve(process.cwd(), env.SQLITE_PATH || './data/dev.sqlite');
      rmSync(dbPath, { force: true });
      console.log(`[db] 已删除本地数据库：${dbPath}`);
    }
  }

  const applied = await runMigrations(env);
  console.log(applied.length ? `[db] 已应用迁移：${applied.join(', ')}` : '[db] 数据库已是最新版本。');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
