/**
 * dashboard 模块业务逻辑：聚合概览统计（笔记数 / 存储占用 / 标签数 / 最近笔记）。
 */
import { NOTES_QUERIES } from '../../db/query/notes.queries.js';

export async function dashboardStats(ctx) {
  const [notesCount, storageBytes, tagCount, recentNotes] = await Promise.all([
    ctx.db.query(NOTES_QUERIES.count, []).then((r) => Number(r[0]?.c ?? 0)),
    ctx.db.query(NOTES_QUERIES.storage, []).then((r) => Number(r[0]?.s ?? 0)),
    ctx.db.query(`SELECT COUNT(*) AS c FROM notes_tags`, []).then((r) => Number(r[0]?.c ?? 0)),
    ctx.db.query(NOTES_QUERIES.listRecent, []),
  ]);

  return { notesCount, storageBytes, tagCount, recentNotes };
}
