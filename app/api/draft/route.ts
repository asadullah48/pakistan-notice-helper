import { NextRequest } from "next/server";
import { draftRequestSchema } from "@/lib/schema";
import { buildDraftPrompt } from "@/lib/prompts";
import { streamText, LlmConfigError, LlmUpstreamError } from "@/lib/llm";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const parsed = draftRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 },
    );
  }

  const { system, prompt } = buildDraftPrompt(parsed.data);
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of streamText({ system, prompt })) {
          controller.enqueue(encoder.encode(chunk));
        }
        controller.close();
      } catch (err) {
        // Stream already started: surface the error inline so the user sees it.
        const msg =
          err instanceof LlmConfigError
            ? `\n\n[Configuration error: ${err.message} See .env.example.]`
            : err instanceof LlmUpstreamError
              ? `\n\n[The AI provider failed. Please try again.]`
              : `\n\n[Unexpected error generating the notice.]`;
        controller.enqueue(encoder.encode(msg));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
