# Metrics

## North Star: qualified reports per week

A qualified report is one where the visitor used their own numbers, the saving is above $1,000 a month, and they left an email or asked for a call.

It needs both sides to win. The visitor found something worth acting on, and Meterline got a lead it can actually sell to. Traffic alone could be all hobby projects, and emails alone could be people with nothing to save.

Daily active users would be the wrong measure. A team checks its LLM bill a few times a year, so someone who gets an answer and leaves is a success.

## Three inputs that drive it

1. **Completion rate:** visitors who start describing a workload and reach a result. This shows whether the form and the plain-English box work.
2. **Trust rate:** people with a result who leave an email, copy the share link or ask for a call. They only do that if they believe the number.
3. **Reports per share:** new reports started from a shared link, divided by links copied. This shows whether the growth loop works.

## What I'd track first

In this order:

1. Result shown, with the saving in broad bands (under $50, $50 to $1,000, over $1,000) and whether it's the untouched example
2. Email left or call requested. This is already stored in the leads table.
3. AI intake: worked, failed, and how many guessed fields the visitor changed. If people keep correcting the same field, the prompt is wrong.
4. Share link copied, and reports started from a shared page

I wouldn't record what people type into the description box, because it can contain company details.

**Not built yet:** only leads are recorded today. The other events are the next thing I'd add.

## What would make me change direction

After 200 reports with people's own numbers:

- **Fewer than 10% above $1,000 a month:** we're reaching the wrong people. I'd stop posting in developer communities and use Meterline's own prospect list.
- **Trust rate under 5% on reports above $1,000:** people see a big number and walk away, so they don't believe it. I'd stop working on traffic and build the live spot-check, where they compare both models' answers on their own prompt.
- **Reports per share under 0.1 after 100 shares:** the loop doesn't work, and growth has to come from search and price-change posts.

The second would worry me most. More traffic can't fix a number nobody trusts.
