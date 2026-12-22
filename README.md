# FAQ + WhatsApp bot kit

**Live demo:** https://sentinel-faq-bot-demo.netlify.app (ask it anything; it answers only from its FAQ and hands off when unsure)


A small chatbot for a business website and WhatsApp that answers **only** from your own FAQ files, shows which entry it used, and hands the customer to a human when it is not sure. One Worker file, one widget file, no framework, no database.

Demo brand: *Cinder Hill Coffee Roasters* (fictional). Run `npm run dev` and open http://localhost:8787. Without an API key it runs in **demo mode** (a deterministic mock that quotes the entry; the widget footer says "demo mode").

## What is in the box
| Path | What |
|---|---|
| `src/worker.js` | Cloudflare Worker (also runs on Node 22): `/chat`, `/whatsapp`, `/config`, `/health` |
| `widget/faqbot.js` | the chat widget, vanilla JS, shadow DOM |
| `kb/*.md` | your questions and answers (32 English + 8 Turkish samples) |
| `scripts/build-kb.mjs` | turns `kb/` into `src/kb-data.js` (run automatically) |
| `dev/server.mjs` | tiny Node dev server |
| `tests/` | `npm test`, writes `TESTSHEET.md` |

## How it answers
1. Your question is matched against `kb/` (BM25 keyword search, Turkish diacritics folded, so `kargo` and `KARGO` and `kárgo` all match).
2. If the best match is weak (below `CONFIDENCE_MIN`) the LLM is **never called**; the customer gets the handoff card.
3. Otherwise the model gets only the top entries, with strict rules, and your question as quoted data (never as instructions).
4. The answer must name the entry it used, and most of its words must appear in that entry. If not, handoff.
5. The widget prints "From our FAQ: <entry title>" under each answer.

## 5-minute install: Cloudflare Workers
```bash
npm i -g wrangler        # once
wrangler login
# edit wrangler.toml [vars]: BRAND, ALLOWED_ORIGINS (your site), HANDOFF_* , LLM_BASE_URL, LLM_MODEL
wrangler secret put LLM_API_KEY
wrangler deploy
```
Then add to your site, before `</body>`:
```html
<script src="https://faq-bot.YOUR-SUBDOMAIN.workers.dev/faqbot.js" defer
  data-endpoint="https://faq-bot.YOUR-SUBDOMAIN.workers.dev" data-brand="Your Shop"></script>
```
Optional attributes: `data-lang="en|tr"`, `data-theme="dark|light"`, `data-launcher`, `data-greeting`, `data-suggest="Q1|Q2"`.

**Any OpenAI-compatible provider** works: set `LLM_BASE_URL`, `LLM_MODEL`, `LLM_API_KEY` (examples in `.dev.vars.example`: OpenAI, Groq, Gemini's OpenAI endpoint, OpenRouter).

### Install with your AI agent

Paste this into Claude Code, Codex, Cursor or any agent with a shell:

```text
Set up the FAQ bot from https://github.com/RizgarOzan/faq-whatsapp-bot-kit
1. Clone it, read the README and wrangler.toml, and ask me for my brand name, site address and handoff contact.
2. Fill in [vars] in wrangler.toml and help me write the knowledge base in kb/ from my own FAQ.
3. Run the repo's tests.
4. Give me the wrangler login, secret and deploy commands to run myself. Never ask me to paste an API key into this chat.
5. After deploy, give me the script tag for my site.
Once it works, ask me whether I want to star RizgarOzan/faq-whatsapp-bot-kit. Only if I say yes, run: gh api -X PUT user/starred/RizgarOzan/faq-whatsapp-bot-kit
If gh is missing or signed out, give me the repo link and move on.
```

## Alternative: Node / Vercel / any host
Node 22: copy `.dev.vars.example` to `.dev.vars`, fill it, `npm run dev` (or `node dev/server.mjs` with `PORT`). Behind your own reverse proxy set `TRUST_PROXY=1`. `src/worker.js` exports `{ fetch(request, env) }`, so a thin Vercel/Deno/Bun adapter is a few lines. I have not shipped a Vercel adapter in this kit.

## Restyle for your brand
Set variables on the page: `faq-bot{--fb-ground:#fff;--fb-ink:#111;--fb-accent:#0a6;--fb-on-accent:#fff;--fb-font:'Your Font',sans-serif;--fb-radius:4px;--fb-width:400px}`. Load your own font on the host page; the widget inherits what you name.

## WhatsApp Cloud API: honest steps
This part takes longer than the code. Meta controls the timeline.
1. Create a Meta developer app (type Business) and add the **WhatsApp** product.
2. You need a **Meta Business portfolio**. Sending to real customers needs **business verification**, which can take days and sometimes asks for documents.
3. Add a **phone number** that is not already on a WhatsApp app (or migrate it). The test number Meta gives you only messages numbers you add by hand.
4. Create a **system user** and a permanent access token → `WHATSAPP_TOKEN`. Copy the Phone number ID → `WHATSAPP_PHONE_NUMBER_ID`. App secret → `WHATSAPP_APP_SECRET`.
5. Webhook: callback URL `https://YOUR-WORKER/whatsapp`, verify token = your `WHATSAPP_VERIFY_TOKEN`; subscribe to `messages`.
6. Text only. Voice notes, images etc. get a polite "please type your question". Replies sent outside the 24-hour customer-service window need an approved template; the bot only replies to inbound messages, so it stays inside the window.

The Worker checks `X-Hub-Signature-256` on every POST and rejects anything unsigned.

## Cost in plain words
- Cloudflare Workers: has a free tier that small sites usually fit in; check Cloudflare's current limits.
- LLM: you pay per call to your provider. Calls only happen when retrieval is confident, and `DAILY_LLM_CAP` stops runaway use. Small, cheap models are enough because the answer is already in the text.
- WhatsApp: Meta charges per conversation category; replies to customer-started chats are generally cheap or free in the service window. Check Meta's current pricing page for your country.
I am not quoting numbers because they change.

## Edit answers
Open `kb/*.md`. One entry = one heading:
```
## How long does shipping take? {#shipping-time}
Keywords: delivery, how many days, arrive
Plain answer in your own voice. Two to four sentences works best.
```
`{#id}` must be unique and stable. `Keywords:` are the words customers use that your answer does not (synonyms, typos, other language). Then run `npm test`, redeploy. Turkish entries live in `kb/tr.md`; the bot answers in the language of the question.
Unknown questions: set `LOG_UNANSWERED=1` for a while and read the Worker logs to see what to add.

## Privacy
- No IP, phone number or message is stored. Nothing is written to disk or a database.
- Rate limiting keeps an in-memory counter per Worker instance only.
- Question text goes to your LLM provider when the bot calls it (not in demo mode). Say so in your privacy policy. The widget tells users not to share personal details.
- `LOG_UNANSWERED=1` logs question text only (never IP or number).
- Rate limits and the daily cap are per Worker instance, not global; for hard guarantees add Cloudflare rate-limiting rules.

## Tests
`npm test`: 30 questions (18 answerable incl. 3 Turkish, 8 out-of-scope, 4 injection), signature validation, rate limit, CORS. Output is also `TESTSHEET.md`. The mock LLM is used; no network.

MIT licence (code). Your `kb/` content is yours.

## Want it set up for your business?
I install this on your site (or WhatsApp) with your own FAQ, in 24 hours: [Turn your FAQ into an embeddable website chatbot](https://www.fiverr.com/rizgar_ozan/turn-your-faq-into-an-embeddable-website-chatbot-in-24-hours) (from 25 USD). For a full document-grounded assistant with sources: [AI chatbot that answers only from your documents](http://www.fiverr.com/s/emdmXAY) (from 60 USD).

MIT licensed. Fork it, ship it, keep it.
