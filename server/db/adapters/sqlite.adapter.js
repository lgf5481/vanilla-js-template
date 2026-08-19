/**
 * SQLite 适配器：基于 Node ≥ 22 内置 `node:sqlite`（本地开发默认 / Docker 可显式切换）。
 * 文件型数据库，路径默认 ./data/dev.sqlite；`:memory:` 供测试使用。
 */
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export function createSqliteAdapter(path = './data/dev.sqlite') {
  if (path !== ':memory:') {
    mkdirSync(dirname(resolve(path)), { recursive: true });
  }
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON;');

  return {
    /** 与 DBAdapter 契约一致：返回 Promise<Object[]>。 */
    async query(sql, params = []) {
      return db.prepare(sql).all(...params);
    },

    async execute(sql, params = []) {
      const result = db.prepare(sql).run(...params);
      return {
        changes: Number(result.changes),
        lastInsertRowid: result.lastInsertRowid == null ? null : Number(result.lastInsertRowid),
      };
    },

    async transaction(fn) {
      db.exec('BEGIN');
      try {
        await fn(this);
        db.exec('COMMIT');
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }
    },

    async close() {
      db.close();
    },
  };
}
