"use client";

import { useState } from "react";
import { BIG_SAVING_USD } from "@/lib/engine/assumptions";
import type { Report, WorkloadLine } from "@/lib/engine/types";
import { SPEND_BAND_LABEL, SPEND_BANDS } from "@/lib/leads/schema";
import { encodeReport } from "@/lib/share";

const input =
  "mt-1 block w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-base text-zinc-50 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30";
const label = "block text-sm font-medium text-zinc-200";

type Status = { state: "idle" | "busy" } | { state: "done"; emailed: boolean } | { state: "error"; message: string };

/** Shown only after the results: saves the report, or signs a lean setup up for price-drop alerts. */
export function LeadForm({ lines, report }: { lines: WorkloadLine[]; report: Report }) {
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const isAlert = report.alreadyEfficient;
  const offerCall = report.monthlySaving > BIG_SAVING_USD;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setStatus({ state: "busy" });
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.get("email"),
          company: data.get("company"),
          role: data.get("role"),
          spendBand: data.get("spendBand"),
          website: data.get("website"),
          wantsCall: data.get("wantsCall") === "on",
          kind: isAlert ? "price-alert" : "report",
          token: encodeReport(lines),
        }),
      });
      const reply = (await res.json()) as { emailed?: boolean; error?: string };
      if (!res.ok) setStatus({ state: "error", message: reply.error ?? "Something went wrong. Please try again." });
      else setStatus({ state: "done", emailed: reply.emailed === true });
    } catch {
      setStatus({ state: "error", message: "We couldn't reach the server. Please try again." });
    }
  }

  return (
    <section id="save-report" aria-labelledby="save-heading" className="scroll-mt-6 rounded-2xl bg-zinc-900 p-5 ring-1 ring-cyan-400/40">
      <h3 id="save-heading" className="text-lg font-semibold text-zinc-50">
        {isAlert ? "Tell me when prices drop for my stack" : "Email me this report"}
      </h3>
      {status.state === "done" ? (
        <p role="status" className="mt-2 text-zinc-200">
          {status.emailed
            ? "Done. Check your inbox for the link."
            : "Saved, but we couldn't send the email just now. Use “Get share link” below to keep your report."}
        </p>
      ) : (
        <form onSubmit={submit} className="mt-1 space-y-4">
          <p className="text-sm text-zinc-300">
            {isAlert
              ? "We'll save this setup and email you if a price change makes switching worth it."
              : "We'll send you a link so you can come back to it or show your team."}
          </p>
          <div>
            <label htmlFor="lead-email" className={label}>Work email</label>
            <input id="lead-email" name="email" type="email" autoComplete="email" required maxLength={254} className={input} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="lead-company" className={label}>Company (optional)</label>
              <input id="lead-company" name="company" autoComplete="organization" maxLength={100} className={input} />
            </div>
            <div>
              <label htmlFor="lead-role" className={label}>Role (optional)</label>
              <input id="lead-role" name="role" autoComplete="organization-title" maxLength={100} className={input} />
            </div>
          </div>
          <div>
            <label htmlFor="lead-spend" className={label}>Monthly LLM spend (optional)</label>
            <select id="lead-spend" name="spendBand" defaultValue="" className={input}>
              <option value="">Prefer not to say</option>
              {SPEND_BANDS.map((b) => <option key={b} value={b}>{SPEND_BAND_LABEL[b]}</option>)}
            </select>
          </div>
          {offerCall && (
            <label className="flex items-start gap-3 text-sm text-zinc-200">
              <input type="checkbox" name="wantsCall" className="mt-0.5 size-5 shrink-0 accent-cyan-400" />
              I&apos;d like a 20-minute call with Meterline about these savings
            </label>
          )}
          <div aria-hidden="true" className="absolute -left-[9999px]">
            <label htmlFor="lead-website">Leave this empty</label>
            <input id="lead-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <button type="submit" disabled={status.state === "busy"}
            className="w-full rounded-lg bg-cyan-400 px-4 py-2 font-semibold text-zinc-950 hover:bg-cyan-300 disabled:opacity-50 sm:w-auto">
            {status.state === "busy" ? "Saving…" : isAlert ? "Tell me when prices drop" : "Email me the report"}
          </button>
          {status.state === "error" && (
            <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-300 ring-1 ring-red-500/30">{status.message}</p>
          )}
          <p className="text-xs text-zinc-400">We store your email and this report. Your email and company never appear on the public link.</p>
        </form>
      )}
    </section>
  );
}
