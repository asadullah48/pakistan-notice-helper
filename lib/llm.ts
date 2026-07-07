/**
 * Provider-agnostic LLM adapter.
 * Default provider: Google Gemini (free tier). Switch to Anthropic Claude by
 * setting LLM_PROVIDER=anthropic (+ ANTHROPIC_API_KEY). Uses raw REST + SSE so
 * the app carries no vendor SDK dependency.
 */

export interface LlmImage {
  /** e.g. "image/png" */
  mimeType: string;
  /** base64-encoded bytes, no data: prefix */
  data: string;
}

export interface LlmRequest {
  system: string;
  prompt: string;
  /** Ask the model to return strict JSON (used by analyze mode). */
  json?: boolean;
  /** Optional images for multimodal analysis. */
  images?: LlmImage[];
}

export class LlmConfigError extends Error {}
export class LlmUpstreamError extends Error {}

export function activeProvider(): "gemini" | "anthropic" {
  return process.env.LLM_PROVIDER?.toLowerCase() === "anthropic"
    ? "anthropic"
    : "gemini";
}

/** Stream text chunks from the configured provider. */
export async function* streamText(req: LlmRequest): AsyncGenerator<string> {
  if (activeProvider() === "anthropic") {
    yield* streamAnthropic(req);
  } else {
    yield* streamGemini(req);
  }
}

/** Collect the full response as a single string. */
export async function generateText(req: LlmRequest): Promise<string> {
  let out = "";
  for await (const chunk of streamText(req)) out += chunk;
  return out;
}

/* ----------------------------- Gemini ---------------------------------- */

async function* streamGemini(req: LlmRequest): AsyncGenerator<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new LlmConfigError("GEMINI_API_KEY is not set.");
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${model}` +
    `:streamGenerateContent?alt=sse&key=${key}`;

  const parts: Record<string, unknown>[] = [];
  for (const img of req.images ?? []) {
    parts.push({ inline_data: { mime_type: img.mimeType, data: img.data } });
  }
  parts.push({ text: req.prompt });

  const body = {
    system_instruction: { parts: [{ text: req.system }] },
    contents: [{ role: "user", parts }],
    generationConfig: {
      temperature: req.json ? 0.2 : 0.5,
      ...(req.json ? { responseMimeType: "application/json" } : {}),
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok || !res.body) {
    const detail = await res.text().catch(() => "");
    throw new LlmUpstreamError(`Gemini error ${res.status}: ${detail.slice(0, 300)}`);
  }

  yield* parseSSE(res.body, (obj) => {
    const o = obj as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const parts = o?.candidates?.[0]?.content?.parts;
    if (!Array.isArray(parts)) return "";
    return parts.map((p) => p.text ?? "").join("");
  });
}

/* ---------------------------- Anthropic -------------------------------- */

async function* streamAnthropic(req: LlmRequest): AsyncGenerator<string> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new LlmConfigError("ANTHROPIC_API_KEY is not set.");
  const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-5";
  const system = req.json
    ? `${req.system}\n\nReturn only valid JSON. No Markdown, no code fences.`
    : req.system;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      stream: true,
      system,
      messages: [{ role: "user", content: buildAnthropicContent(req) }],
    }),
  });
  if (!res.ok || !res.body) {
    const detail = await res.text().catch(() => "");
    throw new LlmUpstreamError(`Anthropic error ${res.status}: ${detail.slice(0, 300)}`);
  }

  yield* parseSSE(res.body, (obj) => {
    const o = obj as { type?: string; delta?: { text?: string } };
    return o?.type === "content_block_delta" ? (o.delta?.text ?? "") : "";
  });
}

function buildAnthropicContent(req: LlmRequest) {
  const content: Record<string, unknown>[] = [];
  for (const img of req.images ?? []) {
    content.push({
      type: "image",
      source: { type: "base64", media_type: img.mimeType, data: img.data },
    });
  }
  content.push({ type: "text", text: req.prompt });
  return content;
}

/* ------------------------------ SSE ------------------------------------ */

async function* parseSSE(
  body: ReadableStream<Uint8Array>,
  extract: (obj: unknown) => string,
): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let idx: number;
      while ((idx = buffer.indexOf("\n")) >= 0) {
        const line = buffer.slice(0, idx).trim();
        buffer = buffer.slice(idx + 1);
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (!data || data === "[DONE]") continue;
        try {
          const text = extract(JSON.parse(data));
          if (text) yield text;
        } catch {
          /* ignore keep-alives / partial frames */
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
