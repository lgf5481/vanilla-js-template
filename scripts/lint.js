/**
 * 手写 lint：禁用模式扫描 + `node --check` 语法检查（不引入 ESLint）。
 * 用法：node scripts/lint.js（等价于 just lint）。
 */
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOTS = ['app', 'server', 'shared', 'scripts'];

/** [正则, 说明]：命中即视为违规。 */
const RULES = [
  [/window\.\s*(alert|confirm|prompt)\s*\(/, '禁止使用 window.alert/confirm/prompt'],
  [/(^|[^\w.])\b(alert|confirm|prompt)\s*\(/, '禁止使用浏览器原生弹窗（alert/confirm/prompt）'],
  [/\bdocument\.write\s*\(/, '禁止使用 document.write'],
  [/\beval\s*\(/, '禁止使用 eval'],
  [/<\s*dialog\b/, '禁止使用原生 dialog 默认样式'],
  [/<\s*select\b/, '禁止使用原生 select 默认样式'],
  [/createElement\(\s*['"]dialog['"]\s*\)/, '禁止创建原生 dialog'],
];

function collectJsFiles(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const stat = statSync(full);
    if (stat.isDirectory()) collectJsFiles(full, out);
    else if (name.endsWith('.js')) out.push(full);
  }
  return out;
}

const files = ROOTS.flatMap((root) => (existsSync(root) ? collectJsFiles(root) : []));

let errors = 0;

for (const file of files) {
  const src = readFileSync(file, 'utf8');

  for (const [regex, description] of RULES) {
    if (regex.test(src)) {
      console.error(`[lint] ${file}: ${description}`);
      errors++;
    }
  }

  const check = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (check.status !== 0) {
    console.error(`[lint] ${file}: 语法错误\n${check.stderr || check.stdout}`);
    errors++;
  }
}

if (errors) {
  console.error(`[lint] 失败：共 ${errors} 处问题。`);
  process.exit(1);
}
console.log(`[lint] 通过（${files.length} 个文件）。`);
