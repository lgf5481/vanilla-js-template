/**
 * Node 平台 HTTP 粘合层：静态文件（Zero-Build）+ `/api/*` 转发给同构 handleRequest。
 * 被 scripts/dev-server.js 与 server/adapters/node.entry.js 复用。
 */
import http from 'node:http';
import { handleRequest } from '../app.js';
import { serveStatic } from './static.js';

/** 把 Node IncomingMessage 转换为标准 Web Request。 */
function toWebRequest(req, url, body) {
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(', ') : String(value));
  }
  return new Request(url, { method: req.method || 'GET', headers, body });
}

async function readBody(req) {
  if (req.method === 'GET' || req.method === 'HEAD') return undefined;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks);
}

async function sendResponse(res, response) {
  const headers = {};
  for (const [key, value] of response.headers) headers[key] = value;
  res.writeHead(response.status, headers);
  res.end(Buffer.from(await response.arrayBuffer()));
}

/**
 * 构造 Node 请求处理器。
 * @param {{root:string, env:Record<string, any>}} options
 */
export function createNodeHandler({ root, env }) {
  return async (req, res) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      if (url.pathname.startsWith('/api/')) {
        const body = await readBody(req);
        const response = await handleRequest(toWebRequest(req, url, body), env);
        return sendResponse(res, response);
      }
      const file = await serveStatic(root, decodeURIComponent(url.pathname));
      if (!file) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('Not found');
      }
      res.writeHead(file.status, { 'Content-Type': file.type });
      return res.end(file.body);
    } catch (err) {
      console.error('[node-http]', err);
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Internal server error' }));
    }
  };
}

/**
 * 启动 HTTP 服务器，返回 Promise<http.Server>。
 * @param {{root:string, env:Record<string, any>, port?:number, host?:string}} options
 */
export function startServer({ root, env, port = 3000, host = '0.0.0.0' }) {
  const handler = createNodeHandler({ root, env });
  const server = http.createServer(handler);
  return new Promise((resolve) => {
    server.listen(port, host, () => resolve(server));
  });
}
