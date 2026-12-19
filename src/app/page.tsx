import { Estimator } from "@/components/Estimator";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
      <header className="mb-10 max-w-3xl">
        <p className="text-sm font-semibold text-emerald-700">TokenTrim · free LLM cost check</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl">
          Find out what your LLM bill should be.
        </h1>
        <p className="mt-4 text-lg text-zinc-700">
          Tell us which models you run and how much. We&apos;ll show the cheaper models that still meet your quality bar, the caching and batch discounts you&apos;re missing, and exactly what it adds up to. No sign-up.
        </p>
      </header>
      <Estimator />
      <footer className="mt-16 border-t border-zinc-200 pt-6 text-sm text-zinc-600">
        Prices from each provider&apos;s official pricing page, checked December 2026. Estimates, not quotes.
      </footer>
    </main>
  );
}
