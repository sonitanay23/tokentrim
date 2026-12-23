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
| breaks a price tie in favour of the current provider | When two models cost the same, the user stays with the provider they already have. |
| rates every priced model and rejects weak models for agent work | No model in the price table is missing from the tiers, and low scorers are never offered for agents. |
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

## LLM intake validation (`src/lib/intake/parse.test.ts`)

| Test | What it covers |
|---|---|
| accepts a valid answer and keeps the inferred fields | A well-formed answer becomes workload lines with ids, and the "guessed" fields survive. |
| rejects text that isn't JSON | A chatty non-JSON reply fails cleanly with a message, so the form falls back to manual. |
| strips ```json fences that some models add | Fenced JSON is still accepted. |
| drops a line with a made-up model or impossible numbers, keeps the rest | A model id not in our price table, or a share of 70 instead of 0.7, drops that line only and counts it. |
| fails with the model's note when nothing usable came back | An empty answer shows the model's explanation instead of an empty form. |
| rejects an answer with the wrong shape | JSON with the wrong top-level keys is rejected. |

## LLM call (`src/lib/intake/gemini.test.ts`)

| Test | What it covers |
|---|---|
| retries when Gemini is overloaded, then succeeds | Two 503s followed by an answer still fills in the form. |
| gives up after two retries, and never retries other errors | Three calls at most on 503, and exactly one on a 400. |

## Share links (`src/lib/share.test.ts`)

| Test | What it covers |
|---|---|
| round-trips a workload and drops free-text labels | A shared link rebuilds the same workload, and labels (which might contain a company name) are never included. |
| rejects a tampered or broken link | Garbage, or a link edited to use a model we don't price, shows a 404 instead of a wrong report. |

## Abuse protection (`src/lib/intake/guard.test.ts`)

| Test | What it covers |
|---|---|
| rate limits each IP separately and frees up after the window | 5 requests per 10 minutes per IP (tested with a smaller limit). |
| stops LLM calls once the daily budget is used, and resets the next UTC day | The daily spend cap blocks calls that could go over budget. |

## Lead capture (`src/lib/leads/leads.test.ts`)

The database and email provider are faked, so these run offline.

| Test | What it covers |
|---|---|
| cleans the email and treats blank optional fields as missing | Emails are trimmed and lower-cased; empty company, role and spend band aren't stored as "". |
| rejects a bad email, an unknown spend band and over-long text | Bad input never reaches the database. |
| links to the report and shows the calculated saving | The email has the right link and savings figure. |
| saves the lead with server-calculated savings, then sends the email | A savings figure sent by the browser is ignored; the server works it out itself. |
| keeps the lead and says so when only the email fails | An email outage doesn't lose the lead or tell the user it was sent. |
| ignores bots that fill the hidden field | Nothing is saved or sent. |
| rate limits repeated submissions from one IP | The sixth try in 10 minutes is refused. |

## Secrets (`src/lib/secrets.test.ts`)

| Test | What it covers |
|---|---|
| removes line breaks and spaces picked up when pasting a key | A key pasted with a line break still works; a blank one counts as missing. |
| hides keys in error messages before they are logged | An error that quotes the key is cleaned before it reaches the server log. |
