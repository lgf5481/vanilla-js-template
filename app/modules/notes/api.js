/**
 * notes 模块 API 封装（只依赖统一 fetcher，不 import 其它模块）。
 */
import { http } from '../../lib/fetcher.js';

export const notesApi = {
  list: () => http.get('/notes'),
  create: (note) => http.post('/notes', note),
  update: (id, note) => http.put(`/notes/${id}`, note),
  remove: (id) => http.del(`/notes/${id}`),
  listTags: () => http.get('/notes/tags'),
  createTag: (name) => http.post('/notes/tags', { name }),
  removeTag: (id) => http.del(`/notes/tags/${id}`),
};
