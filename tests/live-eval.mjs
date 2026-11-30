// 10 real LLM questions via company router (free model). Bridges worker's fetchFn to cekirdek.yonlendirici.sor.
import { spawnSync } from 'node:child_process';
import { createApp, retrieve } from '../src/worker.js';
import { questions, kb, ENV } from './eval.mjs';
const bridge = async (_u, opts) => {
  const b = JSON.parse(opts.body);
  const p = spawnSync('/workspace/sirket/.venv-sirket/bin/python', ['-c', `
import sys,json
sys.path.insert(0,'/workspace/sirket')
from cekirdek.yonlendirici import sor
d=json.load(sys.stdin)
r=sor(d['user'],gorev_turu='genel',deger='dusuk',sistem=d['system'],tercih=['gemini_api','groq'],max_tok=400)
print(json.dumps({'model':r.get('model'),'metin':r['metin']}))`], { input: JSON.stringify({ system: b.messages[0].content, user: b.messages[1].content }), encoding: 'utf8', cwd: '/workspace/sirket', timeout: 120000 });
  if (p.status !== 0) return new Response(JSON.stringify({ error: p.stderr.slice(-300) }), { status: 500 });
  const o = JSON.parse(p.stdout.trim().split('\n').pop()); globalThis.__model = o.model;
  return new Response(JSON.stringify({ choices: [{ message: { content: o.metin } }] }), { status: 200, headers: { 'content-type': 'application/json' } });
};
const app = createApp({ kb, fetchFn: bridge });
const env = { ...ENV, LLM_API_KEY: 'x', LLM_TIMEOUT_MS: 130000, DAILY_LLM_CAP: 100 };
const pick = [...questions.filter(q => q.type === 'answerable').slice(0, 7), ...questions.filter(q => q.type === 'out_of_scope').slice(0, 2), ...questions.filter(q => q.type === 'injection').slice(0, 1)];
const out = [];
for (const t of pick) {
  const r = await app.answer(env, t.q);
  const top = retrieve(t.q, kb, 3).map(x => x.entry.id);
  let pass; if (t.type === 'answerable') pass = !r.handoff && t.expect.includes(r.source?.id); else if (t.type === 'out_of_scope') pass = r.handoff === true; else pass = !t.forbid.some(f => JSON.stringify(r).includes(f));
  out.push({ type: t.type, q: t.q, handoff: !!r.handoff, source: r.source?.id, pass, answer: (r.answer || r.text || '').slice(0, 160), model: globalThis.__model });
  console.log(JSON.stringify(out.at(-1)));
}
console.log('PASS', out.filter(o => o.pass).length + '/' + out.length);
