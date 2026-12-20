"use client";

import { useState } from "react";
import type { WorkloadLine } from "@/lib/engine/types";
import { MAX_INPUT_CHARS } from "@/lib/intake/limits";

interface Props {
  onFilled: (lines: WorkloadLine[], message: string) => void;
}

const EXAMPLE =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

/** Plain-English box: the LLM fills the form, the user reviews it. If anything fails, the manual form still works. */
export function Intake({ onFilled }: Props) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = (await res.json()) as { lines?: WorkloadLine[]; notes?: string | null; dropped?: number; error?: string };
      if (!res.ok || !data.lines) {
        setError(data.error ?? "Something went wrong. You can still fill in the form by hand below.");
        return;
      }
      const dropped = data.dropped ? ` We skipped ${data.dropped} part${data.dropped > 1 ? "s" : ""} we couldn't read reliably.` : "";
      onFilled(data.lines, `We filled in ${data.lines.length} workload${data.lines.length > 1 ? "s" : ""} from your description.${dropped} Check the values marked "guessed", then calculate.`);
      setText("");
    } catch {
      setError("We couldn't reach the AI helper. You can still fill in the form by hand below.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl bg-emerald-50 p-5 ring-1 ring-emerald-200">
      <label htmlFor="intake" className="block text-lg font-semibold text-zinc-900">
        Describe it in your own words
      </label>
      <p id="intake-help" className="mt-1 text-sm text-zinc-700">
        Don&apos;t know your token counts? Just tell us what you run. We&apos;ll fill in the form and mark anything we had to guess.
      </p>
      <textarea
        id="intake"
        aria-describedby="intake-help intake-count"
        className="mt-3 block min-h-28 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
        maxLength={MAX_INPUT_CHARS}
        placeholder={EXAMPLE}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <span id="intake-count" className="text-xs text-zinc-600">{text.length}/{MAX_INPUT_CHARS}</span>
        <div className="flex gap-2">
          <button type="button" onClick={() => setText(EXAMPLE)} className="rounded-lg px-3 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-100">
            Use example
          </button>
          <button type="submit" disabled={busy || !text.trim()}
            className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50">
            {busy ? "Reading…" : "Fill the form for me"}
          </button>
        </div>
      </div>
      {error && <p role="alert" className="mt-3 rounded-lg bg-white p-3 text-sm text-red-800 ring-1 ring-red-200">{error}</p>}
    </form>
  );
}
