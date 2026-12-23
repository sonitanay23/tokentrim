import { describe, expect, it } from "vitest";
import { MODELS, getModel } from "../pricing/models";
import { COMMITTED_DISCOUNT } from "./assumptions";
import { analyseLine, analyseWorkload, listCost, sliceCost } from "./engine";
import { tierFor } from "./tiers";
import type { WorkloadLine } from "./types";

const line = (over: Partial<WorkloadLine>): WorkloadLine => ({
  id: "l1",
  modelId: "claude-sonnet-5-6",
  requestsPerMonth: 1000,
  inputTokens: 1000,
  outputTokens: 500,
  task: "chat",
  quality: "good-enough",
  cachedPrefixShare: 0,
  batchableShare: 0,
  ...over,
});

const model = (id: string) => {
  const m = getModel(id);
  if (!m) throw new Error(id);
  return m;
};

describe("cost engine", () => {
  it("computes current monthly cost from per-token list prices", () => {
    // 1,000 requests x (1,000 in x $2/M + 500 out x $10/M) = $7.00
    expect(listCost(model("claude-sonnet-5-6"), line({}))).toBeCloseTo(7, 6);
  });

  it("only recommends models that meet the quality need", () => {
    const frontier = analyseLine(line({ modelId: "gpt-6.3-astra", quality: "frontier" }));
    expect(tierFor(frontier.recommendedModelId, "chat")).toBe(1);

    const cheapest = analyseLine(line({ modelId: "gpt-6.3-astra", task: "classification", quality: "cheapest" }));
    for (const o of cheapest.topOptions) {
      expect(listCost(model(cheapest.recommendedModelId), cheapest.line)).toBeLessThanOrEqual(o.monthlyListCost);
    }
  });

  it("breaks a price tie in favour of the current provider", () => {
    // GPT-6 Luna and Claude Haiku 5.5 have identical prices.
    const from = (modelId: string) =>
      analyseLine(line({ modelId, task: "classification", outputTokens: 10 })).recommendedModelId;
    expect(from("claude-opus-5-6")).toBe("claude-haiku-5-5");
    expect(from("gpt-6.3-astra")).toBe("gpt-6-luna");
  });

  it("rates every priced model and rejects weak models for agent work", () => {
    for (const m of MODELS) expect(tierFor(m.id, "classification"), m.id).not.toBeNull();
    expect(tierFor("groq-gpt-oss-20b", "agentic")).toBeNull();
    expect(tierFor("gpt-6.3-astra", "agentic")).toBe(1);
  });

  it("never recommends a model that costs more than the current one", () => {
    // Ministral 3B isn't rated for agentic work, but every model that is costs more.
    // We keep the user where they are rather than upsell them.
    const r = analyseLine(line({ modelId: "ministral-3-3b", task: "agentic" }));
    expect(r.recommendedModelId).toBe("ministral-3-3b");
    expect(r.optimisedCost).toBeLessThanOrEqual(r.currentCost);
  });

  it("does not double count: caching is priced on the new model and savings add up exactly", () => {
    const l = line({
      modelId: "claude-opus-5-6",
      task: "classification", // no routing, so downgrade + caching are isolated
      requestsPerMonth: 200_000,
      cachedPrefixShare: 0.6,
      batchableShare: 0.3,
    });
    const r = analyseLine(l);
    const target = model(r.recommendedModelId);
    const current = model(l.modelId);
    expect(target.id).not.toBe(current.id);

    const caching = r.steps.find((s) => s.lever === "caching")!.saving;
    const off = { caching: false, batch: false };
    const on = { caching: true, batch: false };
    const onTarget = sliceCost(target, l, l.requestsPerMonth, off) - sliceCost(target, l, l.requestsPerMonth, on);
    const onCurrent = sliceCost(current, l, l.requestsPerMonth, off) - sliceCost(current, l, l.requestsPerMonth, on);

    expect(caching).toBeCloseTo(onTarget, 6);
    expect(caching).toBeLessThan(onCurrent); // the bigger "saving" on the old model is not counted

    const sum = r.steps.reduce((s, x) => s + x.saving, 0);
    expect(sum).toBeCloseTo(r.currentCost - r.optimisedCost, 6);
  });

  it("applies the batch discount only to the share of traffic that can wait", () => {
    // Ministral 3B is already the cheapest option here, so only batch and committed apply.
    const r = analyseLine(
      line({ modelId: "ministral-3-3b", task: "classification", quality: "cheapest", requestsPerMonth: 1_000_000, outputTokens: 100, batchableShare: 0.4 }),
    );
    expect(r.recommendedModelId).toBe("ministral-3-3b");
    expect(r.currentCost).toBeCloseTo(110, 6); // 1M x (1,000 x $0.10 + 100 x $0.10) / 1M
    expect(r.steps.find((s) => s.lever === "batch")!.saving).toBeCloseTo(22, 6); // 40% of traffic x 50% off
  });

  it("does not stack batch and caching where the provider doesn't allow it", () => {
    const groq = model("groq-gpt-oss-20b");
    const l = line({ modelId: groq.id, outputTokens: 100, cachedPrefixShare: 0.5, batchableShare: 1 });
    const perReq = sliceCost(groq, l, 1, { caching: true, batch: true });
    // Plain batched price (0.17 x 1000 + 0.36 x 100) x 50% = $103 per 1M requests beats
    // cached unbatched ($165.6). Stacking both would wrongly give $82.8.
    expect(perReq * 1e6).toBeCloseTo(103, 6);
  });

  it("applies Meterline's committed discount last, on what is left", () => {
    const r = analyseLine(line({ modelId: "gpt-6.2-sol", requestsPerMonth: 50_000, cachedPrefixShare: 0.4, batchableShare: 0.2 }));
    const batch = r.steps.find((s) => s.lever === "batch")!;
    const committed = r.steps.find((s) => s.lever === "committed")!;
    expect(committed.saving).toBeCloseTo(batch.costAfter * COMMITTED_DISCOUNT, 6);
    expect(r.optimisedCost).toBeCloseTo(batch.costAfter * (1 - COMMITTED_DISCOUNT), 6);
  });

  it("flags small workloads as already efficient instead of inventing savings", () => {
    const report = analyseWorkload([
      line({ modelId: "ministral-3-3b", task: "classification", quality: "cheapest", requestsPerMonth: 100 }),
    ]);
    expect(report.alreadyEfficient).toBe(true);
    expect(report.lines[0].recommendedModelId).toBe("ministral-3-3b");
  });

  it("totals the report across lines and annualises the saving", () => {
    const report = analyseWorkload([
      line({ id: "a", modelId: "gpt-6.3-astra", requestsPerMonth: 40_000, cachedPrefixShare: 0.7 }),
      line({ id: "b", modelId: "claude-opus-5-6", task: "classification", requestsPerMonth: 200_000, batchableShare: 1 }),
    ]);
    const lever = Object.values(report.byLever).reduce((s, v) => s + v, 0);
    expect(lever).toBeCloseTo(report.monthlySaving, 6);
    expect(report.annualSaving).toBeCloseTo(report.monthlySaving * 12, 6);
    expect(report.alreadyEfficient).toBe(false);
  });
});
