import type { QualityNeed, TaskType, Tier } from "./types";

/**
 * Base quality tier for each model, before task-specific adjustments.
 * Reasoning and sources for every placement are in MODEL_TIERS.md.
 */
const BASE: Record<string, Tier> = {
  "gpt-6.3-astra": 1,
  "claude-fable-5-2": 1,
  "claude-opus-5-5": 1,
  "gemini-3.1-pro-preview": 1,

  "gpt-6.2-sol": 2,
  "gpt-6.1-terra": 2,
  "claude-sonnet-5-5": 2,
  "gemini-3.5-flash": 2,
  "mistral-large-4": 2,
  "deepseek-v4-pro": 2,
  "groq-gpt-oss-120b": 2,

  "gpt-6-luna": 3,
  "claude-haiku-5-5": 3,
  "gemini-3.1-flash-lite": 3,
  "mistral-small-4": 3,
  "ministral-3-3b": 3,
  "deepseek-flash": 3,
  "groq-gpt-oss-20b": 3,
};

/**
 * Task-specific changes to the base tier. A small model is "good enough" for
 * simple, well-defined tasks, and some small models are not suitable at all for
 * code or multi-step agent work. null = do not recommend for this task.
 */
const OVERRIDES: Partial<Record<TaskType, Record<string, Tier | null>>> = {
  classification: {
    "gpt-6-luna": 2,
    "claude-haiku-5-5": 2,
    "gemini-3.1-flash-lite": 2,
    "mistral-small-4": 2,
    "deepseek-flash": 2,
    "groq-gpt-oss-20b": 2,
  },
  summarisation: {
    "gpt-6-luna": 2,
    "claude-haiku-5-5": 2,
    "gemini-3.1-flash-lite": 2,
  },
  codegen: {
    "ministral-3-3b": null,
    "groq-gpt-oss-20b": null,
  },
  agentic: {
    "ministral-3-3b": null,
    "mistral-small-4": null,
    "deepseek-flash": null,
    "groq-gpt-oss-20b": null,
  },
};

export function tierFor(modelId: string, task: TaskType): Tier | null {
  const override = OVERRIDES[task]?.[modelId];
  if (override !== undefined) return override;
  return BASE[modelId] ?? null;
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
