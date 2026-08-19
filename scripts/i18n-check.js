/**
 * i18n 一致性校验：zh-CN / zh-TW / en 三语言 key 集合必须完全一致。
 * 覆盖壳层（app/locales）与每个模块目录下的 locales 文件。
 * 用法：node scripts/i18n-check.js（等价于 just i18n:check）。
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const LANGS = ['zh-CN', 'zh-TW', 'en'];

/** 递归收集叶子 key（点路径）。 */
function collectKeys(obj, prefix = '', out = new Set()) {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      collectKeys(value, path, out);
    } else {
      out.add(path);
    }
  }
  return out;
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

/** 枚举所有语言组：壳层 + 每个模块。 */
function listGroups() {
  const groups = [];

  const shell = { name: 'shell', files: {} };
  for (const lang of LANGS) {
    const p = join('app', 'locales', `${lang}.json`);
    if (existsSync(p)) shell.files[lang] = p;
  }
  groups.push(shell);

  const modulesDir = join('app', 'modules');
  if (existsSync(modulesDir)) {
    for (const mod of readdirSync(modulesDir)) {
      const localesDir = join(modulesDir, mod, 'locales');
      if (!existsSync(localesDir)) continue;
      const group = { name: mod, files: {} };
      for (const lang of LANGS) {
        const p = join(localesDir, `${lang}.json`);
        if (existsSync(p)) group.files[lang] = p;
      }
      groups.push(group);
    }
  }
  return groups;
}

let failed = false;

for (const group of listGroups()) {
  const missing = LANGS.filter((lang) => !group.files[lang]);
  if (missing.length) {
    console.error(`[i18n] ${group.name}: 缺少语言文件 → ${missing.join(', ')}`);
    failed = true;
    continue;
  }

  const keysByLang = {};
  for (const lang of LANGS) keysByLang[lang] = collectKeys(readJson(group.files[lang]));

  const base = keysByLang['zh-CN'];
  for (const lang of LANGS) {
    const diff = [];
    for (const k of base) if (!keysByLang[lang].has(k)) diff.push(`- ${k}`);
    for (const k of keysByLang[lang]) if (!base.has(k)) diff.push(`+ ${k}`);
    if (diff.length) {
      console.error(`[i18n] ${group.name}/${lang}: key 不一致\n${diff.join('\n')}`);
      failed = true;
    }
  }
}

if (failed) {
  console.error('[i18n] 失败：存在语言包 key 不一致。');
  process.exit(1);
}
console.log('[i18n] 通过：三语言 key 集合一致。');
