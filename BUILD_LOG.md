# Build log

## Day 1 — 2026-12-18
**Hours worked:** 3
**Shipped today:** Next.js 16 + TypeScript + Tailwind scaffold; CI workflow (lint, type-check, tests on push to main); price table for 18 models across 6 providers (OpenAI, Anthropic, Google, Mistral, DeepSeek, Groq) with 5 tests on the table; PRICING_SOURCES.md.
**Learned:** Pricing differs a lot more than I expected, not just per token. OpenAI caches automatically with no write fee, Anthropic charges extra to write the cache, DeepSeek has peak and off-peak prices, and Groq's batch discount doesn't stack with caching. I also learned that the CI copy of the repo doesn't have files that Next.js generates locally, so type-check passed on my Mac but failed on GitHub.
**Stuck on:** CI failed on the first push with "Cannot find name 'LayoutProps'". Fixed it by running `next typegen` before `tsc` in the typecheck script. Some pricing pages also didn't show per-model prices clearly (Mistral's main page, Groq's homepage), so I had to find the right docs pages. Groq doesn't publish Llama prices, so I used gpt-oss instead.
**Tomorrow:** Cost engine (current cost, downgrade, caching, batch, routing, committed discount) with tests, including the no-double-counting test; 
MODEL_TIERS.md.
