import { afterEach, describe, expect, it, vi } from "vitest";
import { analyseWorkload } from "../engine/engine";
import type { WorkloadLine } from "../engine/types";
import { encodeReport } from "../share";
import { buildLeadEmail } from "./email";
import { leadSchema } from "./schema";

const line: WorkloadLine = {
  id: "a",
  label: "Acme support bot",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 100_000,
  inputTokens: 3000,
  outputTokens: 400,
  task: "chat",
  quality: "good-enough",
  cachedPrefixShare: 0.5,
  batchableShare: 0,
};
const token = encodeReport([line]);
const base = { email: "Dev@Example.com ", kind: "report", token };

describe("lead form validation", () => {
  it("cleans the email and treats blank optional fields as missing", () => {
    const r = leadSchema.parse({ ...base, company: "", role: " ", spendBand: "" });
    expect(r.email).toBe("dev@example.com");
    expect([r.company, r.role, r.spendBand]).toEqual([undefined, undefined, undefined]);
  });

  it("rejects a bad email, an unknown spend band and over-long text", () => {
    expect(leadSchema.safeParse({ ...base, email: "nope" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...base, spendBand: "loads" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...base, company: "x".repeat(101) }).success).toBe(false);
  });
});

describe("report email", () => {
  it("links to the report and shows the calculated saving", () => {
    const report = analyseWorkload([line]);
    const mail = buildLeadEmail({ kind: "report", wantsCall: false }, report, "https://example.com/r/abc");
    expect(mail.subject).toMatch(/\$[\d,]+ a year/);
    expect(mail.text).toContain("https://example.com/r/abc");
    expect(mail.html).toContain('href="https://example.com/r/abc"');
  });
});

describe("POST /api/lead", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.resetModules();
  });

  async function setup(reply: (url: string) => Response) {
    vi.resetModules(); // fresh rate limiter for every test
    vi.stubEnv("SUPABASE_URL", "https://db.example.com");
    vi.stubEnv("SUPABASE_SECRET_KEY", "sb_secret_test");
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("EMAIL_FROM", "Shrinkray <reports@example.com>");
    const fetchMock = vi.fn(async (url: string | URL, init?: RequestInit) => {
      void init;
      return reply(String(url));
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { POST } = await import("@/app/api/lead/route");
    const post = (body: unknown) =>
      POST(new Request("https://x.test/api/lead", { method: "POST", body: JSON.stringify(body) }));
    return { fetchMock, post };
  }

  it("saves the lead with server-calculated savings, then sends the email", async () => {
    const { fetchMock, post } = await setup(() => new Response(null, { status: 201 }));
    const res = await post({ ...base, monthlySaving: 999_999 });
    expect(await res.json()).toEqual({ ok: true, emailed: true });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const saved = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(saved.monthly_saving_usd).toBeCloseTo(analyseWorkload([line]).monthlySaving, 2);
  });

  it("keeps the lead and says so when only the email fails", async () => {
    const { post } = await setup((url) => new Response(null, { status: url.includes("resend") ? 403 : 201 }));
    const res = await post(base);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, emailed: false });
  });

  it("ignores bots that fill the hidden field", async () => {
    const { fetchMock, post } = await setup(() => new Response(null, { status: 201 }));
    expect((await post({ ...base, website: "http://spam.example" })).status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rate limits repeated submissions from one IP", async () => {
    const { post } = await setup(() => new Response(null, { status: 201 }));
    for (let i = 0; i < 5; i++) expect((await post(base)).status).toBe(200);
    expect((await post(base)).status).toBe(429);
  });
});
