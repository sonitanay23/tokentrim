import { NextResponse } from "next/server";
import { analyseWorkload } from "@/lib/engine/engine";
import { clientIp } from "@/lib/http";
import { RateLimiter } from "@/lib/intake/guard";
import { buildLeadEmail, sendEmail } from "@/lib/leads/email";
import { DAILY_EMAIL_CAP, LEAD_RATE_LIMIT, MAX_LEAD_BODY_CHARS } from "@/lib/leads/limits";
import { leadSchema } from "@/lib/leads/schema";
import { saveLead } from "@/lib/leads/store";
import { decodeReport } from "@/lib/share";
import { SITE_URL } from "@/lib/site";

const limiter = new RateLimiter(LEAD_RATE_LIMIT.requests, LEAD_RATE_LIMIT.windowMs);
const emailCap = new RateLimiter(DAILY_EMAIL_CAP, 24 * 60 * 60 * 1000);

const fail = (status: number, error: string) => NextResponse.json({ error }, { status });
const message = (err: unknown) => (err instanceof Error ? err.message : err);

export async function POST(req: Request) {
  if (!limiter.allow(clientIp(req))) {
    return fail(429, "Too many tries in the last few minutes. Please wait a bit and try again.");
  }

  let body: unknown;
  try {
    const raw = await req.text();
    if (raw.length > MAX_LEAD_BODY_CHARS) return fail(413, "That's too much text. Please shorten it.");
    body = JSON.parse(raw);
  } catch {
    return fail(400, "We couldn't read that request.");
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    const badEmail = parsed.error.issues.some((i) => i.path[0] === "email");
    return fail(400, badEmail ? "That email address doesn't look right." : "Some details weren't valid. Please check the form.");
  }
  const lead = parsed.data;

  // A bot filled the hidden field. Answer as if it worked, so it has nothing to learn from.
  if (lead.website) return NextResponse.json({ ok: true, emailed: true });

  // Recalculate on the server: never trust savings figures sent by the browser.
  const lines = decodeReport(lead.token);
  if (!lines) return fail(400, "We couldn't read that report. Please recalculate and try again.");
  const report = analyseWorkload(lines);

  const { SUPABASE_URL, SUPABASE_SECRET_KEY, RESEND_API_KEY, EMAIL_FROM } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
    return fail(503, "Saving is switched off right now. You can still use the share link.");
  }
  try {
    await saveLead(lead, report, SUPABASE_URL, SUPABASE_SECRET_KEY);
  } catch (err) {
    console.error("[lead] save failed:", message(err));
    return fail(502, "We couldn't save that. Please try again, or use the share link.");
  }

  // The lead is safe now, so an email problem is reported to the user but isn't a failure.
  let emailed = false;
  if (RESEND_API_KEY && EMAIL_FROM && emailCap.allow("all")) {
    try {
      await sendEmail(lead.email, EMAIL_FROM, buildLeadEmail(lead, report, `${SITE_URL}/r/${lead.token}`), RESEND_API_KEY);
      emailed = true;
    } catch (err) {
      console.error("[lead] email failed:", message(err));
    }
  }
  return NextResponse.json({ ok: true, emailed });
}
