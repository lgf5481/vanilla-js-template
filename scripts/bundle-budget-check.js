/**
 * 体积预算校验：首屏 JS / 单模块 chunk / 关键 CSS（gzip，字节）。
 * 预算值来自 shared/constants.js 的 BUDGET。用法：node scripts/bundle-budget-check.js。
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, resolve } from 'node:path';
import { BUDGET } from '../shared/constants.js';

const ROOT = process.cwd();

function gzipSize(file) {
  if (!existsSync(file)) return 0;
  return gzipSync(readFileSync(file)).length;
}

function sum(files) {
  return files.reduce((acc, f) => acc + gzipSize(join(ROOT, f)), 0);
}

function collectJs(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) collectJs(full, out);
    else if (name.endsWith('.js')) out.push(full);
  }
  return out;
}

// 首屏 JS：壳层核心 + 布局 + 壳层用到的 UI 基础组件 + 模块注册表/清单。
const SHELL_FILES = [
  'app/core/router.js',
  'app/core/store.js',
  'app/core/i18n.js',
  'app/core/theme.js',
  'app/core/auth.js',
  'app/core/bootstrap.js',
  'app/lib/fetcher.js',
  'app/lib/event-bus.js',
  'app/lib/format.js',
  'app/lib/validate.js',
  'app/components/layout/app-shell.js',
  'app/components/layout/app-header.js',
  'app/components/layout/app-sidebar.js',
  'app/components/layout/app-main.js',
  'app/components/layout/auth-view.js',
  'app/components/ui/ui-icon.js',
  'app/components/ui/ui-button.js',
  'app/components/ui/ui-input.js',
  'app/components/ui/ui-confirm.js',
  'app/components/ui/ui-dialog.js',
  'app/components/ui/ui-theme-switch.js',
  'app/components/ui/ui-toast.js',
  'app/modules/registry.js',
  'app/modules/dashboard/module.config.js',
  'app/modules/notes/module.config.js',
  'app/modules/settings/module.config.js',
  'shared/constants.js',
  'shared/validate.js',
];

const CRITICAL_CSS_FILES = [
  'app/styles/reset.css',
  'app/styles/tokens.css',
  'app/styles/utilities.css',
  'app/styles/animations.css',
];

function fmt(n) {
  return `${(n / 1024).toFixed(2)} KB`;
}

let failed = false;

const firstScreen = sum(SHELL_FILES);
if (firstScreen > BUDGET.firstScreenJs) {
  console.error(`[budget] 首屏 JS 超预算：${fmt(firstScreen)} > ${fmt(BUDGET.firstScreenJs)}`);
  failed = true;
} else {
  console.log(`[budget] 首屏 JS：${fmt(firstScreen)} / ${fmt(BUDGET.firstScreenJs)}`);
}

const criticalCss = sum(CRITICAL_CSS_FILES);
if (criticalCss > BUDGET.criticalCss) {
  console.error(`[budget] 关键 CSS 超预算：${fmt(criticalCss)} > ${fmt(BUDGET.criticalCss)}`);
  failed = true;
} else {
  console.log(`[budget] 关键 CSS：${fmt(criticalCss)} / ${fmt(BUDGET.criticalCss)}`);
}

// 每个模块的 JS chunk（含子模块）。
const modulesDir = join(ROOT, 'app', 'modules');
if (existsSync(modulesDir)) {
  for (const mod of readdirSync(modulesDir)) {
    const modDir = join(modulesDir, mod);
    if (!statSync(modDir).isDirectory()) continue;
    const files = collectJs(modDir).map((f) => resolve(ROOT, f));
    const size = files.reduce((acc, f) => acc + gzipSize(f), 0);
    if (size > BUDGET.moduleChunk) {
      console.error(`[budget] 模块 ${mod} chunk 超预算：${fmt(size)} > ${fmt(BUDGET.moduleChunk)}`);
      failed = true;
    } else {
      console.log(`[budget] 模块 ${mod} chunk：${fmt(size)} / ${fmt(BUDGET.moduleChunk)}`);
    }
  }
}

if (failed) {
  console.error('[budget] 失败：存在超预算项。');
  process.exit(1);
}
console.log('[budget] 通过。');
