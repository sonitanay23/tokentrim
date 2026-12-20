export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "codegen"
  | "rag"
  | "agentic";

/** What the user told us about quality: "must stay frontier", "good enough is fine", "cheapest that works". */
export type QualityNeed = "frontier" | "good-enough" | "cheapest";

/** 1 = frontier, 2 = strong, 3 = basic. null = not suitable for this task. */
export type Tier = 1 | 2 | 3;

export interface WorkloadLine {
  id: string;
  label?: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: QualityNeed;
  /** 0..1 share of input tokens that is a repeated prefix (system prompt, shared context). */
  cachedPrefixShare: number;
  /** 0..1 share of requests that can wait up to 24 hours. */
  batchableShare: number;
  /** Fields the AI intake guessed rather than read from the user's description. Cleared as the user edits them. */
  inferred?: InferableField[];
}

export type InferableField =
  | "modelId"
  | "requestsPerMonth"
  | "inputTokens"
  | "outputTokens"
  | "task"
  | "quality"
  | "cachedPrefixShare"
  | "batchableShare";

export type Lever = "downgrade" | "routing" | "caching" | "batch" | "committed";

export interface LeverStep {
  lever: Lever;
  /** Monthly cost after this lever is applied (USD). */
  costAfter: number;
  /** Monthly saving this lever adds on top of the previous steps (USD, never double counted). */
  saving: number;
  note: string;
}

export interface ModelOption {
  modelId: string;
  tier: Tier;
  monthlyListCost: number;
}

export interface LineResult {
  line: WorkloadLine;
  currentCost: number;
  recommendedModelId: string;
  routedModelId: string | null;
  steps: LeverStep[];
  optimisedCost: number;
  saving: number;
  reason: string;
  topOptions: ModelOption[];
}

export interface Report {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySaving: number;
  annualSaving: number;
  byLever: Record<Lever, number>;
  /** true when savings are small enough that we should say so honestly. */
  alreadyEfficient: boolean;
}
