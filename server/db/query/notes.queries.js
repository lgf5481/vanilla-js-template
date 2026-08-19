/**
 * notes 模块 SQL 集中管理（一律参数化，禁止字符串拼接）。
 * 被 server/modules/notes/service.js 与 dashboard service 复用。
 */
export const NOTES_QUERIES = {
  list: `
    SELECT n.id, n.title, n.content, n.created_at, n.updated_at,
      (SELECT GROUP_CONCAT(t.name, ',') FROM notes_tags_bindings b
         JOIN notes_tags t ON t.id = b.tag_id WHERE b.note_id = n.id) AS tags
    FROM notes_data n
    ORDER BY n.updated_at DESC
  `,
  listRecent: `
    SELECT n.id, n.title, n.created_at, n.updated_at
    FROM notes_data n
    ORDER BY n.updated_at DESC
    LIMIT 5
  `,
  getById: `
    SELECT n.id, n.title, n.content, n.created_at, n.updated_at
    FROM notes_data n WHERE n.id = ?
  `,
  insert: `
    INSERT INTO notes_data (title, content, created_at, updated_at)
    VALUES (?, ?, ?, ?)
  `,
  update: `
    UPDATE notes_data SET title = ?, content = ?, updated_at = ? WHERE id = ?
  `,
  remove: `DELETE FROM notes_data WHERE id = ?`,
  count: `SELECT COUNT(*) AS c FROM notes_data`,
  storage: `SELECT COALESCE(SUM(LENGTH(title) + LENGTH(content)), 0) AS s FROM notes_data`,

  listTags: `
    SELECT t.id, t.name,
      (SELECT COUNT(*) FROM notes_tags_bindings b WHERE b.tag_id = t.id) AS count
    FROM notes_tags t ORDER BY t.name ASC
  `,
  getTagByName: `SELECT id, name FROM notes_tags WHERE name = ?`,
  insertTag: `INSERT INTO notes_tags (name) VALUES (?)`,
  removeTag: `DELETE FROM notes_tags WHERE id = ?`,
  getTagNoteIds: `SELECT note_id FROM notes_tags_bindings WHERE tag_id = ?`,

  noteTags: `SELECT t.name FROM notes_tags_bindings b JOIN notes_tags t ON t.id = b.tag_id WHERE b.note_id = ?`,
  clearBindings: `DELETE FROM notes_tags_bindings WHERE note_id = ?`,
  addBinding: `INSERT OR IGNORE INTO notes_tags_bindings (note_id, tag_id) VALUES (?, ?)`,
};
