"use client";

import { useState } from "react";
import type { WorkloadLine } from "@/lib/engine/types";
import { encodeReport } from "@/lib/share";

/** Builds the public link for this report and copies it. No email or names go into it. */
export function ShareButton({ lines }: { lines: WorkloadLine[] }) {
  const [url, setUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function share() {
    const link = `${window.location.origin}/r/${encodeReport(lines)}`;
    setUrl(link);
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setCopied(false); // clipboard blocked: the link is still shown to copy by hand
    }
  }

  return (
    <div className="rounded-2xl bg-zinc-900 p-5 shadow-sm ring-1 ring-zinc-800">
      <h3 className="text-lg font-semibold text-zinc-50">Share this report</h3>
      <p className="mt-1 text-sm text-zinc-400">Shows models, volumes and savings only. Never your email or company.</p>
      <button type="button" onClick={share} className="mt-3 rounded-lg bg-cyan-400 px-4 py-2 font-semibold text-zinc-950 hover:bg-cyan-300">
        {copied ? "Link copied" : "Get share link"}
      </button>
      {url && (
        <p className="mt-3 break-all text-sm">
          <a href={url} className="text-cyan-300 underline" target="_blank" rel="noreferrer">{url}</a>
        </p>
      )}
    </div>
  );
}
