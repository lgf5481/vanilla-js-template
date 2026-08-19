/**
 * notes 模块业务逻辑：笔记 CRUD + 标签管理/绑定。
 * 所有 SQL 来自 server/db/query/notes.queries.js（参数化）。
 */
import { HttpError } from '../../core/http-error.js';
import { validateNote } from '../../../shared/validate.js';
import { NOTES_QUERIES } from '../../db/query/notes.queries.js';

const nowIso = () => new Date().toISOString();

export async function listNotes(ctx) {
  const notes = await ctx.db.query(NOTES_QUERIES.list, []);
  return { notes };
}

export async function getNote(ctx, id) {
  const row = (await ctx.db.query(NOTES_QUERIES.getById, [id]))[0];
  if (!row) throw new HttpError(404, 'Note not found');
  const tags = (await ctx.db.query(NOTES_QUERIES.noteTags, [id])).map((r) => r.name);
  return { note: { ...row, tags } };
}

export async function createNote(ctx, input = {}) {
  const { ok, errors } = validateNote(input);
  if (!ok) throw new HttpError(400, firstError(errors));
  const created = nowIso();
  const result = await ctx.db.execute(NOTES_QUERIES.insert, [input.title.trim(), input.content ?? '', created, created]);
  const id = Number(result.lastInsertRowid);
  await syncTags(ctx, id, input.tags || []);
  return getNote(ctx, id);
}

export async function updateNote(ctx, id, input = {}) {
  const existing = (await ctx.db.query(NOTES_QUERIES.getById, [id]))[0];
  if (!existing) throw new HttpError(404, 'Note not found');
  const { ok, errors } = validateNote(input);
  if (!ok) throw new HttpError(400, firstError(errors));
  await ctx.db.execute(NOTES_QUERIES.update, [input.title.trim(), input.content ?? '', nowIso(), id]);
  await syncTags(ctx, id, input.tags || []);
  return getNote(ctx, id);
}

export async function deleteNote(ctx, id) {
  const result = await ctx.db.execute(NOTES_QUERIES.remove, [id]);
  if (!result.changes) throw new HttpError(404, 'Note not found');
  await ctx.db.execute(NOTES_QUERIES.clearBindings, [id]);
  return { deleted: true };
}

/* ---------------- 标签 ---------------- */

export async function listTags(ctx) {
  const tags = await ctx.db.query(NOTES_QUERIES.listTags, []);
  return { tags };
}

export async function createTag(ctx, { name } = {}) {
  if (!name || !String(name).trim()) throw new HttpError(400, 'Tag name is required');
  const clean = String(name).trim();
  const existing = (await ctx.db.query(NOTES_QUERIES.getTagByName, [clean]))[0];
  if (existing) return { tag: existing };
  const result = await ctx.db.execute(NOTES_QUERIES.insertTag, [clean]);
  return { tag: { id: Number(result.lastInsertRowid), name: clean } };
}

export async function deleteTag(ctx, id) {
  const result = await ctx.db.execute(NOTES_QUERIES.removeTag, [id]);
  if (!result.changes) throw new HttpError(404, 'Tag not found');
  return { deleted: true };
}

/** 重建某笔记的标签绑定（幂等，按名称查找或创建）。 */
async function syncTags(ctx, noteId, tagNames) {
  await ctx.db.execute(NOTES_QUERIES.clearBindings, [noteId]);
  const names = [...new Set((Array.isArray(tagNames) ? tagNames : []).map((s) => String(s).trim()).filter(Boolean))];
  for (const name of names) {
    let tag = (await ctx.db.query(NOTES_QUERIES.getTagByName, [name]))[0];
    if (!tag) {
      const result = await ctx.db.execute(NOTES_QUERIES.insertTag, [name]);
      tag = { id: Number(result.lastInsertRowid) };
    }
    await ctx.db.execute(NOTES_QUERIES.addBinding, [noteId, tag.id]);
  }
}

function firstError(errors) {
  return errors.title || errors.content || 'Invalid input';
}
