/**
 * 三段式主题管理（system / light / dark）。
 * 仅负责写 `<html data-theme>`，持久化由 settings 模块经后端完成。
 */

const state = { mode: 'system' };
let mediaQuery = null;

export function getMode() {
  return state.mode;
}

/** 应用主题模式（不负责持久化） */
export function setMode(mode) {
  if (!['system', 'light', 'dark'].includes(mode)) return;
  state.mode = mode;
  apply();
}

/** 依据当前 mode 计算并写入 data-theme */
export function apply() {
  const dark =
    state.mode === 'dark' ||
    (state.mode === 'system' &&
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}

/** 初始化：监听系统主题变化 */
export function init() {
  if (typeof matchMedia === 'function') {
    mediaQuery = matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', () => {
      if (state.mode === 'system') apply();
    });
  }
  apply();
}
