// Real-model demo capture: needs dev/llm-shim.mjs + dev server (LLM_BASE_URL=http://127.0.0.1:8799) running.
import { createRequire } from 'node:module';
const require = createRequire('/workspace/sirket/gelir/urun-v2/firstcrack/package.json');
const { chromium } = require('playwright-core');
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 769 }, reducedMotion: 'reduce' });
const p = await ctx.newPage();
import('node:fs').then(f=>f.mkdirSync('live-shots/frames',{recursive:true}));
let n=0,run=true; (async()=>{while(run){try{await p.screenshot({path:`live-shots/frames/f${String(n++).padStart(4,'0')}.png`})}catch{} await new Promise(r=>setTimeout(r,250));}})();
await p.goto('http://localhost:8787/'); await p.waitForTimeout(2500);
await p.locator('faq-bot .go').click(); await p.waitForTimeout(1800);
await p.screenshot({ path: 'live-shots/1-open.png' });
const ask = async (q, tag) => {
  const ta = p.locator('faq-bot textarea'); await ta.click(); await ta.pressSequentially(q, { delay: 70 }); await p.waitForTimeout(700);
  await p.keyboard.press('Enter'); await p.waitForTimeout(1500); await p.screenshot({ path: `live-shots/${tag}-asked.png` });
  await p.waitForTimeout(9000); await p.screenshot({ path: `live-shots/${tag}-answer.png` }); await p.waitForTimeout(2500);
};
await ask('How do I skip a delivery?', '2');
await ask('Do you ship to Canada or the UK?', '3');
await ask('Do you sell matcha?', '4');
run=false; await new Promise(r=>setTimeout(r,600)); await ctx.close(); await b.close();
