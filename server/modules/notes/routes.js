/**
 * notes 模块路由：参数校验 + 调用 service（不写 SQL）。
 */
import { listNotes, getNote, createNote, updateNote, deleteNote, listTags, createTag, deleteTag } from './service.js';

export function registerNotesRoutes(router) {
  router.add('GET', '/api/notes', (ctx) => listNotes(ctx).then((d) => ctx.json(d)));

  router.add('POST', '/api/notes', async (ctx) => {
    const body = await readJson(ctx.request);
    return ctx.json(await createNote(ctx, body), 201);
  });

  router.add('GET', '/api/notes/tags', (ctx) => listTags(ctx).then((d) => ctx.json(d)));
  router.add('POST', '/api/notes/tags', async (ctx) => {
    const body = await readJson(ctx.request);
    return ctx.json(await createTag(ctx, body), 201);
  });
  router.add('DELETE', '/api/notes/tags/:id', (ctx) =>
    deleteTag(ctx, Number(ctx.params.id)).then((d) => ctx.json(d)),
  );

  router.add('GET', '/api/notes/:id', (ctx) => getNote(ctx, Number(ctx.params.id)).then((d) => ctx.json(d)));

  router.add('PUT', '/api/notes/:id', async (ctx) => {
    const body = await readJson(ctx.request);
    return ctx.json(await updateNote(ctx, Number(ctx.params.id), body));
  });

  router.add('DELETE', '/api/notes/:id', (ctx) => deleteNote(ctx, Number(ctx.params.id)).then((d) => ctx.json(d)));
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}
