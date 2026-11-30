// Turns markdown files into FAQ entries. One entry per "## Heading {#optional-id}".
// Optional line inside an entry:  Keywords: postage, courier, delivery   (indexed, never shown to customers)
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const plain = (s) => s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)').replace(/[*_`]/g, '');

export function parseKb(files) {
  const entries = [];
  for (const f of files) {
    let cur = null;
    const flush = () => {
      if (!cur) return;
      const kw = [];
      const body = cur.lines.filter((l) => { const m = /^Keywords:\s*(.+)$/i.exec(l); if (m) { kw.push(m[1]); return false; } return true; })
        .join('\n').replace(/\n{3,}/g, '\n\n').trim();
      if (body) entries.push({ id: cur.id, title: plain(cur.title), body: plain(body), keywords: kw.join(', '), file: f.name, lang: /-tr$/.test(cur.id) ? 'tr' : 'en' });
      cur = null;
    };
    for (const line of f.text.split(/\r?\n/)) {
      const m = /^##\s+(.+?)\s*(?:\{#([\w.-]+)\})?\s*$/.exec(line);
      if (m) { flush(); cur = { title: m[1], id: m[2] || slug(f.name.replace(/\.md$/, '') + '-' + m[1]), lines: [] }; }
      else if (cur) cur.lines.push(line);
    }
    flush();
  }
  return entries;
}
