import { z } from "zod";
import { getModel } from "../pricing/models";

export const TASKS = ["chat", "classification", "summarisation", "codegen", "rag", "agentic"] as const;
export const QUALITIES = ["frontier", "good-enough", "cheapest"] as const;
export const INFERABLE_FIELDS = [
  "modelId",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "task",
  "quality",
  "cachedPrefixShare",
  "batchableShare",
] as const;

/** One workload line, validated. Used for saved form state now, and for LLM output in the intake later. */
export const workloadLineSchema = z.object({
  id: z.string().min(1),
  label: z.string().max(80).optional(),
  modelId: z.string().refine((id) => getModel(id) !== undefined, "Unknown model"),
  requestsPerMonth: z.number().int().min(0).max(10_000_000_000),
  inputTokens: z.number().int().min(0).max(2_000_000),
  outputTokens: z.number().int().min(0).max(200_000),
  task: z.enum(TASKS),
  quality: z.enum(QUALITIES),
  cachedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
  inferred: z.array(z.enum(INFERABLE_FIELDS)).optional(),
});

export const workloadSchema = z.array(workloadLineSchema).min(1).max(10);
