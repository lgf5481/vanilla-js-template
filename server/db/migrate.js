/**
 * 极简迁移 runner：按文件名顺序执行 server/db/migrations/*.sql，
 * 已执行版本记录在 app_settings 的 settings:migrations:version。
 * 迁移文件只增不改（AGENTS.md 第 10 条）。
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveAdapter } from './resolver.js';
import { SETTING_KEYS } from '../../shared/constants.js';

const MIGRATIONS_DIR = join(dirname(fileURLToPath(import.meta.url)), 'migrations');

/**
 * 应用所有待执行迁移。
 * @param {Record<string, any>} env
 * @returns {Promise<string[]>} 本次实际应用的迁移文件名
 */
export async function runMigrations(env = {}) {
  const adapter = await resolveAdapter(env);
  const files = readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith('.sql')).sort();

  let current = '';
  try {
    const row = (await adapter.query('SELECT value FROM app_settings WHERE key = ?', [SETTING_KEYS.migrationVersion]))[0];
    current = row?.value || '';
  } catch {
    /* app_settings 尚未创建（首次迁移前），视为无已应用版本 */
  }

  const applied = [];
  for (const file of files) {
    if (file <= current) continue;
    const sql = readFileSync(join(MIGRATIONS_DIR, file), 'utf8');
    for (const statement of splitStatements(sql)) {
      await adapter.execute(statement);
    }
    await adapter.execute(
      'INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at',
      [SETTING_KEYS.migrationVersion, file, new Date().toISOString()],
    );
    applied.push(file);
  }

  // 不主动 close：文件型 SQLite 连接由 resolver 缓存复用，进程退出时由运行时回收。
  return applied;
}

/** 将迁移文件按 `;` 切分为独立语句，丢弃纯注释/空片段。 */
export function splitStatements(sql) {
  return sql
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s && !s.split('\n').every((line) => line.trim() === '' || line.trim().startsWith('--')));
}
