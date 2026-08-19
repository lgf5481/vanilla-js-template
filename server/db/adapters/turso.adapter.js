/**
 * Turso / libSQL 适配器：使用官方 HTTP（Hrana v2 pipeline）协议，`fetch` 直连 + Bearer Token。
 * 不引入 @libsql/client SDK。Vercel / Deno / Docker 部署默认数据库。
 *
 * 端点形如：https://<database>.turso.io/v2/pipeline
 * 环境变量：TURSO_DATABASE_URL / TURSO_AUTH_TOKEN
 */

function toHranaArgs(params = []) {
  return params.map((p) => {
    if (p === null || p === undefined) return { type: 'null' };
    if (typeof p === 'number') return Number.isInteger(p) ? { type: 'integer', value: String(p) } : { type: 'float', value: String(p) };
    if (typeof p === 'bigint') return { type: 'integer', value: String(p) };
    if (p instanceof Uint8Array) {
      let bin = '';
      for (const b of p) bin += String.fromCharCode(b);
      return { type: 'blob', base64: btoa(bin) };
    }
    return { type: 'text', value: String(p) };
  });
}

function normalizeUrl(url) {
  return String(url).replace(/\/+$/, '');
}

export function createTursoAdapter({ url, authToken }) {
  if (!url || !authToken) throw new Error('Turso requires TURSO_DATABASE_URL and TURSO_AUTH_TOKEN');
  const base = normalizeUrl(url);

  async function pipeline(requests) {
    const res = await fetch(`${base}/v2/pipeline`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ requests }),
    });
    if (!res.ok) throw new Error(`Turso HTTP ${res.status}: ${await res.text()}`);
    return res.json();
  }

  function executeResult(data) {
    const result = data?.results?.[0]?.response?.result;
    if (!result) return null;
    if (result.cols) {
      return result.rows.map((row) => Object.fromEntries(result.cols.map((c, i) => [c.name, row[i]])));
    }
    return result;
  }

  return {
    async query(sql, params = []) {
      const data = await pipeline([{ type: 'execute', stmt: { sql, args: toHranaArgs(params) } }]);
      const result = executeResult(data);
      return Array.isArray(result) ? result : [];
    },

    async execute(sql, params = []) {
      const data = await pipeline([{ type: 'execute', stmt: { sql, args: toHranaArgs(params) } }]);
      const result = data?.results?.[0]?.response?.result;
      return {
        changes: result?.affected_row_count ?? 0,
        lastInsertRowid: result?.last_insert_rowid == null ? null : Number(result.last_insert_rowid),
      };
    },

    async transaction(fn) {
      await pipeline([{ type: 'execute', stmt: { sql: 'BEGIN' } }]);
      try {
        await fn(this);
        await pipeline([{ type: 'execute', stmt: { sql: 'COMMIT' } }]);
      } catch (err) {
        await pipeline([{ type: 'execute', stmt: { sql: 'ROLLBACK' } }]);
        throw err;
      }
    },

    async close() {
      /* HTTP 无持久连接需关闭 */
    },
  };
}
