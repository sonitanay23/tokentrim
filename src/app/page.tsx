import Link from "next/link";
import { Estimator } from "@/components/Estimator";
import { MODELS } from "@/lib/pricing/models";

const STEPS = [
  { n: "1", title: "Describe your stack", body: "Pick your models and volumes, or just describe them in plain English and let us fill in the form." },
  { n: "2", title: "See where the money goes", body: "Cheaper models that still meet your quality bar, plus the caching, batch and routing discounts you're missing." },
  { n: "3", title: "Shrink the bill", body: "Get a line-by-line plan, a shareable report, and the exact monthly and yearly savings." },
];

export default function Home() {
  return (
    <>
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-6">
        <Link href="/" className="text-xl font-extrabold tracking-tight text-white">
          shrink<span className="bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-transparent">ray</span>
        </Link>
        <a href="#calculator" className="rounded-full bg-cyan-400 px-4 py-2 text-sm font-bold text-zinc-950 hover:bg-cyan-300">
          Shrink my bill
        </a>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-96 w-[48rem] -translate-x-1/2 rounded-full bg-violet-600/25 blur-3xl" />
          <div className="relative mx-auto max-w-4xl px-4 pb-16 pt-12 text-center sm:px-6 sm:pt-20">
            <p className="inline-block rounded-full border border-zinc-700 px-3 py-1 text-sm text-zinc-300">
              LLM cost check in two minutes
            </p>
            <h1 className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-7xl">
              Your LLM bill is too big.
              <br />
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
                Let&apos;s shrink it.
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-zinc-300">
              See which cheaper models still do the job, which discounts you&apos;re missing, and exactly what you&apos;d save. Free, no sign-up.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <a href="#calculator" className="rounded-xl bg-cyan-400 px-6 py-3 text-lg font-bold text-zinc-950 hover:bg-cyan-300">
                Shrink my bill
              </a>
              <a href="#how" className="rounded-xl border border-zinc-700 px-6 py-3 text-lg font-semibold text-white hover:bg-zinc-900">
                See how it works
              </a>
            </div>
            <p className="mt-4 text-sm text-zinc-400">Prices from official provider pages · {MODELS.length} models · {new Set(MODELS.map((m) => m.provider)).size} providers</p>
          </div>
        </section>

        <section id="how" aria-labelledby="how-heading" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
          <h2 id="how-heading" className="sr-only">How it works</h2>
          <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="rounded-2xl bg-zinc-900 p-6 ring-1 ring-zinc-800">
                <span className="text-sm font-bold text-cyan-300">Step {s.n}</span>
                <h3 className="mt-2 text-xl font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-zinc-300">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="calculator" className="mx-auto w-full max-w-7xl scroll-mt-6 px-4 pb-16 sm:px-6">
          <Estimator />
        </section>
      </main>

      <footer className="mx-auto w-full max-w-7xl border-t border-zinc-800 px-4 py-8 text-sm text-zinc-400 sm:px-6">
        Shrinkray · prices from each provider&apos;s official pricing page, last checked 23 December 2026. Estimates, not quotes.
      </footer>
    </>
  );
}
