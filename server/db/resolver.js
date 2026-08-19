/**
 * 数据库自动选型（ARCHITECTURE 4.4 节）：
 *   1. 显式 DB_DRIVER=sqlite|d1|turso 优先
 *   2. 探测 Cloudflare 运行时（存在 env.DB）→ d1
 *   3. development 环境 → sqlite（./data/dev.sqlite）
 *   4. 其余生产部署（Vercel/Deno/Docker）→ turso
 */
import { createSqliteAdapter } from './adapters/sqlite.adapter.js';
import { createD1Adapter } from './adapters/d1.adapter.js';
import { createTursoAdapter } from './adapters/turso.adapter.js';

// 文件型 SQLite 连接在进程内复用，避免每个请求都新建连接导致句柄泄漏。
// 注意：`:memory:` 不缓存（每次独立实例，供测试隔离）。
let sqliteCache = null;

export async function resolveAdapter(env = {}) {
  const explicit = env.DB_DRIVER;
  const driver = explicit || detectDriver(env);

  switch (driver) {
    case 'sqlite': {
      const path = env.SQLITE_PATH || './data/dev.sqlite';
      if (path !== ':memory:') {
        if (!sqliteCache || sqliteCache.path !== path) {
          sqliteCache = { path, adapter: createSqliteAdapter(path) };
        }
        return sqliteCache.adapter;
      }
      return createSqliteAdapter(':memory:');
    }
    case 'd1':
      return createD1Adapter(env.DB);
    case 'turso':
      return createTursoAdapter({
        url: env.TURSO_DATABASE_URL,
        authToken: env.TURSO_AUTH_TOKEN,
      });
    default:
      throw new Error(`Unknown DB_DRIVER: ${driver}`);
  }
}

function detectDriver(env = {}) {
  if (env.DB) return 'd1';
  if (env.NODE_ENV === 'development') return 'sqlite';
  return 'turso';
}
