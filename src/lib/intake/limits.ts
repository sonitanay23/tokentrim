/** Longest description we accept. Keeps every LLM call small and cheap. */
export const MAX_INPUT_CHARS = 2000;

/** Hard cap on the LLM's answer length. */
export const MAX_OUTPUT_TOKENS = 2048;

/** Per-IP rate limit on the intake endpoint. */
export const RATE_LIMIT = { requests: 5, windowMs: 10 * 60 * 1000 };

/**
 * Our own daily spend cap on the LLM key, in USD. Set well below the brief's $5 so
 * that even several server instances (each with its own counter) stay under $5.
 */
export const DAILY_SPEND_CAP_USD = 1;

/** How long we wait for the LLM before falling back to the manual form. */
export const LLM_TIMEOUT_MS = 15_000;

/** Waits before trying again when the LLM says it's overloaded (503). Two retries at most. */
export const OVERLOAD_RETRY_DELAYS_MS = [700, 2000];

/** Model used for intake. Cheap and fast: this is extraction, not reasoning. */
export const INTAKE_MODEL_ID = "gemini-3.1-flash-lite";
