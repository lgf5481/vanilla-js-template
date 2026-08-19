/**
 * 模块注册表 —— 唯一需要"手动登记新模块"的文件。
 * 每新增一个模块在此补一行 import；壳层代码（sidebar/header/router）据此自动派生。
 */
import { dashboard } from './dashboard/module.config.js';
import { notes } from './notes/module.config.js';
import { settings } from './settings/module.config.js';

/** 侧边栏一级菜单 = 模块清单（已按 order 排序） */
export const modules = [dashboard, notes, settings].sort((a, b) => a.order - b.order);

/** 按 id 查找模块 */
export function findModule(id) {
  return modules.find((m) => m.id === id);
}

/**
 * 依据路径解析模块与子模块。
 * @param {string} path 如 '/settings/display'
 * @returns {{module:object|null, submodule:object|null}}
 */
export function resolve(path) {
  for (const m of modules) {
    if (path === `/${m.id}`) return { module: m, submodule: null };
    if (path.startsWith(`/${m.id}/`)) {
      const sub = (m.submodules || []).find((s) => path === `/${m.id}/${s.id}`);
      return { module: m, submodule: sub || null };
    }
  }
  return { module: null, submodule: null };
}

/** 汇总所有模块的 i18n 命名空间 */
export function allNamespaces() {
  return modules.map((m) => m.i18nNamespace);
}
