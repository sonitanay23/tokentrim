import { MODELS, getModel } from "../pricing/models";
import type { ModelPrice } from "../pricing/types";
import {
  BIG_SAVING_USD,
  CACHE_MISS_RATE,
  COMMITTED_DISCOUNT,
  ROUTE_SHARE,
  SMALL_SAVING_USD,
} from "./assumptions";
import { meetsQuality, tierFor } from "./tiers";
import type { Lever, LeverStep, LineResult, ModelOption, Report, Tier, WorkloadLine } from "./types";

const PER_M = 1_000_000;

/** Which levers are switched on when pricing a slice of traffic. */
interface Levers {
  caching: boolean;
  batch: boolean;
}

/** Cost of one request's input tokens, with or without prompt caching. */
function inputCostPerRequest(m: ModelPrice, line: WorkloadLine, useCache: boolean): number {
  const plain = (line.inputTokens * m.inputPerM) / PER_M;
  if (!useCache || m.cacheReadPerM === null || line.cachedPrefixShare <= 0) return plain;
  const prefix = line.inputTokens * line.cachedPrefixShare;
  const rest = line.inputTokens - prefix;
  const writePrice = m.cacheWritePerM ?? m.inputPerM;
  const prefixPrice = (1 - CACHE_MISS_RATE) * m.cacheReadPerM + CACHE_MISS_RATE * writePrice;
  return (rest * m.inputPerM + prefix * prefixPrice) / PER_M;
}

/**
 * Monthly cost of sending `requests` requests from this line to model `m`.
 * Batch is applied only to the batchable share. When a provider's batch discount
 * does not stack with caching, each batched request takes whichever of the two is
 * cheaper, never both.
 */
export function sliceCost(m: ModelPrice, line: WorkloadLine, requests: number, levers: Levers): number {
  const output = (line.outputTokens * m.outputPerM) / PER_M;
  const cachedIn = inputCostPerRequest(m, line, levers.caching);
  const normalPerReq = cachedIn + output;

  const canBatch = levers.batch && m.batchDiscount > 0 && line.batchableShare > 0;
  if (!canBatch) return requests * normalPerReq;

  const plainIn = inputCostPerRequest(m, line, false);
  const batchPerReq = m.batchStacksWithCache
    ? normalPerReq * (1 - m.batchDiscount)
    : Math.min(normalPerReq, (plainIn + output) * (1 - m.batchDiscount));

  const batched = requests * line.batchableShare;
  return (requests - batched) * normalPerReq + batched * batchPerReq;
}

/** List cost with no levers: what a team pays today if they use none of the discounts. */
export function listCost(m: ModelPrice, line: WorkloadLine): number {
  return sliceCost(m, line, line.requestsPerMonth, { caching: false, batch: false });
}

function mustGetModel(id: string): ModelPrice {
  const m = getModel(id);
  if (!m) throw new Error(`Unknown model: ${id}`);
  return m;
}

/**
 * Models that meet the quality need for this task, cheapest first by list cost.
 * On a tie, the user's current provider wins, because switching inside it is less work.
 */
export function eligibleModels(line: WorkloadLine): ModelOption[] {
  const provider = getModel(line.modelId)?.provider;
  const isOther = (o: ModelOption) => Number(getModel(o.modelId)?.provider !== provider);
  const sameProviderFirst = (a: ModelOption, b: ModelOption) => isOther(a) - isOther(b);
  return MODELS.filter((m) => meetsQuality(m.id, line.task, line.quality))
    .map((m) => ({ modelId: m.id, tier: tierFor(m.id, line.task) as Tier, monthlyListCost: listCost(m, line) }))
    .sort((a, b) => a.monthlyListCost - b.monthlyListCost || sameProviderFirst(a, b));
}

/**
 * Analyse one workload line. Levers are applied in a fixed order, and each lever's
 * saving is the drop in cost from the previous step, so savings add up exactly to
 * (current cost - optimised cost) and nothing is counted twice:
 *
 * 1. Downgrade: pick the cheapest model that meets the quality need. Done first
 *    because every other lever depends on which model you are on.
 * 2. Routing: send the "easy" share of requests to a cheaper strong model.
 * 3. Caching: price the repeated prefix at cache rates on the models chosen above
 *    (caching on a model we just told you to leave is not a real saving).
 * 4. Batch: discount the share of traffic that can wait, without stacking where
 *    the provider doesn't allow it.
 * 5. Committed capacity: Meterline's flat 20% off whatever is left.
 */
export function analyseLine(line: WorkloadLine): LineResult {
  const current = mustGetModel(line.modelId);
  const currentCost = listCost(current, line);
  const options = eligibleModels(line);

  // 1. Downgrade (never to a more expensive model).
  const cheapest = options[0];
  const target =
    cheapest && cheapest.monthlyListCost < currentCost ? mustGetModel(cheapest.modelId) : current;

  // 2. Routing: cheapest tier-2-or-better model for this task, if it's cheaper than the target.
  const share = line.quality === "cheapest" ? 0 : ROUTE_SHARE[line.task];
  let routed: ModelPrice | null = null;
  if (share > 0) {
    const candidate = MODELS.filter((m) => {
      const t = tierFor(m.id, line.task);
      return t !== null && t <= 2;
    }).sort((a, b) => listCost(a, line) - listCost(b, line))[0];
    if (candidate && listCost(candidate, line) < listCost(target, line)) routed = candidate;
  }

  const total = (levers: Levers, withRouting: boolean): number => {
    const routedReq = withRouting && routed ? line.requestsPerMonth * share : 0;
    const mainReq = line.requestsPerMonth - routedReq;
    return (
      sliceCost(target, line, mainReq, levers) +
      (routed && routedReq > 0 ? sliceCost(routed, line, routedReq, levers) : 0)
    );
  };

  const afterDowngrade = total({ caching: false, batch: false }, false);
  const afterRouting = total({ caching: false, batch: false }, true);
  const afterCaching = total({ caching: true, batch: false }, true);
  const afterBatch = total({ caching: true, batch: true }, true);
  const afterCommitted = afterBatch * (1 - COMMITTED_DISCOUNT);

  const pct = (n: number) => `${Math.round(n * 100)}%`;
  const raw: [Lever, number, string][] = [
    ["downgrade", afterDowngrade, target.id === current.id ? `Staying on ${current.name}` : `Switch to ${target.name}`],
    ["routing", afterRouting, routed ? `Route ${pct(share)} of easy requests to ${routed.name}` : "No routing"],
    ["caching", afterCaching, `Cache the ${pct(line.cachedPrefixShare)} repeated prefix`],
    ["batch", afterBatch, `Batch the ${pct(line.batchableShare)} of requests that can wait`],
    ["committed", afterCommitted, `Meterline committed capacity, ${pct(COMMITTED_DISCOUNT)} off list (assumed)`],
  ];

  let prev = currentCost;
  const steps: LeverStep[] = raw.map(([lever, costAfter, note]) => {
    const step = { lever, costAfter, saving: prev - costAfter, note };
    prev = costAfter;
    return step;
  });

  const reason =
    target.id === current.id
      ? `${current.name} is already the cheapest model that meets "${line.quality}" for ${line.task}.`
      : `${target.name} meets "${line.quality}" for ${line.task} at ${Math.round((afterDowngrade / currentCost) * 100)}% of the cost of ${current.name}.`;

  return {
    line,
    currentCost,
    recommendedModelId: target.id,
    routedModelId: routed?.id ?? null,
    steps,
    optimisedCost: afterCommitted,
    saving: currentCost - afterCommitted,
    reason,
    topOptions: options.slice(0, 3),
  };
}

export function analyseWorkload(lines: WorkloadLine[]): Report {
  const results = lines.map(analyseLine);
  const currentMonthly = results.reduce((s, r) => s + r.currentCost, 0);
  const optimisedMonthly = results.reduce((s, r) => s + r.optimisedCost, 0);
  const byLever: Record<Lever, number> = { downgrade: 0, routing: 0, caching: 0, batch: 0, committed: 0 };
  for (const r of results) for (const s of r.steps) byLever[s.lever] += s.saving;
  const monthlySaving = currentMonthly - optimisedMonthly;
  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    monthlySaving,
    annualSaving: monthlySaving * 12,
    byLever,
    alreadyEfficient: monthlySaving < SMALL_SAVING_USD,
  };
}

export function wantsSalesCall(report: Report): boolean {
  return report.monthlySaving > BIG_SAVING_USD;
}
