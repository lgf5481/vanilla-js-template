/**
 * notes 模块私有 store（不与其他模块共享）。
 */
import { createStore } from '../../core/store.js';

export const notesStore = createStore({
  notes: [],
  tags: [],
  loading: false,
  error: null,
  query: '',
  activeTag: '',
});
