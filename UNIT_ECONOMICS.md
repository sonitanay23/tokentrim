# Unit economics

All figures are assumptions for a fictional company. I've stated each one so it can be challenged.

## What a customer is worth

The tool has an awkward effect: it shrinks the bill Meterline wants to sell against. A team spending $15,000 a month might need only $5,000 of capacity after switching models and turning on caching. So I value a customer on the bill **after** the savings.

| Assumption | Value |
|---|---|
| Customer's optimised usage at list price | $5,000 a month |
| Meterline charges 20% off list | $4,000 a month |
| Meterline's cost of that capacity (68% of list, bought in bulk) | $3,400 a month |
| Gross profit | **$600 a month (15% margin)** |
| Months counted | 18 |
| **Customer value** | **$600 × 18 = $10,800** |

At 3% monthly churn the average customer would stay about 33 months. I count 18 because model prices fall quickly and a customer can leave when they do.

Contract value is $4,000 × 12 = **$48,000 a year**.

## From report to customer

| Step | Rate | Per 1,000 reports |
|---|---|---|
| Report completed | | 1,000 |
| Shows savings above $1,000 a month | 25% | 250 |
| Books a call | 8% of those | 20 |
| Becomes a customer | 20% of calls | **4** |

That's 0.4% of all reports.

## Cost to win a customer, by channel

These cover the first three months. There's no ad budget, so the cost is people's time at $50 an hour. Each win also takes about 10 hours of sales time across five calls at $75 an hour, which adds $750.

| Channel | Reports | Hours | Time cost | Customers | Marketing cost each | Total cost each |
|---|---|---|---|---|---|---|
| Show HN and Product Hunt | 600 | 40 | $2,000 | 2.4 | $833 | $1,583 |
| Answering threads | 150 | 30 | $1,500 | 0.6 | $2,500 | $3,250 |
| Newsletters | 250 | 15 | $750 | 1.0 | $750 | $1,500 |
| Shared links | 100 | 5 | $250 | 0.4 | $625 | $1,375 |
| Meterline's own prospects (4% convert) | 50 | 10 | $500 | 2.0 | $250 | $1,000 |
| **Total** | **1,150** | **100** | **$5,000** | **6.4** | **$781** | **$1,531** |

Running the tool barely registers: one AI intake costs about a fifth of a cent, and the maths runs in the visitor's browser.

## What it takes to be profitable

A report costs $5,000 ÷ 1,150 = **$4.35** to bring in.

- **Break-even:** $4.35 ÷ ($10,800 − $750) = **0.04%** of reports becoming customers.
- **Healthy** (a customer worth 3x their cost, so at most $3,600 each): $4.35 ÷ ($3,600 − $750) = **0.15%**.

My 0.4% estimate leaves room to be wrong by more than half. The margin is what worries me. If Meterline's capacity costs 75% of list instead of 68%, gross profit drops from $600 to $250 a month and a customer is worth $4,500. Answering threads would then barely pay for itself.

## $1M ARR in 18 months

- $1,000,000 ÷ $48,000 = **21 active customers** at month 18.
- Allowing two months for the first deal to close leaves 16 months of adding customers. At 3% monthly churn, that takes about **1.6 new customers a month**, or 26 in total.
- At 0.4%, that means **about 6,500 reports, or 400 a month**.

What would have to be true:

1. **The tool keeps getting traffic after launch.** 400 reports a month for 16 months won't come from one good day on Hacker News. Search, price-change posts and shared links have to carry it.
2. **One report in four shows real savings.** If mostly hobby projects show up, this fails even with high traffic.
3. **Customers are big enough.** At $2,000 a month of optimised usage instead of $5,000, we'd need 52 customers, and about 16,000 reports.
4. **Meterline holds its margin** while list prices keep falling.

I'd test the second one first. It's the cheapest to check, and 100 reports would answer it.
