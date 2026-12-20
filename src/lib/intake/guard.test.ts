import { describe, expect, it } from "vitest";
import { DailySpendCap, RateLimiter } from "./guard";

describe("abuse protection", () => {
  it("rate limits each IP separately and frees up after the window", () => {
    const rl = new RateLimiter(2, 1000);
    expect(rl.allow("a", 0)).toBe(true);
    expect(rl.allow("a", 10)).toBe(true);
    expect(rl.allow("a", 20)).toBe(false);
    expect(rl.allow("b", 20)).toBe(true);
    expect(rl.allow("a", 1500)).toBe(true);
  });

  it("stops LLM calls once the daily budget is used, and resets the next UTC day", () => {
    const cap = new DailySpendCap(1);
    const day1 = Date.UTC(2026, 11, 20, 10);
    cap.record(0.9, day1);
    expect(cap.canSpend(0.05, day1)).toBe(true);
    expect(cap.canSpend(0.2, day1)).toBe(false);
    expect(cap.canSpend(0.2, Date.UTC(2026, 11, 21, 0, 1))).toBe(true);
  });
});
