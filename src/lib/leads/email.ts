import type { Report } from "../engine/types";
import { usd } from "../format";
import { LEAD_TIMEOUT_MS } from "./limits";
import type { Lead } from "./schema";

export interface EmailContent {
  subject: string;
  text: string;
  html: string;
}

/**
 * Builds the email. It contains only our own words and numbers we calculated, never
 * anything typed into the form, so the form can't be used to send someone a message.
 */
export function buildLeadEmail(lead: Pick<Lead, "kind" | "wantsCall">, report: Report, reportUrl: string): EmailContent {
  const isAlert = lead.kind === "price-alert";
  const subject = isAlert
    ? "You're on the price-drop list for your LLM stack"
    : report.alreadyEfficient
      ? "Your Shrinkray report: you're already running lean"
      : `Your Shrinkray report: ${usd(report.annualSaving)} a year to save`;

  const paragraphs = [
    isAlert
      ? "Your setup is already efficient, so there's nothing worth changing today. We've saved it, and we'll email you if a price drop changes that."
      : report.alreadyEfficient
        ? "We found less than $50 a month to save, so your setup is already in good shape."
        : `You spend about ${usd(report.currentMonthly)} a month today. With the changes in your report, that could be ${usd(report.optimisedMonthly)}.`,
    ...(lead.wantsCall ? ["You asked for a call with Meterline. Someone will reply to this address to find a time."] : []),
  ];
  const footer = "You got this because someone entered this address on Shrinkray. If that wasn't you, you can ignore it. These figures are estimates from public list prices, not a quote.";

  return {
    subject,
    text: [...paragraphs, `Open your report: ${reportUrl}`, footer].join("\n\n"),
    html: `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#18181b;font-size:16px;line-height:1.5">
<p style="font-size:20px;font-weight:800;margin:0 0 16px">shrinkray</p>
${paragraphs.map((p) => `<p>${p}</p>`).join("\n")}
<p style="margin:24px 0"><a href="${reportUrl}" style="background:#18181b;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600">Open your report</a></p>
<p style="font-size:13px;color:#52525b">${footer}</p>
</div>`,
  };
}

export async function sendEmail(to: string, from: string, content: EmailContent, apiKey: string): Promise<void> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    signal: AbortSignal.timeout(LEAD_TIMEOUT_MS),
    body: JSON.stringify({ from, to: [to], ...content }),
  });
  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 300);
    throw new Error(`Resend returned ${res.status}: ${detail}`);
  }
}
