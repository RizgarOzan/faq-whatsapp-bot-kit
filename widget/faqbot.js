/*! faqbot widget. One <script>, no framework. MIT.
 *  <script src="faqbot.js" defer data-endpoint="https://your-worker.example" data-brand="Cinder Hill"></script>
 *  Optional: data-lang="en|tr" data-theme="dark|light" data-greeting="..." data-suggest="Question one|Question two" data-launcher="Ask us"
 *  Restyle with CSS variables on :root or on the <faq-bot> element: --fb-ground --fb-ink --fb-accent --fb-on-accent --fb-font --fb-mono --fb-radius --fb-width --fb-z */
(() => {
  const S = document.currentScript || document.querySelector('script[data-endpoint]');
  if (!S || !S.dataset.endpoint || customElements.get('faq-bot')) return;
  const D = S.dataset, base = D.endpoint.replace(/\/(chat)?\/?$/, '');
  const lang = (D.lang || document.documentElement.lang || 'en').slice(0, 2) === 'tr' ? 'tr' : 'en';
  const brand = D.brand || 'Help';
  const T = {
    en: { ask: 'Ask a question', close: 'Close', sub: 'Answers come from our FAQ', hi: `Ask me about ${brand}. I only answer from our FAQ, and when I am not sure I will point you to a person.`, ph: 'Type your question', send: 'Send', person: 'Talk to a person', typing: 'Checking the FAQ', err: 'The connection dropped before I could answer.', retry: 'Try again', src: 'From our FAQ', you: 'You', bot: brand, rate: 'That is a lot of questions in a minute. Give it a moment, or talk to a person.', demo: 'demo mode', priv: 'Please do not share personal details.', none: 'Please use the contact details on this page.', sugg: 'Common questions', wa: 'Message us on WhatsApp', em: 'Email', fm: 'Contact form', ho: 'Here is how to reach a person:' },
    tr: { ask: 'Soru sor', close: 'Kapat', sub: 'Yanıtlar SSS sayfamızdan gelir', hi: `${brand} hakkında sorabilirsiniz. Yalnızca SSS'mizden yanıt veririm; emin değilsem sizi bir insana yönlendiririm.`, ph: 'Sorunuzu yazın', send: 'Gönder', person: 'Biriyle konuş', typing: 'SSS kontrol ediliyor', err: 'Yanıt gelmeden bağlantı koptu.', retry: 'Tekrar dene', src: 'SSS kaynağı', you: 'Siz', bot: brand, rate: 'Bir dakikada çok soru geldi. Biraz bekleyin ya da biriyle konuşun.', demo: 'demo modu', priv: 'Lütfen kişisel bilgi paylaşmayın.', none: 'Lütfen bu sayfadaki iletişim bilgilerini kullanın.', sugg: 'Sık sorulanlar', wa: 'WhatsApp ile yazın', em: 'E-posta', fm: 'İletişim formu', ho: 'Bir insana şuradan ulaşabilirsiniz:' },
  }[lang];
  const CSS = `
:host{all:initial;position:fixed;z-index:var(--fb-z,2147483000);inset:auto 0 0 auto;font:16px/1.5 var(--fb-font,system-ui,sans-serif)}
*{box-sizing:border-box}[hidden]{display:none!important}
.fb{--g:var(--fb-ground,#1f1512);--i:var(--fb-ink,#ebdcc9);--a:var(--fb-accent,#e8924a);--o:var(--fb-on-accent,#1f1512);--m:color-mix(in srgb,var(--i) 80%,var(--g));--l:color-mix(in srgb,var(--i) 24%,transparent);--s:color-mix(in srgb,var(--i) 9%,transparent);--r:var(--fb-radius,6px);--mono:var(--fb-mono,ui-monospace,Menlo,monospace);--e:cubic-bezier(.22,1,.36,1);color:var(--i)}
.fb[data-theme=light]{--g:var(--fb-ground,#f4e6d3);--i:var(--fb-ink,#241c0e);--a:var(--fb-accent,#8a3b0b);--o:var(--fb-on-accent,#f4e6d3)}
button,textarea{font:inherit;color:inherit;margin:0}button{cursor:pointer}
:focus-visible{outline:2px solid var(--a);outline-offset:2px}
.mono{font-family:var(--mono);font-size:12px;font-stretch:85%;letter-spacing:0}
.go{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(var(--fb-bottom,16px),env(safe-area-inset-bottom));display:flex;align-items:center;gap:10px;min-height:48px;padding:0 18px 0 14px;border:0;border-radius:var(--r);background:var(--a);color:var(--o);font-family:var(--mono);font-size:13px;font-stretch:85%;font-weight:600;box-shadow:0 0 0 1px var(--l);transition:transform .2s var(--e)}
.go:hover{transform:translateY(-2px)}.go svg{width:20px;height:20px;flex:none}
.pn{position:fixed;inset:0;display:flex;flex-direction:column;background:var(--g);opacity:0;transform:translateY(12px);transition:opacity .2s var(--e),transform .2s var(--e)}
.pn.on{opacity:1;transform:none}
@media(min-width:600px){.pn{inset:auto max(16px,env(safe-area-inset-right)) max(var(--fb-bottom,16px),env(safe-area-inset-bottom)) auto;width:var(--fb-width,400px);height:min(660px,calc(100dvh - var(--fb-bottom,16px) - 16px));border:1px solid var(--l);border-radius:var(--r);box-shadow:0 18px 50px -12px rgb(0 0 0/.55)}}
.hd{display:flex;align-items:flex-start;gap:12px;padding:16px 8px 12px 20px;border-bottom:1px solid var(--l)}
.hd div{flex:1;min-width:0}.hd h2{margin:0;font-size:20px;line-height:1.2;font-weight:680;letter-spacing:-.02em;font-variation-settings:'opsz' 48}.hd h2:focus{outline:0}.hd p{margin:4px 0 0;color:var(--m)}
.x{min-width:44px;min-height:44px;border:0;background:none;color:var(--m);padding:0 12px;border-radius:var(--r)}.x:hover{color:var(--i);background:var(--s)}
.lg{flex:1;overflow:auto;padding:16px 20px;display:flex;flex-direction:column;gap:20px;overscroll-behavior:contain}
.mg .mt{display:block;color:var(--m);margin-bottom:4px}
.mg .tx{white-space:pre-wrap;overflow-wrap:anywhere}
.mg.u{padding-left:12px;border-left:2px solid var(--a)}
.src{margin-top:10px;padding-top:8px;border-top:1px solid var(--l);color:var(--m)}.src b{color:var(--i);font-weight:600}
.ho{border-top:2px solid var(--a);padding-top:10px}.ho .tx{margin-bottom:10px}
.er{border-left:2px dashed var(--a);padding-left:12px}
.ac{display:flex;flex-direction:column;gap:6px;margin-top:12px}
.bt{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;width:100%;padding:8px 14px;text-align:left;text-decoration:none;color:var(--i);background:none;border:1px solid var(--l);border-radius:var(--r);transition:background .15s var(--e),border-color .15s var(--e)}
.bt:hover{background:var(--s);border-color:var(--i)}.bt::after{content:'\\2192';color:var(--a);font-family:var(--mono)}
.bt.p{background:var(--a);color:var(--o);border-color:var(--a);font-weight:600}.bt.p::after{color:var(--o)}
.ty{display:flex;align-items:center;gap:10px;color:var(--m)}.ty i{display:inline-block;width:6px;height:9px;border-radius:50%;background:var(--a);margin-right:3px;animation:b 1.1s var(--e) infinite}.ty i:nth-of-type(2){animation-delay:.15s}.ty i:nth-of-type(3){animation-delay:.3s}
@keyframes b{0%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}
.ft{border-top:1px solid var(--l);padding:12px 20px calc(12px + env(safe-area-inset-bottom))}
.fm{display:flex;gap:8px;align-items:flex-end}
textarea{flex:1;min-height:44px;max-height:120px;resize:none;padding:10px 12px;background:var(--s);border:1px solid var(--l);border-radius:var(--r);font-size:16px;line-height:1.4}
textarea:focus-visible{outline:2px solid var(--a);outline-offset:0;border-color:var(--a)}
.sd{min-height:44px;padding:0 16px;border:0;border-radius:var(--r);background:var(--a);color:var(--o);font-weight:650}.sd:disabled{opacity:.5;cursor:default}
.fr{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px;color:var(--m)}
.pe{min-height:44px;padding:0 14px;white-space:nowrap;flex:none;background:none;border:1px solid var(--i);border-radius:var(--r);font-weight:600}.pe:hover{background:var(--i);color:var(--g)}
.dm{border:1px solid var(--a);color:var(--a);padding:1px 6px;border-radius:3px;margin-right:6px;white-space:nowrap}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.ty i{opacity:1}}`;
  const ICON = '<svg viewBox="0 0 20 20" aria-hidden="true"><ellipse cx="10" cy="10" rx="6.2" ry="8.4" transform="rotate(25 10 10)" fill="currentColor"/><path d="M7.2 3.6c3.2 2.8 1.2 5.6 3.4 8.2 1.1 1.4 1.8 2.6 1.9 4.2" fill="none" stroke="var(--a)" stroke-width="1.6" stroke-linecap="round"/></svg>';
  const h = (tag, a = {}, ...kids) => { const n = document.createElement(tag); for (const k in a) k === 'class' ? (n.className = a[k]) : k === 'text' ? (n.textContent = a[k]) : n.setAttribute(k, a[k]); n.append(...kids.flat().filter(Boolean)); return n; };
  const safe = (u, re) => (re.test(u || '') ? u : '');

  class FaqBot extends HTMLElement {
    connectedCallback() {
      const root = this.attachShadow({ mode: 'open' });
      const fb = h('div', { class: 'fb', 'data-theme': D.theme === 'light' ? 'light' : 'dark' });
      root.append(h('style', { text: CSS }), fb);
      this.fb = fb; this.root = root; this.cfg = { mode: '', links: {} }; this.busy = false; this.t0 = 0; this.opened = false;
      const go = (this.go = h('button', { class: 'go', type: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-controls': 'pn' }));
      go.innerHTML = ICON; go.append(h('span', { text: D.launcher || T.ask }));
      const pn = (this.pn = h('div', { class: 'pn', id: 'pn', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tt', hidden: '' }));
      this.ttl = h('h2', { id: 'tt', tabindex: '-1', text: brand });
      const close = h('button', { class: 'x mono', type: 'button', text: T.close, 'aria-label': `${T.close} ${brand}` });
      this.log = h('div', { class: 'lg', role: 'log', 'aria-live': 'polite', 'aria-relevant': 'additions', 'aria-label': brand, tabindex: '0' });
      this.input = h('textarea', { rows: '1', maxlength: '500', placeholder: T.ph, 'aria-label': T.ph, enterkeyhint: 'send', autocomplete: 'off' });
      this.sendBtn = h('button', { class: 'sd', type: 'submit', text: T.send });
      this.mode = h('span', { class: 'dm mono', hidden: '', text: T.demo });
      const person = h('button', { class: 'pe', type: 'button', text: T.person });
      const form = h('form', { class: 'fm' }, this.input, this.sendBtn);
      pn.append(
        h('div', { class: 'hd' }, h('div', {}, this.ttl, h('p', { class: 'mono', text: T.sub })), close),
        this.log,
        h('div', { class: 'ft' }, form, h('div', { class: 'fr' }, person, h('span', { class: 'mono' }, this.mode, T.priv)))
      );
      fb.append(go, pn);
      go.onclick = () => (this.pn.hidden ? this.open() : this.close());
      close.onclick = () => this.close();
      person.onclick = () => this.handoff(T.ho);
      form.onsubmit = (e) => { e.preventDefault(); this.ask(this.input.value); };
      this.input.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } };
      this.input.oninput = () => { this.input.style.height = 'auto'; this.input.style.height = Math.min(this.input.scrollHeight, 120) + 'px'; };
      pn.onkeydown = (e) => this.keys(e);
      fetch(base + '/config').then((r) => r.json()).then((c) => { this.cfg = { ...c, links: (lang === 'tr' ? c.linksTr : c.links) || {} }; this.mode.hidden = c.mode !== 'demo'; }).catch(() => {});
    }
    focusables() { return [...this.pn.querySelectorAll('button:not([disabled]),a[href],textarea,[tabindex="0"]')].filter((n) => !n.closest('[hidden]')); }
    keys(e) {
      if (e.key === 'Escape') { e.stopPropagation(); return this.close(); }
      if (e.key !== 'Tab') return;
      const f = this.focusables(), act = this.root.activeElement;
      if (e.shiftKey && (act === f[0] || act === this.ttl)) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && act === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
    open() {
      this.pn.hidden = false; this.go.hidden = true; this.go.setAttribute('aria-expanded', 'true');
      requestAnimationFrame(() => this.pn.classList.add('on'));
      if (!this.opened) { this.opened = true; this.t0 = Date.now(); this.add('bot', T.hi); this.suggest(); }
      this.small = matchMedia('(max-width:599px)').matches;
      if (this.small) { this.prevOv = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden'; }
      (matchMedia('(pointer:fine)').matches ? this.input : this.ttl).focus({ preventScroll: true });
    }
    close() {
      this.pn.classList.remove('on'); this.pn.hidden = true; this.go.hidden = false; this.go.setAttribute('aria-expanded', 'false');
      if (this.small) document.documentElement.style.overflow = this.prevOv || '';
      this.go.focus();
    }
    clock() { const s = Math.floor((Date.now() - this.t0) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
    add(who, text, cls = '') {
      const m = h('div', { class: `mg ${who === 'you' ? 'u' : ''} ${cls}` }, h('span', { class: 'mt mono', text: `${who === 'you' ? T.you : T.bot} ${this.clock()}` }), h('div', { class: 'tx', text }));
      this.log.append(m); this.log.scrollTop = this.log.scrollHeight; return m;
    }
    suggest() {
      const list = (D.suggest || '').split('|').map((s) => s.trim()).filter(Boolean).slice(0, 4);
      if (!list.length) return;
      const box = h('div', { class: 'ac', role: 'group', 'aria-label': T.sugg }, list.map((q) => { const b = h('button', { class: 'bt', type: 'button', text: q }); b.onclick = () => { box.remove(); this.ask(q); }; return b; }));
      this.log.append(box);
    }
    links(l = {}) {
      const a = [];
      const wa = safe(l.whatsapp, /^https:\/\/(wa\.me|api\.whatsapp\.com)\//), fm = safe(l.form, /^https:\/\//), em = /^[^\s@<>]+@[^\s@<>]+$/.test(l.email || '') ? l.email : '';
      if (wa) a.push(h('a', { class: 'bt p', href: wa, target: '_blank', rel: 'noopener', text: T.wa }));
      if (em) a.push(h('a', { class: 'bt', href: 'mailto:' + em, text: `${T.em}: ${em}` }));
      if (fm) a.push(h('a', { class: 'bt', href: fm, target: '_blank', rel: 'noopener', text: T.fm }));
      return a;
    }
    handoff(text, links, extra = '') {
      const m = this.add('bot', text, `ho ${extra}`), a = this.links(links && Object.keys(links).length ? links : this.cfg.links);
      m.append(a.length ? h('div', { class: 'ac' }, a) : h('div', { class: 'tx mono', text: T.none }));
      this.log.scrollTop = this.log.scrollHeight; return m;
    }
    async ask(q) {
      q = (q || '').trim();
      if (!q || this.busy) return;
      this.busy = true; this.sendBtn.disabled = true; this.input.value = ''; this.input.oninput();
      this.add('you', q);
      const ty = h('div', { class: 'ty mono', role: 'status' }, h('span', { text: T.typing }), h('span', { 'aria-hidden': 'true' }, h('i'), h('i'), h('i')));
      this.log.append(ty); this.log.scrollTop = this.log.scrollHeight; this.log.setAttribute('aria-busy', 'true');
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 25000);
      try {
        const r = await fetch(base + '/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: q }), signal: ctl.signal });
        ty.remove();
        if (r.status === 429) this.handoff(T.rate);
        else if (!r.ok) throw new Error('http');
        else {
          const d = await r.json();
          if (d.handoff) this.handoff(d.answer, d.links);
          else { const m = this.add('bot', d.answer); m.append(h('div', { class: 'src mono' }, `${T.src}: `, h('b', { text: d.source.title }))); this.log.scrollTop = this.log.scrollHeight; }
        }
      } catch (e) {
        ty.remove();
        const m = this.add('bot', T.err, 'er');
        const retry = h('button', { class: 'bt', type: 'button', text: T.retry }); retry.onclick = () => { m.remove(); this.ask(q); };
        m.append(h('div', { class: 'ac' }, retry, ...this.links(this.cfg.links)));
      } finally { clearTimeout(timer); this.log.removeAttribute('aria-busy'); this.busy = false; this.sendBtn.disabled = false; if (!this.pn.hidden && this.root.activeElement !== this.input && matchMedia('(pointer:fine)').matches) this.input.focus(); }
    }
  }
  customElements.define('faq-bot', FaqBot);
  const mount = () => { const el = document.createElement('faq-bot'); document.body.append(el); window.FaqBot = { open: () => el.open(), close: () => el.close(), el }; };
  document.body ? mount() : addEventListener('DOMContentLoaded', mount);
})();
