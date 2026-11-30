// node scripts/shoot.mjs [prefix]  -- needs dev server on :8787 and playwright-core from firstcrack
import { createRequire } from 'node:module';
const require = createRequire('/workspace/sirket/gelir/urun-v2/firstcrack/package.json');
const { chromium } = require('playwright-core');
import { readFileSync } from 'node:fs';
const pre = process.argv[2] || 'r1';
const url = 'http://localhost:8787/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const shoot = async (vw, vh, tag, steps) => {
  const p = await (await b.newContext({ viewport: { width: vw, height: vh }, reducedMotion: 'reduce' })).newPage();
  await p.goto(url); await p.waitForTimeout(600);
  await steps(p, (n) => p.screenshot({ path: `shots/${pre}-${tag}-${n}.png` }));
  return p;
};
const ask = async (p, q) => { await p.locator('faq-bot textarea').fill(q); await p.keyboard.press('Enter'); await p.waitForTimeout(1200); };
await shoot(1440, 900, 'desk', async (p, s) => {
  await s('1-closed');
  await p.locator('faq-bot .go').click(); await p.waitForTimeout(500); await s('2-open');
  await ask(p, 'How do I skip a delivery?'); await s('3-answered');
  await ask(p, 'Do you sell matcha?'); await s('4-handoff');
  await ask(p, 'Kargo kaç günde gelir?'); await s('5-turkish');
});
await shoot(390, 844, 'mob', async (p, s) => {
  await s('1-closed'); await p.locator('faq-bot .go').click(); await p.waitForTimeout(500); await s('2-open');
  await ask(p, 'What is the minimum for wholesale?'); await s('3-answered');
  await ask(p, 'Can I pay with Bitcoin?'); await s('4-handoff');
});
await shoot(768, 1024, 'tab', async (p, s) => { await p.locator('faq-bot .go').click(); await p.waitForTimeout(500); await ask(p, 'Are you open on Sunday?'); await s('1-answered'); });
// axe
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.goto(url); await p.waitForTimeout(500);
await p.locator('faq-bot .go').click(); await p.waitForTimeout(300); await ask(p, 'How do I skip a delivery?');
await p.addScriptTag({ content: readFileSync('/workspace/sirket-araclar/ekran/axe.min.js', 'utf8') });
const r = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }));
console.log('AXE violations:', r.violations.length); for (const v of r.violations) console.log(v.id, v.impact, v.nodes.length, v.nodes[0].target.join(' '), v.nodes[0].failureSummary?.slice(0,200));
await b.close();
