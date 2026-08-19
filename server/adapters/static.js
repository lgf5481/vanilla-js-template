/**
 * Node 静态文件服务 helper（dev-server 与 node.entry 复用）。
 * Zero-Build：直接服务原生 ESM；SPA 路由（无扩展名路径）回退 index.html。
 */
import { readFile } from 'node:fs/promises';
import { join, extname, resolve } from 'node:path';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

/**
 * @param {string} rootDir 静态根目录
 * @param {string} pathname 请求路径（已 decode）
 * @returns {Promise<{status:number, body:Buffer, type:string}|null>}
 */
export async function serveStatic(rootDir, pathname) {
  const root = resolve(rootDir);
  const cleanPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  let filePath = join(root, cleanPath);
  if (!filePath.startsWith(root)) return null;

  try {
    const data = await readFile(filePath);
    return {
      status: 200,
      body: data,
      type: MIME[extname(filePath).toLowerCase()] || 'application/octet-stream',
    };
  } catch {
    // SPA 路由（无扩展名，如 /notes）回退 index.html；缺失的静态资源返回 null
    if (!extname(cleanPath)) {
      try {
        const data = await readFile(join(root, 'index.html'));
        return { status: 200, body: data, type: MIME['.html'] };
      } catch {
        return null;
      }
    }
    return null;
  }
}
