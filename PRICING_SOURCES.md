# Pricing sources

Every price used by the cost engine (`src/lib/pricing/models.ts`). All prices are USD per 1M tokens, list price, standard tier. Each line was read from the official page on the date shown.

## OpenAI
- GPT-6.3 Astra: input $8 / output $40 per 1M tokens (short context, <=272K) — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- GPT-6.2 Sol: input $2 / output $10 — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- GPT-6.1 Terra: input $1 / output $5 — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- GPT-6 Luna: input $0.10 / output $0.50 — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Prompt caching (automatic, no write fee): cached input $0.40 (Astra), $0.10 (Sol), $0.05 (Terra), $0.01 (Luna) — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Batch: 50% off input, cached input and output — https://developers.openai.com/api/docs/pricing — checked 2026-12-18

## Anthropic
- Claude Fable 5.2: input $8 / output $40 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Opus 5.5: input $4 / output $20 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Sonnet 5.5: input $2 / output $10 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Haiku 5.5: input $0.10 / output $0.50 (prompts <=100K tokens; $0.50 / $2.50 above) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Prompt caching: write $10 / read $0.20 (Fable 5.2); write $5 / read $0.20 (Opus 5.5); write $2.50 / read $0.10 (Sonnet 5.5); write $0.125 / read $0.01 (Haiku 5.5) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Batch: 50% off input and output — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18

## Google (Gemini)
- Gemini 3.1 Pro (preview): input $2 / output $12 (prompts <=200K) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Gemini 3.5 Flash: input $1.50 / output $9 — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Gemini 3.1 Flash-Lite: input $0.25 / output $1.50 — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Context caching read: $0.20 (3.1 Pro), $0.15 (3.5 Flash), $0.025 (3.1 Flash-Lite); storage $1.00–$4.50 per 1M tokens per hour (not modelled, see note) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Batch: 50% off input and output; batch caching $0.075 (3.5 Flash), $0.0125 (Flash-Lite), same as standard for 3.1 Pro — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18

## Mistral
- Mistral Large 4: input $0.70 / cached input $0.07 / output $2.10 — https://docs.mistral.ai/inference/pricing?currency=usd — checked 2026-12-18
- Mistral Small 4: input $0.15 / output $0.60 (no cached price listed) — https://docs.mistral.ai/inference/pricing?currency=usd — checked 2026-12-18
- Ministral 3 (3B): input $0.10 / output $0.10 (no cached price listed) — https://docs.mistral.ai/inference/pricing?currency=usd — checked 2026-12-18
- Batch: 50% off — https://mistral.ai/pricing — checked 2026-12-18

## DeepSeek
- DeepSeek V4 Pro: input (cache miss) $1.32 / input (cache hit) $0.044 / output $3.96 at peak; off-peak $0.66 / $0.022 / $1.98 — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- DeepSeek V4.1 Flash: input (cache miss) $0.30 / input (cache hit) $0.006 / output $1.20 at peak; off-peak $0.15 / $0.003 / $0.60 — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- No batch API.

## Groq (open-weight models)
- gpt-oss-120b: input $0.33 / output $0.71 — https://console.groq.com/docs/models — checked 2026-12-18
- gpt-oss-20b: input $0.17 / output $0.36 — https://console.groq.com/docs/models — checked 2026-12-18
- Prompt caching: cached input 50% off, no write fee — https://console.groq.com/docs/prompt-caching — checked 2026-12-18
- Batch: 50% off, does not stack with caching — https://console.groq.com/docs/batch — checked 2026-12-18

## Assumptions and gaps
- **DeepSeek peak vs off-peak:** the engine uses peak prices so savings are never overstated.
- **Gemini cache storage:** the hourly storage fee is ignored. For a busy workload it is small next to per-request savings; for a low-traffic workload caching savings may be slightly overstated.
- **Anthropic batch + caching stacking:** confirmed on the batch docs page that the two discounts stack, but cache hits inside a batch are best-effort (https://platform.claude.com/docs/en/build-with-claude/batch-processing, checked 2026-12-19). The engine applies both.
- **Groq Llama models:** Groq lists Llama 3.1 8B and 3.3 70B as "contact sales" with no public price, so they are excluded and gpt-oss is used instead.
- **DeepSeek and Groq** publish only two text models each, so they have a flagship and a small model but no mid tier.
- **Cache misses:** the engine assumes 5% of cached-prefix reads miss and pay the write price (`CACHE_MISS_RATE` in `src/lib/engine/assumptions.ts`).
