# Resume notes — Stamp-Paper redesign (WIP)

**Last session ended:** mid-redesign. Build is GREEN and safe to resume from.

## Direction (approved)
"Official Stamp-Paper" theme + Pakistan flag reference (user asked: "add pakistan
flag reference"). Flag green + white hoist stripe + crescent-star; cream stamp
paper; maroon rubber-stamp seal; IBM Plex Serif/Sans/Mono + Noto Nastaliq Urdu.
Benchmark to match/beat: https://build-small-hackathon-pakistan-notice-helper.hf.space/

## DONE and committed
- app/layout.tsx  — IBM Plex Serif/Sans/Mono + Nastaliq fonts wired.
- app/globals.css — FULL new theme (nav w/ flag stripe, hero, .sheet stamp-paper,
  .seal, .risk-seal, tabs, forms, .dropzone, .ex-grid examples, .safety note).
- lib/schema.ts   — analyzeRequestSchema now accepts optional `image {mimeType,data}`.
- lib/llm.ts       — Gemini + Anthropic paths send images (multimodal). LlmImage type.
- lib/prompts.ts  — analyze prompt handles image/empty text + PK scam patterns.
- app/api/analyze/route.ts — passes parsed image to generateText.

## NOT DONE (next session — the big one)
1. **Rewrite app/page.tsx** to the new design. It is STILL THE OLD MARKUP and does
   not use the new CSS classes or the image-upload feature. Needs:
   - Sticky <nav> with crescent-star SVG wordmark, EN/اردو toggle, status dot.
   - <section class="hero"> hero-grid: left = eyebrow + serif h1 + lede + CTA;
     right = signature .sheet with sample notice + .seal.
   - Tool: .tabs (Draft | Check) + .card. Draft output renders inside a .sheet
     with .notice-out. Analyze shows .risk .risk-seal (class per risk) + flags.
   - Analyze: add image .dropzone (file input -> base64 {mimeType,data}); send
     `image` in POST body; char counter (.count).
   - Example gallery section (.ex-grid, .ex-card) of common PK scams that fill
     the analyze textarea on click. Optional EN/UR string dictionary for chrome.
   - Keep BADGE_CLASS mapping but render as .risk-seal (normal/verify/suspicious/
     scam/inappropriate).
2. `npm run build` to verify, then run dev + Playwright/browser screenshot to
   check the visual result against the reference.
3. Redeploy: `vercel --prod`.

## BLOCKER before deploy works
Vercel production has NO GEMINI_API_KEY — it was REMOVED during key rotation and
never re-added (user pivoted). Before/after redeploy, the new (rotated) Gemini key
must be added:  `vercel env add GEMINI_API_KEY production`  (via ! for secrecy).
Also confirm the OLD leaked key (AIzaSyBXI6...) was deleted in AI Studio, and
rotate the ANTHROPIC key too (both leaked to terminal in a prior turn).

## Notes
- Default model is gemini-2.5-flash (2.0-flash has 0 free-tier quota on this project).
- Local .env (gitignored) has LLM_PROVIDER=gemini, GEMINI_MODEL=gemini-2.5-flash.
- LLM adapter uses raw REST+SSE, no vendor SDK.
