# Model tiers

The cost engine only recommends a model if it meets the user's quality need for that task. This file explains how each model is placed and where judgment was used. The same table lives in code in `src/lib/engine/tiers.ts`.

## How tiers map to the quality choice

| User picks | Models allowed |
|---|---|
| Must stay frontier | Tier 1 only |
| Good enough is fine | Tier 1 or 2 |
| Cheapest that works | Tier 1, 2 or 3 |

A model marked "not suitable" for a task is never recommended for it, whatever the user picks.

## Base tiers

| Tier | Models | Why |
|---|---|---|
| 1. Frontier | GPT-6.3 Astra, Claude Fable 5.2, Claude Opus 5.5, Gemini 3.1 Pro | Each provider's top model, positioned by the provider for the hardest reasoning, coding and agent work. |
| 2. Strong | GPT-6.2 Sol, GPT-6.1 Terra, Claude Sonnet 5.5, Gemini 3.5 Flash, Mistral Large 4, DeepSeek V4 Pro, gpt-oss-120b (Groq) | Mid-tier models from the big three, plus the flagships of the cheaper providers. Good general quality at a fraction of frontier price. |
| 3. Basic | GPT-6 Luna, Claude Haiku 5.5, Gemini 3.1 Flash-Lite, Mistral Small 4, Ministral 3 (3B), DeepSeek V4.1 Flash, gpt-oss-20b (Groq) | Each provider's smallest or fastest model, built for high volume and simple tasks. |

## Task adjustments

| Task | Change from base tier | Why |
|---|---|---|
| Classification / extraction | Luna, Haiku, Flash-Lite, Mistral Small 4, DeepSeek Flash, gpt-oss-20b move up to tier 2 | Short, well-defined outputs. Small models are made for exactly this, so they count as "good enough". |
| Summarisation | Luna, Haiku, Flash-Lite move up to tier 2 | Summaries of supplied text don't need deep reasoning; the big three's small models handle them well. |
| Code generation | Ministral 3B and gpt-oss-20b not suitable | Too small for reliable multi-file code. |
| Agentic / multi-step | Ministral 3B, Mistral Small 4, DeepSeek Flash, gpt-oss-20b not suitable | Agents chain many steps; an error early on compounds. Small models fail tool calls too often to recommend. |
| Chat, RAG / Q&A | No change | Base tiers apply. |

## Sources

| Placement | Source |
|---|---|
| OpenAI lineup (Astra flagship, Sol/Terra mid, Luna small) | https://developers.openai.com/api/docs/pricing |
| Anthropic lineup (Fable/Opus, Sonnet, Haiku) | https://platform.claude.com/docs/en/about-claude/pricing |
| Google lineup (3.1 Pro, 3.5 Flash, 3.1 Flash-Lite) | https://ai.google.dev/gemini-api/docs/pricing |
| Mistral lineup (Large 4, Small 4, Ministral 3) | https://docs.mistral.ai/getting-started/models/ |
| DeepSeek lineup (V4 Pro, V4.1 Flash) | https://api-docs.deepseek.com/quick_start/pricing |
| Groq open-weight models (gpt-oss-120b, gpt-oss-20b) | https://console.groq.com/docs/models |

**Still to add (Day 3):** a public benchmark or leaderboard link behind each task-level placement (a chat leaderboard for chat and RAG, a coding benchmark for code generation, an agent or tool-use benchmark for agentic). Right now the placements rest on how each provider positions its own models, which is weaker evidence.

## Where judgment was used

- **Cross-provider comparisons.** Placing Mistral Large 4, DeepSeek V4 Pro and gpt-oss-120b in tier 2 alongside Sonnet and Gemini Flash treats them as comparable. They are not identical, and a team may still prefer to stay with its current provider.
- **Small models for classification.** Moving small models up to "good enough" for classification assumes a clear label set. For fuzzy, many-label tasks this could be too generous.
- **Agentic exclusions.** The cut-off for "not suitable" is a judgment call; some teams run agents on small models with heavy scaffolding.
- **Preview models.** Gemini 3.1 Pro is still a preview, which may matter to teams that need a stable model.
