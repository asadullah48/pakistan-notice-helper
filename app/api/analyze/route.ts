import { NextRequest } from "next/server";
import { analyzeRequestSchema, analysisResultSchema } from "@/lib/schema";
import { buildAnalyzePrompt } from "@/lib/prompts";
import { generateText, LlmConfigError, LlmUpstreamError } from "@/lib/llm";

export const runtime = "nodejs";
export const maxDuration = 60;

/** Pull a JSON object out of a model response that may include stray text. */
function extractJson(raw: string): unknown {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) {
    throw new Error("No JSON object found in response.");
  }
  return JSON.parse(raw.slice(start, end + 1));
}

export async function POST(req: NextRequest) {
  const parsed = analyzeRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 },
    );
  }

  const { system, prompt } = buildAnalyzePrompt(parsed.data);

  try {
    // One repair retry if the first response is not valid schema-conforming JSON.
    for (let attempt = 0; attempt < 2; attempt++) {
      const raw = await generateText({
        system,
        prompt,
        json: true,
        images: parsed.data.image ? [parsed.data.image] : undefined,
      });
      try {
        const result = analysisResultSchema.parse(extractJson(raw));
        return Response.json(result);
      } catch {
        if (attempt === 1) {
          return Response.json(
            { error: "The AI returned an unreadable result. Please try again." },
            { status: 502 },
          );
        }
      }
    }
  } catch (err) {
    console.error("[analyze] upstream failure:", err);
    if (err instanceof LlmConfigError) {
      return Response.json(
        { error: `${err.message} See .env.example.` },
        { status: 500 },
      );
    }
    if (err instanceof LlmUpstreamError) {
      return Response.json(
        { error: "The AI provider failed. Please try again shortly." },
        { status: 502 },
      );
    }
    return Response.json({ error: "Unexpected error." }, { status: 500 });
  }
}
