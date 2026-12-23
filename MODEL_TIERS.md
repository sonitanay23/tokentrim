# Model tiers

The cost engine only recommends a model if it meets the quality the user asked for, for that task. A model's tier comes from a published benchmark score and a fixed cut-off, so the same rule applies to every provider. The code is in `src/lib/engine/tiers.ts`.

## How tiers map to the user's choice

| User picks | Tiers allowed |
|---|---|
| Must stay frontier | 1 |
| Good enough is fine | 1 or 2 |
| Cheapest that works | 1, 2 or 3 |

A dash in the tables below means we never recommend that model for the task, whatever the user picks.

## The rule

| Task | Score used | Tier 1 | Tier 2 | Not recommended |
|---|---|---|---|---|
| Chat, RAG / Q&A | BenchLM overall | 82+ | 65+ | |
| Summarisation | BenchLM overall | 82+ | 60+ | |
| Classification / extraction | BenchLM overall | 82+ | 40+ | |
| Code generation | BenchLM coding | 82+ | 65+ | below 45 |
| Agentic / multi-step | BenchLM agentic | 82+ | 65+ | below 45 |

Anything else is tier 3.

## Scores and tiers

Scores read on 2026-12-23. Sources: [overall](https://benchlm.ai/best/overall), [coding](https://benchlm.ai/coding), [agentic](https://benchlm.ai/agentic).

| Model | Overall | Coding | Agentic | Chat / RAG | Summar. | Classif. | Code | Agentic |
|---|---|---|---|---|---|---|---|---|
| GPT-6.3 Astra | 95.2 | 96.3 | 94.9 | 1 | 1 | 1 | 1 | 1 |
| GPT-6.2 Sol | 85.4 | 81.9 | 87.1 | 1 | 1 | 1 | 2 | 1 |
| GPT-6.1 Terra | 80.8 | 80.6 | 83.3 | 2 | 2 | 2 | 2 | 1 |
| GPT-6 Luna | 61.2 | 62.3 | 63.2 | 3 | 2 | 2 | 3 | 3 |
| Claude Fable 5.2 | 93.2 | 92.2 | 92.8 | 1 | 1 | 1 | 1 | 1 |
| Claude Opus 5.6 (scores from 5.5) | 82.5 | 87.7 | 87.0 | 1 | 1 | 1 | 1 | 1 |
| Claude Sonnet 5.6 (scores from 5.5) | 77.5 | 86.1 | 81.5 | 2 | 2 | 2 | 1 | 2 |
| Claude Haiku 5.5 | 63.3 | 66.7 | 68.5 | 3 | 2 | 2 | 2 | 2 |
| Gemini 4 Carbon | 88.9 | 92.2 | 88.9 | 1 | 1 | 1 | 1 | 1 |
| Gemini 4 Neon | 92.6 | 92.7 | 92.3 | 1 | 1 | 1 | 1 | 1 |
| Gemini 4 Hydrogen | 78.9 | 76.5 | 81.8 | 2 | 2 | 2 | 2 | 2 |
| Gemini 3.5 Flash-Lite | 48.0 | 46.0 | 43.5 | 3 | 3 | 2 | 3 | – |
| Gemini 3.1 Flash-Lite | 42.4 | 40.7 | 40.6 | 3 | 3 | 2 | – | – |
| Mistral Large 4 | 55.9 | 61.5 | 54.7 | 3 | 3 | 2 | 3 | 3 |
| Mistral 5 Flash | not ranked | not ranked | not ranked | 3 | 3 | 2 | 3 | 3 |
| Mistral 5 Nano | not ranked | not ranked | not ranked | 3 | 3 | 2 | 3 | 3 |
| Ministral 3 (3B) | not ranked | not ranked | not ranked | 3 | 3 | 3 | – | – |
| DeepSeek V4 Pro | 61.0 | 57.7 | 59.9 | 3 | 2 | 2 | 3 | 3 |
| DeepSeek V4.1 Flash | 78.8 | 86.0 (estimate) | 76.4 | 2 | 2 | 2 | 2 | 2 |
| gpt-oss-120b (Groq) | 37.2 | 41.5 | 30.3 | 3 | 3 | 3 | – | – |
| gpt-oss-20b (Groq) | 29.9 | 32.6 | 20.9 | 3 | 3 | 3 | – | – |

## Where I used judgment

- **The cut-offs.** A score is published; where "good enough" starts is my call. I put the lines in natural gaps. For the overall score, nothing in our table falls between 77.5 (Sonnet) and 63.3 (Haiku), so 65 splits a real gap. The frontier line is closer: 82 falls between Opus (82.5) and Terra (80.8), and a small change in either score would flip it.
- **Lower bars for simple tasks.** Classification has short, fixed answers, so a much weaker model can do it well. Summarising supplied text sits in between. The benchmarks don't measure either directly, which makes these two rows the least certain.
- **Claude Opus 5.6 and Sonnet 5.6** are too new to be ranked. I used the scores of the 5.5 versions. The [Artificial Analysis index](https://artificialanalysis.ai/leaderboards/models) puts Opus 5.6 first of the models here (65) and Sonnet 5.6 level with Gemini 4 Neon (59), so this may undersell both.
- **Mistral 5 Flash and Nano** aren't in the BenchLM rankings either. Artificial Analysis gives them 37 and 33, next to Claude Haiku 5.5 at 34, but I had only that one source, so I kept them in tier 3 except for classification.
- **Ministral 3 (3B)** has no score in either source. It's the smallest model in the table, so it's offered only when the user picks "cheapest that works", and never for code or agents.
- **DeepSeek V4.1 Flash** has a frontier-level coding score, but BenchLM marks it as an estimate. An estimate can't put a model in tier 1.
- **One main source.** BenchLM combines many public benchmarks into one score, which keeps the comparison consistent but means I inherit its weighting. The two sources disagree in places: GPT-6 Luna and Mistral Large 4 score the same on Artificial Analysis (24), while BenchLM puts Luna ahead.

## What changed on Day 6

My first version placed models by how each provider describes them. When I checked that against benchmarks, some placements were wrong. DeepSeek V4.1 Flash was marked "not suitable" for agents and scores 76.4. Mistral Large 4 and gpt-oss-120b were in the same tier as Claude Sonnet and score far below it. I replaced the hand-made table with the rule above.

No benchmark knows your prompts. Test a recommended model on your own examples before you switch.
