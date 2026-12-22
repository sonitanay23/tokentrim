import { NextResponse } from "next/server";
import { getModel } from "@/lib/pricing/models";
import { clientIp } from "@/lib/http";
import { callGemini } from "@/lib/intake/gemini";
import { DailySpendCap, RateLimiter } from "@/lib/intake/guard";
import {
  DAILY_SPEND_CAP_USD,
  INTAKE_MODEL_ID,
  MAX_INPUT_CHARS,
  MAX_OUTPUT_TOKENS,
  RATE_LIMIT,
} from "@/lib/intake/limits";
import { parseIntakeResponse } from "@/lib/intake/parse";
import { readSecret, safeErrorMessage } from "@/lib/secrets";

const limiter = new RateLimiter(RATE_LIMIT.requests, RATE_LIMIT.windowMs);
const spendCap = new DailySpendCap(DAILY_SPEND_CAP_USD);

const FALLBACK = "You can still fill in the form by hand below.";
const fail = (status: number, error: string) => NextResponse.json({ error: `${error} ${FALLBACK}` }, { status });

/** Price of one call, from our own pricing table. */
function costOf(inputTokens: number, outputTokens: number): number {
  const m = getModel(INTAKE_MODEL_ID);
  if (!m) return 0;
  return (inputTokens * m.inputPerM + outputTokens * m.outputPerM) / 1_000_000;
}

// Worst case: the system prompt (~2,500 tokens) + a max-length description + a max-length answer.
const WORST_CASE_USD = costOf(2500 + MAX_INPUT_CHARS, MAX_OUTPUT_TOKENS);

export async function POST(req: Request) {
  let text = "";
  try {
    const body: unknown = await req.json();
    if (typeof body === "object" && body !== null && typeof (body as { text?: unknown }).text === "string") {
      text = (body as { text: string }).text.trim();
    }
  } catch {
    return fail(400, "We couldn't read that request.");
  }
  if (!text) return fail(400, "Describe your workload first.");
  if (text.length > MAX_INPUT_CHARS) return fail(413, `Please keep it under ${MAX_INPUT_CHARS} characters.`);

  if (!limiter.allow(clientIp(req))) return fail(429, "Too many requests from you in the last few minutes.");

  const apiKey = readSecret("GEMINI_API_KEY");
  if (!apiKey) return fail(503, "The AI helper is switched off right now.");
  if (!spendCap.canSpend(WORST_CASE_USD)) return fail(503, "The AI helper has reached today's budget.");

  let reply;
  try {
    reply = await callGemini(text, apiKey, process.env.GEMINI_MODEL || INTAKE_MODEL_ID);
  } catch (err) {
    spendCap.record(WORST_CASE_USD); // we can't see usage on a failed call, so assume the worst
    const timedOut = err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
    console.error("[intake] LLM call failed:", safeErrorMessage(err, [apiKey]));
    return fail(502, timedOut ? "The AI helper didn't answer in time." : "The AI helper ran into a problem.");
  }
  spendCap.record(costOf(reply.inputTokens, reply.outputTokens));

  const result = parseIntakeResponse(reply.text, (i) => `ai-${Date.now().toString(36)}-${i}`);
  if (!result.ok) return fail(422, result.error);
  return NextResponse.json({ lines: result.lines, notes: result.notes ?? null, dropped: result.dropped });
}
