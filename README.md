# 🇵🇰 Pakistan Notice Helper

![Agentic AI](https://img.shields.io/badge/Agentic-AI-blue)

A bilingual (Urdu–English) web app that helps Pakistanis draft official notices
and spot scams — styled after an official stamp-paper document.

**Live:** <https://pakistan-notice-helper.vercel.app>

- **Draft** — generate formal legal notices, business circulars, and
  government-style notifications with a consistent structure and fill-in
  placeholders. Choose tone and output language (English, Urdu, or bilingual),
  then copy or download the result as a `.doc`.
- **Check** — paste a notice, SMS, bill, or bank alert — or upload a screenshot
  — and get a scam-risk assessment: a risk label, red flags, safe next steps,
  and a suggested safe reply.

## Features

- **Multimodal analysis** — check a message by pasting text *or* uploading a
  screenshot (PNG, JPG, WebP); the image is read directly by the model.
- **Fully bilingual** — one toggle switches the whole interface between English
  and Urdu, including right-to-left layout and Nastaliq typography.
- **Scam example gallery** — one tap loads a real Pakistani scam pattern (fake
  OTP, Ehsaas/BISP, prize draw, utility disconnection, FBR penalty, job fee)
  into the checker.
- **Stamp-paper design** — flag-green chrome with a crescent-and-star wordmark,
  cream document sheets, and a colour-coded rubber-stamp risk seal.

## Tech

- Next.js 15 (App Router) + React 19 + TypeScript, deployed on Vercel
- Zod for request/response validation
- Provider-agnostic LLM layer (`lib/llm.ts`) — no vendor SDK, just REST + SSE
  - Default: **Google Gemini** free tier (`gemini-2.5-flash`)
  - Optional: **Anthropic Claude** (`LLM_PROVIDER=anthropic`)
- Typography: IBM Plex Serif / Sans / Mono + Noto Nastaliq Urdu

## Getting started

```bash
npm install
cp .env.example .env          # then add your key
npm run dev                   # http://localhost:3000
```

### Configure a provider

Free by default — get a Gemini key at <https://aistudio.google.com/apikey>:

```ini
LLM_PROVIDER=gemini
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-2.5-flash
```

To use Claude instead (note: the Anthropic **API bills separately** from a
Claude Pro subscription):

```ini
LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=your_key_here
```

> **Heads-up:** Next.js does not override an environment variable that already
> exists in your shell. If `GEMINI_API_KEY` is set at the OS level, it wins over
> `.env` — unset it there if the app reports an invalid key despite a correct
> `.env`.

## Deploy to Vercel

1. Push to GitHub (connected: `asadullah48/pakistan-notice-helper`).
2. Import the repo in Vercel.
3. Add `LLM_PROVIDER`, `GEMINI_API_KEY`, and `GEMINI_MODEL` as Production
   Environment Variables.
4. Deploy — or ship from the CLI with `vercel --prod`.

## Project structure

```text
app/
  page.tsx              Bilingual UI: hero, Draft | Check tabs, example gallery
  layout.tsx            Fonts + metadata
  globals.css           Stamp-paper theme
  api/draft/route.ts    Streams a generated notice
  api/analyze/route.ts  Returns a validated JSON risk assessment (text + image)
lib/
  llm.ts                Provider adapter (Gemini / Claude), text + image input
  prompts.ts            System prompts, incl. Pakistan-specific scam patterns
  schema.ts             Zod schemas + types
docs/plans/             Design docs
```

## Disclaimer

This tool provides templates and heuristic scam checks. It is **not legal
advice** and **not official verification**. Consult a qualified lawyer for legal
matters, and verify messages through official channels before paying or sharing
personal information.

## 🧭 Agentic AI Alignment

- **Autonomy** — the Check flow is a single-step judgment today (one model
  call returns a validated risk assessment via `lib/schema.ts`'s Zod
  schema), not a multi-step agent loop. The natural extension is a
  verification *agent* that, given a suspicious notice, autonomously
  cross-checks claims (e.g. searching for the cited government scheme or
  organization) before returning a verdict — see Roadmap.
- **Resilience** — `lib/llm.ts` is provider-agnostic by design (Gemini
  default, Claude via one env var, raw REST/SSE — no vendor lock-in), and
  every response is validated against a strict Zod schema
  (`lib/schema.ts`) before it reaches the UI, so a malformed model
  response fails loudly instead of rendering garbage risk advice.
- **Adaptivity** — `lib/prompts.ts` centralizes the Pakistan-specific scam
  patterns (fake OTP, Ehsaas/BISP, prize draw, utility disconnection, FBR
  penalty, job fee) the checker screens against; adding a newly-observed
  scam pattern is a prompt change, not a code change.

## 📈 Roadmap

- [ ] Cross-check cited entities (banks, government schemes) against a
      real lookup instead of judgment from the model's training data alone
- [ ] Persist and learn from user-reported false positives/negatives
- [ ] Add automated tests around `lib/schema.ts` validation and
      `lib/prompts.ts` scam-pattern coverage
- [ ] CI (lint + build) on push

## 👨‍💻 Author

Built by **Asadullah Shafique**

🔗 Explore my portfolio showcasing Agentic AI projects and real-world
applications: [asadullahshafique-devunity.vercel.app](https://asadullahshafique-devunity.vercel.app)
