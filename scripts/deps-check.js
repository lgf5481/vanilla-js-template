/**
 * 零第三方依赖校验：package.json 的 dependencies / devDependencies 必须为空对象。
 * 用法：node scripts/deps-check.js（等价于 just deps:check）。
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

const dependencies = pkg.dependencies || {};
const devDependencies = pkg.devDependencies || {};

if (Object.keys(dependencies).length || Object.keys(devDependencies).length) {
  console.error('[deps] 违反零第三方依赖约定：dependencies/devDependencies 必须为空对象。');
  console.error('[deps] dependencies =', dependencies);
  console.error('[deps] devDependencies =', devDependencies);
  process.exit(1);
}

console.log('[deps] 通过：零第三方运行时依赖。');
