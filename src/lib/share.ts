import { workloadSchema } from "./engine/schema";
import type { WorkloadLine } from "./engine/types";

/**
 * Public share links carry the workload itself, compressed into the URL, so a shared
 * report needs no database and can never contain an email or company name.
 * Free-text labels are dropped too, in case someone typed their company into one.
 */
type Packed = [string, number, number, number, string, string, number, number];

const toB64Url = (s: string) =>
  btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64Url = (s: string) =>
  decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));

export function encodeReport(lines: WorkloadLine[]): string {
  const packed: Packed[] = lines.map((l) => [
    l.modelId,
    l.requestsPerMonth,
    l.inputTokens,
    l.outputTokens,
    l.task,
    l.quality,
    Math.round(l.cachedPrefixShare * 100),
    Math.round(l.batchableShare * 100),
  ]);
  return toB64Url(JSON.stringify(packed));
}

/** Returns validated workload lines, or null for a broken or tampered link. */
export function decodeReport(token: string): WorkloadLine[] | null {
  try {
    const packed: unknown = JSON.parse(fromB64Url(token));
    if (!Array.isArray(packed)) return null;
    const lines = packed.map((p, i) => {
      const [modelId, requestsPerMonth, inputTokens, outputTokens, task, quality, prefix, batch] = p as Packed;
      return {
        id: `shared-${i}`,
        modelId,
        requestsPerMonth,
        inputTokens,
        outputTokens,
        task,
        quality,
        cachedPrefixShare: Number(prefix) / 100,
        batchableShare: Number(batch) / 100,
      };
    });
    const parsed = workloadSchema.safeParse(lines);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
