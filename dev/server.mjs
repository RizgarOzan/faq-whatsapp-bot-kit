// Tiny dev/Node server: node dev/server.mjs  (Node 22+). Serves the Worker routes + widget/ + demo/.
// Reads .dev.vars (same file wrangler uses) and process.env. No LLM_API_KEY -> mock mode.
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, extname, normalize } from 'node:path';
import worker from '../src/worker.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const env = { ...process.env };
const vars = join(root, '.dev.vars');
if (existsSync(vars)) for (const l of readFileSync(vars, 'utf8').split(/\r?\n/)) { const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(l); if (m && !l.trim().startsWith('#')) env[m[1]] ??= m[2].replace(/\s+#.*$/, '').replace(/^["']|["']$/g, ''); }
const port = Number(env.PORT) || 8787;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.txt': 'text/plain' };
const statics = { '/': 'demo/index.html', '/faqbot.js': 'widget/faqbot.js' };
const demoAsset = (p) => (p.startsWith('/assets/') ? 'demo' + p : '');

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    let rel = statics[url.pathname] || demoAsset(url.pathname) || (url.pathname.startsWith('/demo/') ? url.pathname.slice(1) : '');
    if (rel) {
      const file = normalize(join(root, rel));
      if (file.startsWith(join(root, 'demo')) || file.startsWith(join(root, 'widget'))) {
        if (existsSync(file) && statSync(file).isFile()) { res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }); return res.end(readFileSync(file)); }
      }
    }
    const chunks = []; for await (const c of req) chunks.push(c);
    const headers = new Headers(); for (const [k, v] of Object.entries(req.headers)) headers.set(k, Array.isArray(v) ? v.join(',') : v);
    const body = ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks);
    const r = await worker.fetch(new Request(url, { method: req.method, headers, body }), env);
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) { res.writeHead(500); res.end('server error'); }
}).listen(port, () => console.log(`faq bot kit: http://localhost:${port}  (${env.LLM_API_KEY ? 'live LLM' : 'MOCK mode, no LLM key'})`));
