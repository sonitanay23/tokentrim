# Shrinkray

Shrinkray is a free tool that shows engineers and founders how much of their LLM API bill they could cut. You describe your workload (a form, or plain English), and it works out what you spend today, which cheaper models still meet your quality bar, and which caching, batch and routing discounts you're missing. It's also a lead-generation tool for Meterline, a fictional company that sells discounted LLM capacity.

**Live:** https://tokentrim-plum.vercel.app

## Screenshots and demo

**Demo video (1 minute, silent with captions):** https://github.com/sonitanay23/tokentrim/blob/main/docs/shrinkray-demo.mp4

![Landing page](docs/screenshots/1-landing.png)

![Savings report](docs/screenshots/2-report.png)

![Shared report on a phone](docs/screenshots/3-shared-mobile.png)

## Quick start

You need Node.js 22 or newer.

```
git clone https://github.com/sonitanay23/tokentrim.git
cd tokentrim
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The calculator, results and share links work with no keys at all. Keys only switch on the extras:

| Variable | Needed for | If it's missing |
|---|---|---|
| `GEMINI_API_KEY` | Plain-English intake | The form still works by hand |
| `GEMINI_MODEL` | Optional: a different intake model | Uses `gemini-3.1-flash-lite` |
| `SUPABASE_URL`, `SUPABASE_SECRET_KEY` | Saving leads | The form says saving is off; share links still work |
| `RESEND_API_KEY`, `EMAIL_FROM` | Emailing the report | The lead is saved and the user is told no email was sent |

To set up the database, run `supabase/schema.sql` once in the Supabase SQL editor.

Checks (the same ones CI runs): `npm run lint`, `npm run typecheck`, `npm test`.

## Deploy

1. Import the repo in Vercel. No build settings need changing.
2. Add the environment variables above under Settings → Environment Variables.
3. Redeploy so they take effect. After that, every push to `main` deploys.

## Decisions

1. **AI fills in the form; plain code does the maths.** The LLM only turns a description into form fields, and the user checks them before anything is calculated. An LLM doing the sums would be faster to build, but nobody should trust a savings figure they can't trace.
2. **The report lives in its own link, not in the database.** The workload is packed into the URL, so sharing is instant, costs nothing and can't leak an email or company name. The cost is a long URL, and a shared report can't be deleted or changed later. It also recalculates at today's prices, so an old link can show a different number.
3. **Discounts are applied one after another, starting with the model change.** This gives a smaller number than adding up each discount separately, but it's the real one: caching savings on a model you're about to drop don't exist.
4. **Rate limits and the spend cap live in server memory, not Redis.** That's one less service to run, but each server instance counts separately and forgets on restart. I set the daily cap at $1 instead of the allowed $5 to leave room for that.
5. **A lead is saved before its email is sent.** If the email fails, the lead is kept and the user is told the truth. Sending first, or treating both as one step, would lose leads whenever the email provider has a bad minute.

## More

[ARCHITECTURE.md](ARCHITECTURE.md) · [GTM.md](GTM.md) · [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md) · [METRICS.md](METRICS.md) · [LANDING_COPY.md](LANDING_COPY.md) · [RETRO.md](RETRO.md) · [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md) · [MODEL_TIERS.md](MODEL_TIERS.md) · [PRICING_SOURCES.md](PRICING_SOURCES.md) · [PROMPTS.md](PROMPTS.md) · [TESTS.md](TESTS.md) · [BUILD_LOG.md](BUILD_LOG.md)
