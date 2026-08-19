/**
 * settings 模块私有 store（不与其他模块共享）。
 */
import { createStore } from '../../core/store.js';

export const settingsStore = createStore({
  display: null,
  profile: null,
  security: null,
  loading: false,
});
