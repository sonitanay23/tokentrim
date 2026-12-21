import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReportView } from "@/components/ReportView";
import { analyseWorkload } from "@/lib/engine/engine";
import { usd } from "@/lib/format";
import { decodeReport } from "@/lib/share";

type Props = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lines = decodeReport((await params).token);
  if (!lines) return { title: "TokenTrim report not found" };
  const r = analyseWorkload(lines);
  const title = r.alreadyEfficient
    ? "This LLM stack is already running lean"
    : `${usd(r.annualSaving)} a year in LLM savings found`;
  const description = "See the cheaper models, caching and batch discounts behind it, then check your own stack free with TokenTrim.";
  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SharedReport({ params }: Props) {
  const lines = decodeReport((await params).token);
  if (!lines) notFound();
  const report = analyseWorkload(lines);
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
      <p className="text-sm font-semibold text-emerald-700">TokenTrim · shared report</p>
      <p className="mt-2 text-zinc-700">
        Someone shared their LLM cost check. Names and contact details are never included in shared reports.
      </p>
      <div className="mt-6">
        <ReportView report={report} />
      </div>
      <div className="mt-10 rounded-2xl bg-emerald-700 p-6 text-white">
        <h2 className="text-2xl font-bold">What could your LLM bill be?</h2>
        <p className="mt-1 text-emerald-100">Free, no sign-up, takes two minutes.</p>
        <Link href="/" className="mt-4 inline-block rounded-lg bg-white px-4 py-2 font-semibold text-emerald-800">
          Check my stack
        </Link>
      </div>
    </main>
  );
}
