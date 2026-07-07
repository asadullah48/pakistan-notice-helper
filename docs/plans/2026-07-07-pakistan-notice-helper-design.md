# Pakistan Notice Helper — Design

**Date:** 2026-07-07
**Status:** Approved, scaffolding

## Purpose

A bilingual (Urdu-English) web app with two modes:

1. **Draft** — generate formal Pakistani notices (legal, business, government)
   with a fixed structure and customizable placeholders.
2. **Analyze** — assess a pasted notice / SMS / bill for scam risk and return
   red flags, safe next steps, and a suggested reply.

Inspired by `kingabzpro/pakistan-notice-helper` (a Gradio scam-detector on HF
Spaces), but rebuilt as a polished Next.js app on Vercel and extended with a
drafting mode.

## Stack

- **Next.js 15** (App Router, TypeScript) deployed to **Vercel**
- **Provider-agnostic LLM layer** (`lib/llm.ts`): defaults to **Google Gemini
  free tier**, switchable to **Anthropic Claude** via env (`LLM_PROVIDER`).
- **Zod** for request/response validation
- No database, no auth, no image upload in v1 (stateless).

> Note: an Anthropic **Pro subscription is not API access** — the API bills
> separately. Gemini free tier keeps v1 at zero cost; Claude is a one-env swap
> for when API credits are available.

## Architecture

\`\`\`
app/
  layout.tsx            Root layout, fonts (Noto Nastaliq for Urdu), metadata
  page.tsx              Tabbed UI: Draft | Analyze (client component)
  globals.css           Styling
  api/
    draft/route.ts      POST -> streamed notice text
    analyze/route.ts    POST -> JSON risk assessment
lib/
  llm.ts                Provider adapter (Gemini default / Claude optional)
  prompts.ts            System prompts: drafting spec + analysis rubric
  schema.ts             Zod schemas + TypeScript types
docs/plans/             This design doc
\`\`\`

## Data flow

**Draft:** UI collects { noticeType, context, tone, language } -> POST
/api/draft -> server builds prompt from prompts.ts -> streams model output
back -> UI renders + Copy / Download.

**Analyze:** UI sends { text } -> POST /api/analyze -> server requests JSON
matching the risk schema -> validated with Zod -> UI renders risk badge, red
flags, safe next steps, reply draft.

## Notice structure (Draft)

Every drafted notice follows: [Header: Organization/Authority], [Subject],
[Body], [Closing/Signature], with highlighted placeholders ([Name], [Date],
[Reference No.], [Authority]) for user customization.

Notice types: Legal (strict), Business (professional), Government (accessible),
Custom (freeform). Language: English / Urdu / Bilingual.

## Analysis result schema

- risk_label: "Looks normal" | "Verify first" | "Suspicious" | "Likely scam" | "Inappropriate"
- simple_explanation: string
- red_flags: string[]
- safe_next_steps: string[]
- reply_draft: string

Rubric errs toward the safer, higher-risk label when evidence supports it;
never lowers risk because branding looks legitimate. Treats all supplied links,
numbers, and senders as untrusted.

## Error handling

- Missing/invalid API key -> 500 with a clear "provider not configured" message.
- Model timeout / connection error -> 502 with retry guidance.
- Invalid request body -> 400 (Zod).
- Analyze JSON that fails schema validation -> one repair retry, then 502.

## Disclaimers

- Draft mode: "This is a template, not legal advice. Consult a qualified lawyer."
- Analyze mode: "Not official verification. Verify via official channels before
  paying or sharing personal data."

## Out of scope (v1)

Auth, accounts, database, image/multimodal input, saved history, PDF export
(download is Word-friendly .txt / .doc in v1).
