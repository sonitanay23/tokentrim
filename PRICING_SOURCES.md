# Pricing sources

Every price used by the cost engine (`src/lib/pricing/models.ts`). All prices are USD per 1M tokens, list price, standard tier. Each line was read from the official page on the date shown.

## OpenAI
- GPT-6.3 Astra: input $8 / output $40 per 1M tokens (requests up to 272K input tokens) — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- GPT-6.1 Terra: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- GPT-6 Luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Prompt caching (30-minute cache): write $10 / read $0.40 (Astra); write $2.50 / read $0.10 (Sol); write $1.25 / read $0.05 (Terra); write $0.125 / read $0.01 (Luna) — https://developers.openai.com/api/docs/pricing — checked 2026-12-23
- Batch: 50% off — https://developers.openai.com/api/docs/pricing — checked 2026-12-23

## Anthropic
- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Claude Opus 5.6: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Claude Sonnet 5.6: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens (prompts up to 100K tokens; $0.50 / $2.50 above) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Prompt caching (5-minute cache): write $10 / read $0.20 (Fable 5.2); write $5 / read $0.20 (Opus 5.6); write $2.50 / read $0.10 (Sonnet 5.6); write $0.125 / read $0.01 (Haiku 5.5) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23
- Batch: 50% off input and output, and it combines with caching — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-23

## Google (Gemini)
- Gemini 4 Carbon: input $4 / output $20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Gemini 4 Neon: input $3 / output $15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Gemini 4 Hydrogen: input $1.50 / output $7.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Gemini 3.5 Flash-Lite: input $0.30 / output $2.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Gemini 3.1 Flash-Lite: input $0.25 / output $1.50 per 1M tokens (text) — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Prompt caching: read $0.20 (Carbon), $0.15 (Neon), $0.075 (Hydrogen), $0.03 (3.5 Flash-Lite), $0.025 (3.1 Flash-Lite); writes at the normal input price — https://aistudio.google.com/docs/pricing — checked 2026-12-23
- Batch: 50% off — https://aistudio.google.com/docs/pricing — checked 2026-12-23

## Mistral
- Mistral Large 4: input $0.70 / output $2.10 per 1M tokens, cached input $0.07 — https://docs.mistral.ai/inference/pricing?currency=usd — checked 2026-12-23
- Mistral 5 Flash: input $0.21 / output $0.60 per 1M tokens, cached input $0.025 — https://docs.mistral.ai/inference/pricing?currency=usd — checked 2026-12-23
- Mistral 5 Nano: input $0.105 / output $0.30 per 1M tokens, cached input $0.0125 — https://docs.mistral.ai/inference/pricing?currency=usd — checked 2026-12-23
- Ministral 3 (3B): input $0.10 / output $0.10 per 1M tokens, no cached price listed — https://docs.mistral.ai/inference/pricing?currency=usd — checked 2026-12-23
- Batch: 50% off — https://mistral.ai/pricing — checked 2026-12-18

## DeepSeek
- DeepSeek V4 Pro: input $1.32 / output $3.96 per 1M tokens at peak; $0.66 / $1.98 off-peak — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-23
- DeepSeek V4.1 Flash: input $0.30 / output $1.20 per 1M tokens at peak; $0.15 / $0.60 off-peak — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-23
- Prompt caching at peak: read $0.044 (V4 Pro), $0.006 (V4.1 Flash); writes at the normal input price — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-23
- No batch price is listed, so the engine applies no batch discount.

## Groq (open-weight models)
- gpt-oss-120b: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-23
- gpt-oss-20b: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-23
- Prompt caching: cached input 50% off, no write fee — https://console.groq.com/docs/prompt-caching — checked 2026-12-18
- Batch: 50% off, does not combine with caching — https://console.groq.com/docs/batch — checked 2026-12-18

## Assumptions and gaps
- **What changed on 23 December.** My Day 1 table had Google's previous lineup, no fee for OpenAI cache writes, and Claude Opus 5.5 and Sonnet 5.5. I rechecked every model price on the live pages before submitting and corrected all three.
- **Claude Opus 5.5 and Sonnet 5.5** are still sold at the same prices as the 5.6 versions, so anyone on them can pick 5.6 and get the right cost.
- **DeepSeek peak vs off-peak:** the engine uses peak prices, so savings are never overstated.
- **Gemini 4 cache writes** will cost 1.25x the input price from 12 January 2027. The table uses today's price.
- **Gemini cache storage:** the hourly fee on the Flash-Lite models is ignored. It's small for busy workloads, but caching savings may be slightly overstated for quiet ones.
- **Batch plus caching on Gemini and Mistral:** the pricing pages don't clearly say the two combine for the newer models, so the engine uses whichever discount is bigger, never both.
- **Very long prompts:** GPT models above 272K input tokens and Claude Haiku 5.5 above 100K cost more. The engine uses the short-prompt price.
- **Groq Llama models** are "contact sales" with no public price, so gpt-oss is used as the open-weight option.
- **DeepSeek and Groq** each publish only two general text models with prices we use, so they have no mid-tier.
- **Cache misses:** the engine assumes 5% of cached-prefix reads miss and pay the write price (`CACHE_MISS_RATE` in `src/lib/engine/assumptions.ts`).
