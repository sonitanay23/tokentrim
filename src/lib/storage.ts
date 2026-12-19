import { workloadSchema } from "./engine/schema";
import type { WorkloadLine } from "./engine/types";

const KEY = "tokentrim.workload.v1";

/** Saved form state, or null if there is none or it no longer passes the schema. */
export function loadWorkload(): WorkloadLine[] | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = workloadSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function saveWorkload(lines: WorkloadLine[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // Storage can be full or blocked (private mode). The form still works, it just won't persist.
  }
}

let counter = 0;
export function newLineId(): string {
  counter += 1;
  return `line-${Date.now().toString(36)}-${counter}`;
}

export const EXAMPLE_LINES: WorkloadLine[] = [
  {
    id: "example-chat",
    label: "Support chatbot",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 40_000,
    inputTokens: 3000,
    outputTokens: 400,
    task: "chat",
    quality: "good-enough",
    cachedPrefixShare: 0.7,
    batchableShare: 0,
  },
  {
    id: "example-tagging",
    label: "Nightly ticket tagging",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 200_000,
    inputTokens: 800,
    outputTokens: 30,
    task: "classification",
    quality: "good-enough",
    cachedPrefixShare: 0.5,
    batchableShare: 1,
  },
];
