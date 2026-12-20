import { describe, expect, it } from "vitest";
import { parseIntakeResponse } from "./parse";

const id = (i: number) => `t-${i}`;
const good = {
  label: "Support bot",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 160000,
  inputTokens: 3500,
  outputTokens: 300,
  task: "chat",
  quality: "good-enough",
  cachedPrefixShare: 0.7,
  batchableShare: 0,
  inferred: ["inputTokens", "outputTokens", "quality"],
};

describe("LLM intake validation", () => {
  it("accepts a valid answer and keeps the inferred fields", () => {
    const r = parseIntakeResponse(JSON.stringify({ lines: [good] }), id);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.lines).toHaveLength(1);
    expect(r.lines[0].id).toBe("t-0");
    expect(r.lines[0].inferred).toEqual(["inputTokens", "outputTokens", "quality"]);
  });

  it("rejects text that isn't JSON", () => {
    const r = parseIntakeResponse("Sure! Here's your workload: support bot on GPT", id);
    expect(r).toEqual({ ok: false, error: "The AI's answer wasn't valid JSON." });
  });

  it("strips ```json fences that some models add", () => {
    const r = parseIntakeResponse("```json\n" + JSON.stringify({ lines: [good] }) + "\n```", id);
    expect(r.ok).toBe(true);
  });

  it("drops a line with a made-up model or impossible numbers, keeps the rest", () => {
    const bad1 = { ...good, modelId: "gpt-4o" };
    const bad2 = { ...good, cachedPrefixShare: 70 }; // percent instead of a share
    const r = parseIntakeResponse(JSON.stringify({ lines: [bad1, good, bad2] }), id);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.lines).toHaveLength(1);
    expect(r.dropped).toBe(2);
  });

  it("fails with the model's note when nothing usable came back", () => {
    const r = parseIntakeResponse(JSON.stringify({ lines: [], notes: "No LLM usage was described." }), id);
    expect(r).toEqual({ ok: false, error: "No LLM usage was described." });
  });

  it("rejects an answer with the wrong shape", () => {
    const r = parseIntakeResponse(JSON.stringify({ workloads: [good] }), id);
    expect(r.ok).toBe(false);
  });
});
