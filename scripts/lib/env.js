/**
 * 极简 .env 加载器（零依赖，替代 dotenv）。
 * 规则：进程环境变量优先，其次 .env、.env.local；支持 # 注释与引号包裹。
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function parseEnvContent(content) {
  const env = {};
  for (const line of String(content).split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key) env[key] = value;
  }
  return env;
}

export function loadEnvFile(filePath) {
  try {
    return parseEnvContent(readFileSync(filePath, 'utf8'));
  } catch {
    return {};
  }
}

/**
 * 合并进程环境变量与项目根目录下的 .env / .env.local。
 * @param {string} [root]
 */
export function loadEnv(root = process.cwd()) {
  const merged = { ...process.env };
  for (const file of ['.env', '.env.local']) {
    const fileEnv = loadEnvFile(resolve(root, file));
    for (const [key, value] of Object.entries(fileEnv)) {
      if (!(key in merged)) merged[key] = value; // 已有进程环境变量优先
    }
  }
  return merged;
}
