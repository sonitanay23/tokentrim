import type { Lever } from "@/lib/engine/types";
import { usd } from "@/lib/format";

const LEVERS: { key: Lever; label: string; color: string }[] = [
  { key: "downgrade", label: "Cheaper model", color: "bg-emerald-600" },
  { key: "routing", label: "Routing easy requests", color: "bg-teal-500" },
  { key: "caching", label: "Prompt caching", color: "bg-sky-500" },
  { key: "batch", label: "Batch pricing", color: "bg-indigo-500" },
  { key: "committed", label: "Meterline committed capacity", color: "bg-amber-500" },
];

/** Horizontal bars: how much each lever saves per month. Plain HTML so it is readable by screen readers. */
export function LeverChart({ byLever }: { byLever: Record<Lever, number> }) {
  const max = Math.max(1, ...LEVERS.map((l) => byLever[l.key]));
  return (
    <ul className="space-y-3" aria-label="Monthly savings by lever">
      {LEVERS.map((l) => {
        const v = byLever[l.key];
        return (
          <li key={l.key}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-medium text-zinc-800">{l.label}</span>
              <span className="tabular-nums text-zinc-600">{v > 0.005 ? usd(v) : "–"}/mo</span>
            </div>
            <div className="mt-1 h-3 rounded-full bg-zinc-100">
              <div className={`h-3 rounded-full ${l.color}`} style={{ width: `${(Math.max(0, v) / max) * 100}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
