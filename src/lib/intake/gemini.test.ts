import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { callGemini } from "./gemini";

const busy = () => new Response("high demand", { status: 503 });
const answer = () => Response.json({ candidates: [{ content: { parts: [{ text: "{}" }] } }] });

describe("Gemini call", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("retries when Gemini is overloaded, then succeeds", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(busy()).mockResolvedValueOnce(busy()).mockResolvedValueOnce(answer());
    vi.stubGlobal("fetch", fetchMock);
    const reply = callGemini("support bot", "key", "model");
    await vi.runAllTimersAsync();
    expect((await reply).text).toBe("{}");
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("gives up after two retries, and never retries other errors", async () => {
    const alwaysBusy = vi.fn(async () => busy());
    vi.stubGlobal("fetch", alwaysBusy);
    const failed = expect(callGemini("x", "key", "model")).rejects.toThrow("503");
    await vi.runAllTimersAsync();
    await failed;
    expect(alwaysBusy).toHaveBeenCalledTimes(3);

    const badRequest = vi.fn(async () => new Response("bad", { status: 400 }));
    vi.stubGlobal("fetch", badRequest);
    await expect(callGemini("x", "key", "model")).rejects.toThrow("400");
    expect(badRequest).toHaveBeenCalledTimes(1);
  });
});
