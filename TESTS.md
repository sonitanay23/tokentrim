# Tests

Run all tests with:

```
npm install
npm test
```

CI runs the same command, plus lint and type-check, on every push to `main` (`.github/workflows/ci.yml`).

## Cost engine (`src/lib/engine/engine.test.ts`)

| Test | What it covers |
|---|---|
| computes current monthly cost from per-token list prices | Base cost math: requests x (input tokens x input price + output tokens x output price), checked against a hand-worked $7.00. |
| only recommends models that meet the quality need | "Must stay frontier" only gets tier-1 models; "cheapest that works" gets the cheapest eligible option. |
| never recommends a model that costs more than the current one | If the current model is cheaper than every suitable alternative, the user stays put instead of being upsold. |
| does not double count: caching is priced on the new model and savings add up exactly | Caching savings are computed on the recommended model, not the one being replaced, and the per-lever savings add up exactly to current minus optimised cost. |
| applies the batch discount only to the share of traffic that can wait | 40% batchable traffic at 50% off gives exactly a 20% saving on a hand-worked example. |
| does not stack batch and caching where the provider doesn't allow it | On Groq, a batched request takes the cheaper of the two discounts, not both. |
| applies Meterline's committed discount last, on what is left | The 20% committed-capacity discount is taken off the cost after every other lever. |
| flags small workloads as already efficient instead of inventing savings | A tiny workload on the cheapest suitable model is reported as already efficient. |
| totals the report across lines and annualises the saving | Multi-line reports: per-lever totals match the overall saving, and annual = monthly x 12. |

## Pricing table (`src/lib/pricing/models.test.ts`)

| Test | What it covers |
|---|---|
| covers at least six providers | The brief's minimum provider coverage. |
| has unique model ids | No duplicate entries. |
| gives every provider a flagship and a small model | Each provider has a top and a smallest model to compare against. |
| has positive prices, cheaper cache reads, a source URL and a date | Basic sanity on every price, and every price traces to a source. |
| looks models up by id | `getModel` returns the right model, and `undefined` for unknown ids. |

## Still to add

- At least 2 tests on validating LLM output for the plain-English intake (Day 4).
