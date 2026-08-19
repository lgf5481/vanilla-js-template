/**
 * 生产构建（Zero-Build）：复制运行时文件到 dist/，并对入口 CSS/JS 做内容指纹化。
 * 无打包器、无压缩器依赖；构建产物直接可被 Node 适配器服务。
 * 用法：node scripts/build.js（等价于 just build）。
 */
import {
  mkdirSync,
  copyFileSync,
  readdirSync,
  statSync,
  existsSync,
  readFileSync,
  writeFileSync,
  rmSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';

const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');
const DIRS = ['app', 'server', 'shared', 'public'];

function copyDir(src, dest) {
  mkdirSync(dest, { recursive: true });
  for (const name of readdirSync(src)) {
    const s = join(src, name);
    const d = join(dest, name);
    const stat = statSync(s);
    if (stat.isDirectory()) copyDir(s, d);
    else if (!name.endsWith('.test.js')) copyFileSync(s, d); // 生产产物不含测试文件
  }
}

function fingerprint(url) {
  const file = resolve(ROOT, url.split('?')[0].replace(/^\//, ''));
  if (!existsSync(file)) return url;
  const hash = createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 8);
  return `${url}?v=${hash}`;
}

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

for (const dir of DIRS) {
  if (existsSync(join(ROOT, dir))) copyDir(join(ROOT, dir), join(DIST, dir));
}

// index.html：入口脚本与样式链接附加内容哈希查询参数（指纹化）。
const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
let out = html;
for (const m of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)) {
  const url = m[1];
  if (/\.(js|css)$/.test(url)) out = out.replace(`"${url}"`, `"${fingerprint(url)}"`);
}
writeFileSync(join(DIST, 'index.html'), out);

writeFileSync(
  join(DIST, 'build-manifest.json'),
  JSON.stringify({ builtAt: new Date().toISOString(), files: DIRS }, null, 2),
);

console.log('[build] 产物已输出到 dist/。');
