"use client";

import { useEffect, useMemo, useState } from "react";
import { analyseWorkload } from "@/lib/engine/engine";
import { workloadSchema } from "@/lib/engine/schema";
import type { WorkloadLine } from "@/lib/engine/types";
import { EXAMPLE_LINES, loadWorkload, newLineId, saveWorkload } from "@/lib/storage";
import { Intake } from "./Intake";
import { LeadForm } from "./LeadForm";
import { LineEditor } from "./LineEditor";
import { ReportView } from "./ReportView";
import { ShareButton } from "./ShareButton";

const blankLine = (): WorkloadLine => ({
  id: newLineId(),
  modelId: "claude-sonnet-5-6",
  requestsPerMonth: 10_000,
  inputTokens: 1000,
  outputTokens: 300,
  task: "chat",
  quality: "good-enough",
  cachedPrefixShare: 0,
  batchableShare: 0,
});

export function Estimator() {
  const [lines, setLines] = useState<WorkloadLine[]>(EXAMPLE_LINES);
  const [loaded, setLoaded] = useState(false);
  // After the AI fills the form, the user reviews it before we calculate anything.
  const [review, setReview] = useState<string | null>(null);

  // Restore the saved workload after mount (localStorage only exists in the browser).
  useEffect(() => {
    const saved = loadWorkload();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from browser storage
    if (saved) setLines(saved);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveWorkload(lines);
  }, [lines, loaded]);

  const valid = workloadSchema.safeParse(lines);
  const report = useMemo(() => (valid.success ? analyseWorkload(valid.data) : null), [valid.success, valid.data]);

  const update = (i: number, line: WorkloadLine) => setLines((ls) => ls.map((l, j) => (j === i ? line : l)));
  const remove = (i: number) => setLines((ls) => ls.filter((_, j) => j !== i));

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-labelledby="workload-heading" className="space-y-4">
        <Intake onFilled={(ls, msg) => { setLines(ls); setReview(msg); }} />
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="workload-heading" className="text-2xl font-bold text-zinc-50">Your workload</h2>
          <a href="#results-heading" className="text-sm font-medium text-cyan-300 hover:underline lg:hidden">See savings ↓</a>
          <button type="button" onClick={() => { setLines(EXAMPLE_LINES); setReview(null); }} className="text-sm font-medium text-cyan-300 hover:underline">
            Reset to example
          </button>
        </div>
        {lines.map((line, i) => (
          <LineEditor key={line.id} line={line} index={i} canRemove={lines.length > 1}
            onChange={(l) => update(i, l)} onRemove={() => remove(i)} />
        ))}
        {lines.length < 10 && (
          <button type="button" onClick={() => setLines((ls) => [...ls, blankLine()])}
            className="w-full rounded-2xl border-2 border-dashed border-zinc-700 px-4 py-3 font-medium text-zinc-300 hover:border-cyan-400 hover:text-cyan-300">
            + Add another workload
          </button>
        )}
      </section>

      <div>
        {review ? (
          <div role="status" className="rounded-2xl bg-zinc-900 p-5 shadow-sm ring-1 ring-zinc-800">
            <h2 className="text-2xl font-bold text-zinc-50">Check before we calculate</h2>
            <p className="mt-2 text-zinc-300">{review}</p>
            <button type="button" onClick={() => setReview(null)} disabled={!report}
              className="mt-4 rounded-lg bg-cyan-400 px-4 py-2 font-semibold text-zinc-950 hover:bg-cyan-300 disabled:opacity-50">
              Looks right, calculate my savings
            </button>
          </div>
        ) : report && valid.success ? (
          <div className="space-y-6">
            <ReportView report={report} />
            <LeadForm lines={valid.data} report={report} />
            <ShareButton lines={valid.data} />
          </div>
        ) : (
          <p role="alert" className="rounded-2xl bg-red-500/10 p-5 text-red-300">
            Some values are out of range. Check the highlighted workload and try again.
          </p>
        )}
      </div>
    </div>
  );
}
