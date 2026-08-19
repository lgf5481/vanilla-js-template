/**
 * Cloudflare D1 适配器：使用原生 binding `env.DB.prepare(sql).bind(...)`。
 * Cloudflare 部署默认数据库（见 ARCHITECTURE 4.4 节自动选型）。
 */
export function createD1Adapter(binding) {
  if (!binding) throw new Error('D1 binding (env.DB) is not available');

  return {
    async query(sql, params = []) {
      const statement = binding.prepare(sql).bind(...params);
      const res = await statement.all();
      return res.results ?? [];
    },

    async execute(sql, params = []) {
      const statement = binding.prepare(sql).bind(...params);
      const res = await statement.run();
      return {
        changes: res.meta?.changes ?? 0,
        lastInsertRowid: res.meta?.last_row_id == null ? null : Number(res.meta.last_row_id),
      };
    },

    async transaction(fn) {
      // D1 的批量 API 可保证原子性；简化实现：顺序执行并交由上层捕获错误。
      await fn(this);
    },

    async close() {
      /* D1 无持久连接需关闭 */
    },
  };
}
