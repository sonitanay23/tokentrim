import { describe, expect, it } from "vitest";
import { EXAMPLE_LINES } from "./storage";
import { decodeReport, encodeReport } from "./share";

describe("share links", () => {
  it("round-trips a workload and drops free-text labels", () => {
    const back = decodeReport(encodeReport(EXAMPLE_LINES));
    expect(back).not.toBeNull();
    expect(back!.map((l) => l.modelId)).toEqual(EXAMPLE_LINES.map((l) => l.modelId));
    expect(back!.map((l) => l.requestsPerMonth)).toEqual(EXAMPLE_LINES.map((l) => l.requestsPerMonth));
    expect(back!.every((l) => l.label === undefined)).toBe(true);
  });

  it("rejects a tampered or broken link", () => {
    expect(decodeReport("not-a-real-report")).toBeNull();
    const evil = btoa(JSON.stringify([["gpt-4o", 1, 1, 1, "chat", "good-enough", 0, 0]]));
    expect(decodeReport(evil)).toBeNull();
  });
});
