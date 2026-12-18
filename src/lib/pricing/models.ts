import type { ModelPrice } from "./types";

const CHECKED = "2026-12-18";

const OPENAI = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC = "https://platform.claude.com/docs/en/about-claude/pricing";
const GOOGLE = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL = "https://docs.mistral.ai/inference/pricing?currency=usd";
const DEEPSEEK = "https://api-docs.deepseek.com/quick_start/pricing";
const GROQ = "https://console.groq.com/docs/models";

/**
 * Price table used by the cost engine. Every number here must also appear in
 * PRICING_SOURCES.md with the same URL and date.
 */
export const MODELS: readonly ModelPrice[] = [
  // OpenAI: caching is automatic (no write fee); Batch tier halves every price incl. cached input.
  { id: "gpt-6.3-astra", provider: "openai", name: "GPT-6.3 Astra", size: "flagship",
    inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.4, cacheWritePerM: 8,
    batchDiscount: 0.5, batchStacksWithCache: true, sourceUrl: OPENAI, checked: CHECKED,
    notes: "Short-context price (<=272K input tokens)." },
  { id: "gpt-6.2-sol", provider: "openai", name: "GPT-6.2 Sol", size: "mid",
    inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2,
    batchDiscount: 0.5, batchStacksWithCache: true, sourceUrl: OPENAI, checked: CHECKED },
  { id: "gpt-6.1-terra", provider: "openai", name: "GPT-6.1 Terra", size: "mid",
    inputPerM: 1, outputPerM: 5, cacheReadPerM: 0.05, cacheWritePerM: 1,
    batchDiscount: 0.5, batchStacksWithCache: true, sourceUrl: OPENAI, checked: CHECKED },
  { id: "gpt-6-luna", provider: "openai", name: "GPT-6 Luna", size: "small",
    inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.1,
    batchDiscount: 0.5, batchStacksWithCache: true, sourceUrl: OPENAI, checked: CHECKED },

  // Anthropic: explicit cache writes cost 1.25x input (5-minute TTL); Batch is 50% off.
  { id: "claude-fable-5-2", provider: "anthropic", name: "Claude Fable 5.2", size: "flagship",
    inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.2, cacheWritePerM: 10,
    batchDiscount: 0.5, batchStacksWithCache: true, sourceUrl: ANTHROPIC, checked: CHECKED },
  { id: "claude-opus-5-5", provider: "anthropic", name: "Claude Opus 5.5", size: "flagship",
    inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: 5,
    batchDiscount: 0.5, batchStacksWithCache: true, sourceUrl: ANTHROPIC, checked: CHECKED },
  { id: "claude-sonnet-5-5", provider: "anthropic", name: "Claude Sonnet 5.5", size: "mid",
    inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5,
    batchDiscount: 0.5, batchStacksWithCache: true, sourceUrl: ANTHROPIC, checked: CHECKED },
  { id: "claude-haiku-5-5", provider: "anthropic", name: "Claude Haiku 5.5", size: "small",
    inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125,
    batchDiscount: 0.5, batchStacksWithCache: true, sourceUrl: ANTHROPIC, checked: CHECKED,
    notes: "Price for prompts <=100K tokens; 5x higher above that." },

  // Google Gemini: context caching read price shown; hourly storage fee not modelled (see PRICING_SOURCES.md).
  { id: "gemini-3.1-pro-preview", provider: "google", name: "Gemini 3.1 Pro (preview)", size: "flagship",
    inputPerM: 2, outputPerM: 12, cacheReadPerM: 0.2, cacheWritePerM: 2,
    batchDiscount: 0.5, batchStacksWithCache: false, sourceUrl: GOOGLE, checked: CHECKED,
    notes: "Prompts <=200K tokens." },
  { id: "gemini-3.5-flash", provider: "google", name: "Gemini 3.5 Flash", size: "mid",
    inputPerM: 1.5, outputPerM: 9, cacheReadPerM: 0.15, cacheWritePerM: 1.5,
    batchDiscount: 0.5, batchStacksWithCache: true, sourceUrl: GOOGLE, checked: CHECKED },
  { id: "gemini-3.1-flash-lite", provider: "google", name: "Gemini 3.1 Flash-Lite", size: "small",
    inputPerM: 0.25, outputPerM: 1.5, cacheReadPerM: 0.025, cacheWritePerM: 0.25,
    batchDiscount: 0.5, batchStacksWithCache: true, sourceUrl: GOOGLE, checked: CHECKED },

  // Mistral: batch 50% off per mistral.ai/pricing; cached input listed only for Large 4.
  { id: "mistral-large-4", provider: "mistral", name: "Mistral Large 4", size: "flagship",
    inputPerM: 0.7, outputPerM: 2.1, cacheReadPerM: 0.07, cacheWritePerM: 0.7,
    batchDiscount: 0.5, batchStacksWithCache: false, sourceUrl: MISTRAL, checked: CHECKED },
  { id: "mistral-small-4", provider: "mistral", name: "Mistral Small 4", size: "mid",
    inputPerM: 0.15, outputPerM: 0.6, cacheReadPerM: null, cacheWritePerM: null,
    batchDiscount: 0.5, batchStacksWithCache: false, sourceUrl: MISTRAL, checked: CHECKED },
  { id: "ministral-3-3b", provider: "mistral", name: "Ministral 3 (3B)", size: "small",
    inputPerM: 0.1, outputPerM: 0.1, cacheReadPerM: null, cacheWritePerM: null,
    batchDiscount: 0.5, batchStacksWithCache: false, sourceUrl: MISTRAL, checked: CHECKED },

  // DeepSeek: peak-hour prices used (conservative); off-peak is 50% lower. No batch API.
  { id: "deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", size: "flagship",
    inputPerM: 1.32, outputPerM: 3.96, cacheReadPerM: 0.044, cacheWritePerM: 1.32,
    batchDiscount: 0, batchStacksWithCache: false, sourceUrl: DEEPSEEK, checked: CHECKED,
    notes: "Peak price; off-peak $0.66 / $1.98." },
  { id: "deepseek-flash", provider: "deepseek", name: "DeepSeek V4.1 Flash", size: "small",
    inputPerM: 0.3, outputPerM: 1.2, cacheReadPerM: 0.006, cacheWritePerM: 0.3,
    batchDiscount: 0, batchStacksWithCache: false, sourceUrl: DEEPSEEK, checked: CHECKED,
    notes: "Peak price; off-peak $0.15 / $0.60." },

  // Groq (open-weight gpt-oss): cached input 50% off; batch 50% off; the two do not stack.
  { id: "groq-gpt-oss-120b", provider: "groq", name: "gpt-oss-120b (Groq)", size: "flagship",
    inputPerM: 0.33, outputPerM: 0.71, cacheReadPerM: 0.165, cacheWritePerM: 0.33,
    batchDiscount: 0.5, batchStacksWithCache: false, sourceUrl: GROQ, checked: CHECKED },
  { id: "groq-gpt-oss-20b", provider: "groq", name: "gpt-oss-20b (Groq)", size: "small",
    inputPerM: 0.17, outputPerM: 0.36, cacheReadPerM: 0.085, cacheWritePerM: 0.17,
    batchDiscount: 0.5, batchStacksWithCache: false, sourceUrl: GROQ, checked: CHECKED },
];

export function getModel(id: string): ModelPrice | undefined {
  return MODELS.find((m) => m.id === id);
}
