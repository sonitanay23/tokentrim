import { afterEach, describe, expect, it, vi } from "vitest";
import { readSecret, safeErrorMessage } from "./secrets";

describe("secrets", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("removes line breaks and spaces picked up when pasting a key", () => {
    vi.stubEnv("TEST_KEY", " sb_secret_abc\n  def \n");
    expect(readSecret("TEST_KEY")).toBe("sb_secret_abcdef");
    vi.stubEnv("TEST_KEY", "  ");
    expect(readSecret("TEST_KEY")).toBeUndefined();
  });

  it("hides keys in error messages before they are logged", () => {
    const err = new Error('"key-123" is an invalid header value');
    expect(safeErrorMessage(err, ["key-123", undefined])).toBe('"[secret]" is an invalid header value');
  });
});
