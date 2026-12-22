import { LEAD_TIMEOUT_MS } from "./limits";
import type { Lead } from "./schema";

export interface LeadFigures {
  currentMonthly: number;
  monthlySaving: number;
}

/**
 * Saves a lead through Supabase's REST API. One insert doesn't justify a client library.
 * Runs on the server only: the secret key bypasses row-level security, and the table has
 * no public policies, so nobody can read leads with the browser-side key.
 */
export async function saveLead(lead: Lead, figures: LeadFigures, url: string, key: string): Promise<void> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    apikey: key,
    Prefer: "return=minimal",
  };
  // Older "service_role" keys are JWTs and must also go in the Authorization header.
  if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;

  const res = await fetch(`${new URL(url).origin}/rest/v1/leads`, {
    method: "POST",
    headers,
    signal: AbortSignal.timeout(LEAD_TIMEOUT_MS),
    body: JSON.stringify({
      email: lead.email,
      company: lead.company ?? null,
      role: lead.role ?? null,
      spend_band: lead.spendBand ?? null,
      kind: lead.kind,
      wants_call: lead.wantsCall,
      report_token: lead.token,
      current_monthly_usd: Math.round(figures.currentMonthly * 100) / 100,
      monthly_saving_usd: Math.round(figures.monthlySaving * 100) / 100,
    }),
  });
  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 300);
    throw new Error(`Supabase returned ${res.status}: ${detail}`);
  }
}
