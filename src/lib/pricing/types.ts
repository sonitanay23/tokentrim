export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

/** Where a model sits inside its own provider's lineup (not a quality claim across providers). */
export type SizeClass = "flagship" | "mid" | "small";

/** All prices are USD per 1M tokens, list price, standard (non-priority) tier. */
export interface ModelPrice {
  id: string;
  provider: ProviderId;
  name: string;
  size: SizeClass;
  inputPerM: number;
  outputPerM: number;
  /** Price of a cached input token on read. null = provider has no prompt caching for this model. */
  cacheReadPerM: number | null;
  /** Price of writing the prefix into the cache. Equals inputPerM when caching is automatic. */
  cacheWritePerM: number | null;
  /** Fraction taken off list price for async/batch requests (0.5 = 50% off). 0 = no batch API. */
  batchDiscount: number;
  /** Whether the batch discount also applies on top of cached-input pricing. */
  batchStacksWithCache: boolean;
  sourceUrl: string;
  /** Date (YYYY-MM-DD) the price was read from sourceUrl. */
  checked: string;
  notes?: string;
}
