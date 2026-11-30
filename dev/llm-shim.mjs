// Local OpenAI-compatible shim -> company router (free model). For demo screenshots only.
import { createServer } from 'node:http';
import { spawnSync } from 'node:child_process';
createServer(async (req, res) => {
  const ch = []; for await (const c of req) ch.push(c);
  const b = JSON.parse(Buffer.concat(ch).toString());
  const p = spawnSync('/workspace/sirket/.venv-sirket/bin/python', ['-c', `
import sys,json
sys.path.insert(0,'/workspace/sirket')
from cekirdek.yonlendirici import sor
d=json.load(sys.stdin)
r=sor(d['user'],gorev_turu='genel',deger='dusuk',sistem=d['system'],tercih=['gemini_api','groq'],max_tok=400)
print(json.dumps({'metin':r['metin']}))`], { input: JSON.stringify({ system: b.messages[0].content, user: b.messages[1].content }), encoding: 'utf8', cwd: '/workspace/sirket', timeout: 120000 });
  if (p.status !== 0) { res.writeHead(500); return res.end('{}'); }
  const o = JSON.parse(p.stdout.trim().split('\n').pop());
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ choices: [{ message: { content: o.metin } }] }));
}).listen(8799, '127.0.0.1');
