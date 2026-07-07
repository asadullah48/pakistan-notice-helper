# 🇵🇰 Pakistan Notice Helper

A bilingual (Urdu-English) web app that helps Pakistanis with official notices:

- **Draft** — generate formal legal notices, business circulars, and
  government-style notifications with a consistent structure and fill-in
  placeholders.
- **Analyze** — paste a notice, SMS, bill, or bank alert and get a scam-risk
  assessment: risk label, red flags, safe next steps, and a suggested reply.

Built with **Next.js 15** (App Router) and deployed to **Vercel**. Inspired by
[`kingabzpro/pakistan-notice-helper`](https://github.com/kingabzpro/pakistan-notice-helper).

## Tech

- Next.js 15 + React 19 + TypeScript
- Zod for request/response validation
- Provider-agnostic LLM layer (`lib/llm.ts`) — no vendor SDK, just REST + SSE
  - Default: **Google Gemini** free tier
  - Optional: **Anthropic Claude** (`LLM_PROVIDER=anthropic`)

## Getting started

```bash
npm install
cp .env.example .env          # then add your key
npm run dev                   # http://localhost:3000
```

### Configure a provider

Free by default — get a Gemini key at https://aistudio.google.com/apikey:

```
LLM_PROVIDER=gemini
GEMINI_API_KEY=your_key_here
```

To use Claude instead (note: the Anthropic **API bills separately** from a
Claude Pro subscription):

```
LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=your_key_here
```

## Deploy to Vercel

1. Push to GitHub (already connected: `asadullah48/pakistan-notice-helper`).
2. Import the repo in Vercel.
3. Add `LLM_PROVIDER` and the matching API key as Environment Variables.
4. Deploy.

## Project structure

```
app/
  page.tsx              Tabbed UI (Draft | Analyze)
  layout.tsx, globals.css
  api/draft/route.ts    Streams a generated notice
  api/analyze/route.ts  Returns a validated JSON risk assessment
lib/
  llm.ts                Provider adapter (Gemini / Claude)
  prompts.ts            System prompts
  schema.ts             Zod schemas + types
docs/plans/             Design doc
```

## Disclaimer

This tool provides templates and heuristic scam checks. It is **not legal
advice** and **not official verification**. Consult a qualified lawyer for legal
matters and verify messages through official channels before paying or sharing
personal information.
