"use client";

import { useEffect, useMemo, useState } from "react";
import { analyseWorkload } from "@/lib/engine/engine";
import { workloadSchema } from "@/lib/engine/schema";
import type { WorkloadLine } from "@/lib/engine/types";
import { EXAMPLE_LINES, loadWorkload, newLineId, saveWorkload } from "@/lib/storage";
import { LineEditor } from "./LineEditor";
import { ReportView } from "./ReportView";

const blankLine = (): WorkloadLine => ({
  id: newLineId(),
  modelId: "claude-sonnet-5-5",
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
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="workload-heading" className="text-2xl font-bold text-zinc-900">Your workload</h2>
          <a href="#results-heading" className="text-sm font-medium text-emerald-700 hover:underline lg:hidden">See savings ↓</a>
          <button type="button" onClick={() => setLines(EXAMPLE_LINES)} className="text-sm font-medium text-emerald-700 hover:underline">
            Reset to example
          </button>
        </div>
        {lines.map((line, i) => (
          <LineEditor key={line.id} line={line} index={i} canRemove={lines.length > 1}
            onChange={(l) => update(i, l)} onRemove={() => remove(i)} />
        ))}
        {lines.length < 10 && (
          <button type="button" onClick={() => setLines((ls) => [...ls, blankLine()])}
            className="w-full rounded-2xl border-2 border-dashed border-zinc-300 px-4 py-3 font-medium text-zinc-700 hover:border-emerald-600 hover:text-emerald-700">
            + Add another workload
          </button>
        )}
      </section>

      <div>
        {report ? (
          <ReportView report={report} />
        ) : (
          <p role="alert" className="rounded-2xl bg-red-50 p-5 text-red-800">
            Some values are out of range. Check the highlighted workload and try again.
          </p>
        )}
      </div>
    </div>
  );
}
