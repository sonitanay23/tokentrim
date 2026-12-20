"use client";

import { MODELS } from "@/lib/pricing/models";
import type { ProviderId } from "@/lib/pricing/types";
import { QUALITIES, TASKS } from "@/lib/engine/schema";
import type { InferableField, WorkloadLine } from "@/lib/engine/types";
import { PROVIDER_LABEL, QUALITY_LABEL, TASK_LABEL } from "@/lib/labels";

const PROVIDERS = Object.keys(PROVIDER_LABEL) as ProviderId[];

interface Props {
  line: WorkloadLine;
  index: number;
  canRemove: boolean;
  onChange: (line: WorkloadLine) => void;
  onRemove: () => void;
}

const field = "mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/30";
const label = "block text-sm font-medium text-zinc-700";

/** Whole number from an input, clamped at 0. Empty input counts as 0. */
const toInt = (v: string) => Math.max(0, Math.round(Number(v) || 0));
/** Percent input (0–100) to a share (0–1). */
const toShare = (v: string) => Math.min(1, Math.max(0, (Number(v) || 0) / 100));

export function LineEditor({ line, index, canRemove, onChange, onRemove }: Props) {
  // Editing a field means the user has confirmed it, so it is no longer "guessed".
  const set = <K extends keyof WorkloadLine>(key: K, value: WorkloadLine[K]) =>
    onChange({ ...line, [key]: value, inferred: line.inferred?.filter((f) => f !== key) });
  const guessed = (f: InferableField) =>
    line.inferred?.includes(f) ? (
      <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-900">guessed</span>
    ) : null;
  const id = (name: string) => `${line.id}-${name}`;

  return (
    <fieldset className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <legend className="text-lg font-semibold text-zinc-900">Workload {index + 1}</legend>
        {canRemove && (
          <button type="button" onClick={onRemove} className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100">
            Remove
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={id("label")} className={label}>Name (optional)</label>
          <input id={id("label")} className={field} value={line.label ?? ""} maxLength={80}
            placeholder="e.g. Support chatbot" onChange={(e) => set("label", e.target.value)} />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={id("model")} className={label}>Model you use today{guessed("modelId")}</label>
          <select id={id("model")} className={field} value={line.modelId} onChange={(e) => set("modelId", e.target.value)}>
            {PROVIDERS.map((p) => (
              <optgroup key={p} label={PROVIDER_LABEL[p]}>
                {MODELS.filter((m) => m.provider === p).map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={id("task")} className={label}>Task{guessed("task")}</label>
          <select id={id("task")} className={field} value={line.task} onChange={(e) => set("task", e.target.value as WorkloadLine["task"])}>
            {TASKS.map((t) => <option key={t} value={t}>{TASK_LABEL[t]}</option>)}
          </select>
        </div>

        <div>
          <label htmlFor={id("quality")} className={label}>Quality you need{guessed("quality")}</label>
          <select id={id("quality")} className={field} value={line.quality} onChange={(e) => set("quality", e.target.value as WorkloadLine["quality"])}>
            {QUALITIES.map((q) => <option key={q} value={q}>{QUALITY_LABEL[q]}</option>)}
          </select>
        </div>

        <div>
          <label htmlFor={id("req")} className={label}>Requests per month{guessed("requestsPerMonth")}</label>
          <input id={id("req")} className={field} type="number" inputMode="numeric" min={0}
            value={line.requestsPerMonth} onChange={(e) => set("requestsPerMonth", toInt(e.target.value))} />
        </div>

        <div>
          <label htmlFor={id("in")} className={label}>Avg input tokens per request{guessed("inputTokens")}</label>
          <input id={id("in")} className={field} type="number" inputMode="numeric" min={0}
            value={line.inputTokens} onChange={(e) => set("inputTokens", toInt(e.target.value))} />
        </div>

        <div>
          <label htmlFor={id("out")} className={label}>Avg output tokens per request{guessed("outputTokens")}</label>
          <input id={id("out")} className={field} type="number" inputMode="numeric" min={0}
            value={line.outputTokens} onChange={(e) => set("outputTokens", toInt(e.target.value))} />
        </div>

        <div>
          <label htmlFor={id("prefix")} className={label}>Repeated prefix (% of input){guessed("cachedPrefixShare")}</label>
          <input id={id("prefix")} className={field} type="number" inputMode="numeric" min={0} max={100}
            aria-describedby={id("prefix-help")}
            value={Math.round(line.cachedPrefixShare * 100)} onChange={(e) => set("cachedPrefixShare", toShare(e.target.value))} />
          <p id={id("prefix-help")} className="mt-1 text-xs text-zinc-500">System prompt or shared context sent every time.</p>
        </div>

        <div>
          <label htmlFor={id("batch")} className={label}>Can wait 24 hours (% of requests){guessed("batchableShare")}</label>
          <input id={id("batch")} className={field} type="number" inputMode="numeric" min={0} max={100}
            aria-describedby={id("batch-help")}
            value={Math.round(line.batchableShare * 100)} onChange={(e) => set("batchableShare", toShare(e.target.value))} />
          <p id={id("batch-help")} className="mt-1 text-xs text-zinc-500">Nightly jobs, back-fills, anything not user-facing.</p>
        </div>
      </div>
    </fieldset>
  );
}
