import { getModel } from "@/lib/pricing/models";
import { BIG_SAVING_USD } from "@/lib/engine/assumptions";
import type { LineResult, ModelOption, Report } from "@/lib/engine/types";
import { usd } from "@/lib/format";
import { PROVIDER_LABEL, TASK_LABEL, TIER_LABEL } from "@/lib/labels";
import { LeverChart } from "./LeverChart";

const name = (id: string) => getModel(id)?.name ?? id;

function tradeOff(option: ModelOption, line: LineResult): string {
  const m = getModel(option.modelId);
  const current = getModel(line.line.modelId);
  if (!m || !current) return "";
  if (m.id === current.id) return "What you use today";
  if (m.provider === current.provider) return "Same provider, so a one-line model change";
  return `New provider (${PROVIDER_LABEL[m.provider]}): new API key, re-test your prompts`;
}

function Headline({ report }: { report: Report }) {
  const pct = report.currentMonthly > 0 ? Math.round((report.monthlySaving / report.currentMonthly) * 100) : 0;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3" aria-live="polite">
      <div className="rounded-2xl bg-zinc-900 p-5 shadow-sm ring-1 ring-zinc-800">
        <p className="text-sm text-zinc-400">You spend today</p>
        <p className="mt-1 text-3xl font-bold tabular-nums text-zinc-50">{usd(report.currentMonthly)}<span className="text-base font-medium text-zinc-400">/mo</span></p>
      </div>
      <div className="rounded-2xl bg-zinc-900 p-5 shadow-sm ring-1 ring-zinc-800">
        <p className="text-sm text-zinc-400">You could spend</p>
        <p className="mt-1 text-3xl font-bold tabular-nums text-zinc-50">{usd(report.optimisedMonthly)}<span className="text-base font-medium text-zinc-400">/mo</span></p>
      </div>
      <div className="rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 p-5 text-white shadow-sm">
        <p className="text-sm text-white/80">Annual savings</p>
        <p className="mt-1 text-3xl font-bold tabular-nums">{usd(report.annualSaving)}</p>
        <p className="text-sm text-white/80">{pct}% less than today</p>
      </div>
    </div>
  );
}

function NextStep({ report, leadHref }: { report: Report; leadHref: string }) {
  if (report.alreadyEfficient) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
        <h3 className="text-lg font-semibold text-zinc-50">You&apos;re already running lean</h3>
        <p className="mt-1 text-zinc-300">
          We found less than $50 a month to save, so we won&apos;t pretend otherwise. Prices drop often; we can tell you when they do for your stack.
        </p>
        <a href={leadHref} className="mt-3 inline-block rounded-lg border border-zinc-600 px-4 py-2 font-medium text-white hover:bg-zinc-800">
          Tell me when prices drop
        </a>
      </div>
    );
  }
  if (report.monthlySaving > BIG_SAVING_USD) {
    return (
      <div className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-5">
        <h3 className="text-lg font-semibold text-zinc-50">That&apos;s {usd(report.monthlySaving)} a month on the table</h3>
        <p className="mt-1 text-zinc-100">
          Most of it comes from the changes below, and you can make them yourself. Meterline&apos;s gateway can do the switching for you and takes a further 20% off list price. Test the new models on your own prompts first.
        </p>
        <a href={leadHref} className="mt-3 inline-block rounded-lg bg-amber-400 px-4 py-2 font-semibold text-zinc-950 hover:bg-amber-300">
          Book a call with Meterline
        </a>
      </div>
    );
  }
  return null;
}

function LineCard({ r }: { r: LineResult }) {
  const changed = r.recommendedModelId !== r.line.modelId;
  return (
    <article className="rounded-2xl bg-zinc-900 p-5 shadow-sm ring-1 ring-zinc-800">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold text-zinc-50">{r.line.label || TASK_LABEL[r.line.task]}</h3>
        <p className="text-sm text-zinc-400">{TASK_LABEL[r.line.task]} · {r.line.requestsPerMonth.toLocaleString("en-US")} requests/mo</p>
      </header>

      <p className="mt-3 text-zinc-50">
        <span className="font-medium">{name(r.line.modelId)}</span> at <span className="tabular-nums">{usd(r.currentCost)}</span>/mo
        {" → "}
        <span className="font-medium">{changed ? name(r.recommendedModelId) : "same model"}</span>
        {r.routedModelId && <> + {name(r.routedModelId)} for easy requests</>}
        {" → "}
        <span className="font-semibold text-cyan-300 tabular-nums">{usd(r.optimisedCost)}/mo</span>
      </p>
      <p className="mt-1 text-sm text-zinc-300">{r.reason}</p>

      <h4 className="mt-4 text-sm font-semibold text-zinc-50">How we got there (in this order)</h4>
      <ol className="mt-2 space-y-1 text-sm">
        {r.steps.map((s) => (
          <li key={s.lever} className="flex justify-between gap-3">
            <span className="text-zinc-300">{s.note}</span>
            <span className="tabular-nums text-zinc-50">{s.saving > 0.005 ? `−${usd(s.saving)}` : "–"}</span>
          </li>
        ))}
      </ol>

      <h4 className="mt-4 text-sm font-semibold text-zinc-50">Top options that meet your quality need</h4>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-zinc-400">
            <tr><th className="py-1 pr-3 font-medium">Model</th><th className="py-1 pr-3 font-medium">Tier</th><th className="py-1 pr-3 font-medium">List cost/mo</th><th className="py-1 font-medium">Trade-off</th></tr>
          </thead>
          <tbody>
            {r.topOptions.map((o) => (
              <tr key={o.modelId} className="border-t border-zinc-800">
                <td className="py-2 pr-3 font-medium text-zinc-50">{name(o.modelId)}</td>
                <td className="py-2 pr-3 text-zinc-300">{TIER_LABEL[o.tier]}</td>
                <td className="py-2 pr-3 tabular-nums text-zinc-50">{usd(o.monthlyListCost)}</td>
                <td className="py-2 text-zinc-300">{tradeOff(o, r)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}

/** `leadHref` is where the call and price-alert buttons go: the form below, or the calculator on shared pages. */
export function ReportView({ report, leadHref = "#save-report" }: { report: Report; leadHref?: string }) {
  return (
    <section aria-labelledby="results-heading" className="space-y-6">
      <h2 id="results-heading" className="text-2xl font-bold text-zinc-50">Your savings</h2>
      <Headline report={report} />
      <NextStep report={report} leadHref={leadHref} />
      <div className="rounded-2xl bg-zinc-900 p-5 shadow-sm ring-1 ring-zinc-800">
        <h3 className="mb-4 text-lg font-semibold text-zinc-50">Where the savings come from</h3>
        <LeverChart byLever={report.byLever} />
        <p className="mt-4 text-xs text-zinc-400">
          Levers are applied in order (cheaper model, routing, caching, batch, committed capacity), each on what is left after the one before, so nothing is counted twice. Committed capacity assumes Meterline&apos;s flat 20% off list price.
        </p>
      </div>
      {report.lines.map((r) => <LineCard key={r.line.id} r={r} />)}
    </section>
  );
}
