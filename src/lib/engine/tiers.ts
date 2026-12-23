import type { QualityNeed, TaskType, Tier } from "./types";

/**
 * Published BenchLM scores (0-100), read on 2026-12-23. Links and caveats are in MODEL_TIERS.md.
 * `codingEstimated`: BenchLM marks the score as an estimate, so it can't put a model in tier 1.
 */
interface Scores {
  overall: number;
  coding: number;
  agentic: number;
  codingEstimated?: boolean;
}

const SCORES: Record<string, Scores> = {
  "gpt-6.3-astra": { overall: 95.2, coding: 96.3, agentic: 94.9 },
  "gpt-6.2-sol": { overall: 85.4, coding: 81.9, agentic: 87.1 },
  "gpt-6.1-terra": { overall: 80.8, coding: 80.6, agentic: 83.3 },
  "gpt-6-luna": { overall: 61.2, coding: 62.3, agentic: 63.2 },

  "claude-fable-5-2": { overall: 93.2, coding: 92.2, agentic: 92.8 },
  // Opus 5.6 and Sonnet 5.6 aren't ranked yet, so these are the 5.5 versions' scores.
  "claude-opus-5-6": { overall: 82.5, coding: 87.7, agentic: 87 },
  "claude-sonnet-5-6": { overall: 77.5, coding: 86.1, agentic: 81.5 },
  "claude-haiku-5-5": { overall: 63.3, coding: 66.7, agentic: 68.5 },

  "gemini-4-carbon": { overall: 88.9, coding: 92.2, agentic: 88.9 },
  "gemini-4-neon": { overall: 92.6, coding: 92.7, agentic: 92.3 },
  "gemini-4-hydrogen": { overall: 78.9, coding: 76.5, agentic: 81.8 },
  "gemini-3.5-flash-lite": { overall: 48, coding: 46, agentic: 43.5 },
  "gemini-3.1-flash-lite": { overall: 42.4, coding: 40.7, agentic: 40.6 },

  "mistral-large-4": { overall: 55.9, coding: 61.5, agentic: 54.7 },
  "deepseek-v4-pro": { overall: 61, coding: 57.7, agentic: 59.9 },
  "deepseek-flash": { overall: 78.8, coding: 86, agentic: 76.4, codingEstimated: true },
  "groq-gpt-oss-120b": { overall: 37.2, coding: 41.5, agentic: 30.3 },
  "groq-gpt-oss-20b": { overall: 29.9, coding: 32.6, agentic: 20.9 },
};

/** Which score decides each task, and the cut-offs. Below `floor`, never recommend the model. */
const RULES: Record<TaskType, { score: "overall" | "coding" | "agentic"; strong: number; floor: number }> = {
  chat: { score: "overall", strong: 65, floor: 0 },
  rag: { score: "overall", strong: 65, floor: 0 },
  summarisation: { score: "overall", strong: 60, floor: 0 },
  classification: { score: "overall", strong: 40, floor: 0 },
  codegen: { score: "coding", strong: 65, floor: 45 },
  agentic: { score: "agentic", strong: 65, floor: 45 },
};

const FRONTIER_CUTOFF = 82;

/** Models BenchLM doesn't rank. Placed by hand; the reasoning is in MODEL_TIERS.md. */
const BY_HAND: Record<string, Record<TaskType, Tier | null>> = {
  "mistral-5-flash": { chat: 3, rag: 3, summarisation: 3, classification: 2, codegen: 3, agentic: 3 },
  "mistral-5-nano": { chat: 3, rag: 3, summarisation: 3, classification: 2, codegen: 3, agentic: 3 },
  "ministral-3-3b": { chat: 3, rag: 3, summarisation: 3, classification: 3, codegen: null, agentic: null },
};

/** Quality tier of a model for a task, or null if we wouldn't recommend it there at all. */
export function tierFor(modelId: string, task: TaskType): Tier | null {
  const scores = SCORES[modelId];
  if (!scores) return BY_HAND[modelId]?.[task] ?? null;

  const rule = RULES[task];
  const value = scores[rule.score];
  if (value < rule.floor) return null;
  const onlyEstimated = rule.score === "coding" && scores.codingEstimated;
  if (value >= FRONTIER_CUTOFF && !onlyEstimated) return 1;
  return value >= rule.strong ? 2 : 3;
}

const MAX_TIER: Record<QualityNeed, Tier> = {
  frontier: 1,
  "good-enough": 2,
  cheapest: 3,
};

/** Does this model meet the user's quality need for this task? */
export function meetsQuality(modelId: string, task: TaskType, quality: QualityNeed): boolean {
  const tier = tierFor(modelId, task);
  return tier !== null && tier <= MAX_TIER[quality];
}
