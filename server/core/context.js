/**
 * 请求上下文：解析 DB 适配器、加载 app_settings 快照，并提供配置读写 helper。
 * 每个请求创建一个 ctx；settings 采用"内存快照 + DB 双写"（见 ARCHITECTURE 4.7 节）。
 */
import { resolveAdapter } from '../db/resolver.js';

function nowIso() {
  return new Date().toISOString();
}

/** @param {Record<string, any>} env 平台注入的环境/绑定统一视图 */
export async function createContext(env = {}) {
  const db = await resolveAdapter(env);

  const settings = new Map();
  try {
    const rows = await db.query('SELECT key, value FROM app_settings');
    for (const row of rows) settings.set(row.key, row.value);
  } catch (err) {
    // 迁移尚未执行时表不存在；由调用方（dev-server / node.entry）在启动阶段先跑迁移。
    if (!String(err.message).includes('no such table')) throw err;
  }

  const ctx = {
    env,
    db,
    settings,

    /** 读取全局配置（快照优先）。 */
    getSetting(key, fallback = null) {
      return settings.has(key) ? settings.get(key) : fallback;
    },

    /** 写入全局配置：内存 + DB 双写。 */
    async setSetting(key, value) {
      settings.set(key, String(value));
      await db.execute(
        'INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at',
        [key, String(value), nowIso()],
      );
    },

    /** 统一 JSON 响应（可附加响应头，如 Cache-Control）。 */
    json(data, status = 200, headers = {}) {
      return Response.json(data, { status, headers });
    },

    request: null,
    url: null,
    params: {},
  };

  return ctx;
}
