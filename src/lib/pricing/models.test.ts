import { describe, expect, it } from "vitest";
import { MODELS, getModel } from "./models";

describe("pricing table", () => {
  it("covers at least six providers", () => {
    expect(new Set(MODELS.map((m) => m.provider)).size).toBeGreaterThanOrEqual(6);
  });

  it("has unique model ids", () => {
    const ids = MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("gives every provider a flagship and a small model", () => {
    for (const p of new Set(MODELS.map((m) => m.provider))) {
      const sizes = MODELS.filter((m) => m.provider === p).map((m) => m.size);
      expect(sizes, p).toContain("flagship");
      expect(sizes, p).toContain("small");
    }
  });

  it("has positive prices, cheaper cache reads, a source URL and a date", () => {
    for (const m of MODELS) {
      expect(m.inputPerM, m.id).toBeGreaterThan(0);
      expect(m.outputPerM, m.id).toBeGreaterThan(0);
      if (m.cacheReadPerM !== null) expect(m.cacheReadPerM, m.id).toBeLessThan(m.inputPerM);
      expect(m.batchDiscount, m.id).toBeGreaterThanOrEqual(0);
      expect(m.batchDiscount, m.id).toBeLessThan(1);
      expect(m.sourceUrl, m.id).toMatch(/^https:\/\//);
      expect(m.checked, m.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("looks models up by id", () => {
    expect(getModel("claude-sonnet-5-5")?.provider).toBe("anthropic");
    expect(getModel("not-a-model")).toBeUndefined();
  });
});
