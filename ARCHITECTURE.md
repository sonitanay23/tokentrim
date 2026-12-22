# Architecture

## System diagram

```mermaid
flowchart TD
  U[Visitor's browser] -->|describes workload| I[POST /api/intake]
  I -->|JSON mode + schema| G[Gemini 3.1 Flash-Lite]
  G --> V{Valid against zod schema?}
  V -->|yes| R[User reviews the form, guesses marked]
  V -->|no, timeout or cap reached| M[Manual form]
  M --> E
  R --> E[Cost engine, runs in the browser]
  P[(Price table and quality tiers, in code)] --> E
  E --> S[Results page]
  S -->|packs workload into the link| L["/r/token: public report + Open Graph image"]
  S -->|email + token| A[POST /api/lead]
  A -->|recalculates savings, then saves| D[(Supabase: leads)]
  A -->|then sends| X[Resend email with report link]
```

## From plain English to final report

1. The visitor types a description of up to 2,000 characters.
2. `/api/intake` checks the length, the per-IP rate limit and the daily spend cap, then calls Gemini with a fixed system prompt and a JSON schema.
3. The answer is checked again in our own code with the schema the manual form uses. Invalid lines are dropped and counted, not repaired.
4. The form fills in, with guessed values marked. Nothing is calculated until the visitor confirms.
5. The cost engine (`src/lib/engine`) runs in the browser. It's a pure function: workload in, report out, no network. It applies the levers in a fixed order: cheaper model, routing, caching, batch, committed discount. Each works on the cost left by the one before.
6. "Get share link" packs the workload into a URL. The report page unpacks it, checks it against the schema and runs the same engine on the server, so a link can't show a made-up number.
7. "Email me this report" sends the email address and the same packed workload to `/api/lead`. The server recalculates the savings, saves the lead, then sends the email.

## Why this stack

- **Next.js on Vercel.** One project covers the page, two small API routes, the share pages and the generated preview images. Share pages must be rendered on the server because link previews don't run JavaScript. A plain React app would have needed a separate backend.
- **TypeScript and zod.** The engine is mostly numbers with units, where a mixed-up field gives a wrong but believable answer. One zod schema guards the form, saved browser data, LLM output and share links.
- **Supabase, called over its REST API.** It's hosted Postgres with a dashboard where a sales team can read leads. We do a single insert, so there's no client library.
- **Resend.** One HTTP call to send an email.
- **Tailwind.** No component library: the interface is a form, cards and one chart.

## Keeping LLM cost and latency bounded

| Limit | Value | When it's hit |
|---|---|---|
| Input length | 2,000 characters | Rejected before any LLM call |
| Output length | 2,048 tokens | The answer is cut off, fails validation, and the manual form stays |
| Requests per IP | 5 per 10 minutes | "Too many requests", manual form stays |
| Daily spend | $1, against the $5 allowed | AI helper off until midnight UTC, manual form stays |
| Time per call | 15 seconds | Falls back to the manual form |

A failed call is counted at its worst-case cost, because we can't see what it really used. The only retry is for a 503 ("model overloaded"), at most twice and inside the same 15 seconds. Those calls are turned away before any answer is generated, so they shouldn't add cost.

**The weak spot:** these counters are in server memory. Each running instance has its own, and they reset on a redeploy, so with more than five busy instances the total could pass $5. A budget limit on the Google Cloud project is the real backstop.

## Protecting the lead form

- 5 submissions per 10 minutes per IP, and a 6,000-character limit on the request.
- A hidden field that only bots fill in. They get a normal-looking success reply and nothing is saved.
- The email contains only our own words and calculated numbers, never text from the form, so it can't be used to send someone a message.
- At most 80 emails a day per instance, under Resend's free limit of 100. Past that, leads are still saved and the user is told no email went out.
- The `leads` table has row-level security on and no public policies. Only the server's secret key can write to it.

## At 10,000 reports a day

Calculating reports costs almost nothing because it happens in the browser. The pressure is elsewhere:

1. **Move the counters to Redis** (Upstash, for example), so limits and the spend cap are shared by all instances. This is the first thing I'd change.
2. **Raise the LLM budget on purpose.** One intake call costs a fraction of a cent, but $1 a day won't cover this volume. I'd also cache answers for identical descriptions.
3. **Send email from a queue.** Today the visitor waits for Resend, and a failed email isn't retried. A queue would fix both. It also needs a paid email plan.
4. **Store reports with short ids.** Shorter links, the ability to delete one, and a record of the prices used on the day it was made.
5. **Cache Open Graph images at the edge,** since a popular link is fetched over and over by social sites.
6. **Move prices to a database with a daily check,** so a price change doesn't need a deploy, and price-drop alerts can run from it.
