import { z } from "zod";
import { workloadLineSchema } from "../engine/schema";
import type { WorkloadLine } from "../engine/types";

export type IntakeResult =
  | { ok: true; lines: WorkloadLine[]; notes?: string; dropped: number }
  | { ok: false; error: string };

const envelope = z.object({
  lines: z.array(z.unknown()).max(10),
  notes: z.string().max(1000).optional(),
});

/** Some models wrap JSON in ```json fences even when asked not to. */
function stripFences(raw: string): string {
  const fenced = raw.trim().match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1] : raw.trim();
}

/**
 * Turns the LLM's raw text into workload lines we can trust.
 * Every line is checked against the same schema as the manual form; lines that fail
 * are dropped (and counted) rather than "fixed", because silently clamping a bad
 * number would hide that the model got it wrong.
 */
export function parseIntakeResponse(raw: string, makeId: (i: number) => string): IntakeResult {
  let json: unknown;
  try {
    json = JSON.parse(stripFences(raw));
  } catch {
    return { ok: false, error: "The AI's answer wasn't valid JSON." };
  }

  const outer = envelope.safeParse(json);
  if (!outer.success) return { ok: false, error: "The AI's answer didn't have the expected shape." };

  const lines: WorkloadLine[] = [];
  outer.data.lines.forEach((candidate, i) => {
    const withId = typeof candidate === "object" && candidate !== null ? { ...candidate, id: makeId(i) } : candidate;
    const parsed = workloadLineSchema.safeParse(withId);
    if (parsed.success) lines.push(parsed.data);
  });

  const dropped = outer.data.lines.length - lines.length;
  if (lines.length === 0) {
    return {
      ok: false,
      error: outer.data.notes?.trim() || "We couldn't find a workload we could trust in that description.",
    };
  }
  return { ok: true, lines, notes: outer.data.notes, dropped };
}
