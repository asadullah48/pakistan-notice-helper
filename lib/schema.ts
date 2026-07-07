import { z } from "zod";

/** Draft mode ------------------------------------------------------------- */

export const noticeTypes = ["legal", "business", "government", "custom"] as const;
export const tones = ["strict", "professional", "public"] as const;
export const languages = ["english", "urdu", "bilingual"] as const;

export const draftRequestSchema = z.object({
  noticeType: z.enum(noticeTypes),
  context: z.string().min(5, "Please describe the notice you need.").max(4000),
  tone: z.enum(tones),
  language: z.enum(languages),
});
export type DraftRequest = z.infer<typeof draftRequestSchema>;

/** Analyze mode ----------------------------------------------------------- */

export const riskLabels = [
  "Looks normal",
  "Verify first",
  "Suspicious",
  "Likely scam",
  "Inappropriate",
] as const;
export type RiskLabel = (typeof riskLabels)[number];

export const analyzeRequestSchema = z.object({
  text: z.string().min(3, "Paste the notice or message to analyze.").max(6000),
  language: z.enum(languages).default("english"),
});
export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;

export const analysisResultSchema = z.object({
  risk_label: z.enum(riskLabels),
  simple_explanation: z.string(),
  red_flags: z.array(z.string()),
  safe_next_steps: z.array(z.string()),
  reply_draft: z.string(),
});
export type AnalysisResult = z.infer<typeof analysisResultSchema>;
