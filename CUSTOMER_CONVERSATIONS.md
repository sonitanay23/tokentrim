# Customer conversations

> **Important: these are simulated interviews, not conversations with real people.**
> I couldn't arrange real interviews in time, so the three interviews below were generated with an AI tool to represent three typical users. The quotes are illustrative and the spend figures are estimates, not verified statements. I've used them as hypotheses to test, and I'll replace each one with a real conversation as soon as I can hold one.

## Simulated interview 1: student building AI projects

- **Profile:** computer engineering student building side projects (solo or 1–2 collaborators)
- **Approx. monthly LLM spend:** ₹500–₹1,500 (about $6–$18)
- **Uses:** chat, document summaries, PDF extraction and search, mostly on OpenAI and Gemini

**Quotes (simulated):**
- "I choose a model based on the task rather than assuming one model is best for everything."
- "I try to set usage limits so a prototype does not create an unexpected bill."
- "A small trial using my own data would be more convincing than a generic savings estimate."

**Most surprising:** even at a few hundred rupees a month, the worry is a surprise bill, not the average cost. A cheaper model that causes extra debugging isn't really cheaper.

**What it means for the product:** this persona will almost always land below the $50/month threshold, so the honest "you're already running lean" result matters more than I expected. It supports keeping that message prominent instead of inventing savings for small users.

## Simulated interview 2: founder of a very small startup

- **Profile:** founder and product builder, 1–3 person team
- **Approx. monthly LLM spend:** ₹1,700–₹4,300 (about $20–$50)
- **Uses:** an AI assistant, summarisation, document understanding and agent-style workflows on OpenAI and Gemini

**Quotes (simulated):**
- "We watch the bill closely and avoid adding expensive AI features unless they improve the user experience."
- "Engineering time is limited and the current volume is modest."
- "It should run an evaluation set, compare output quality and latency, include retries and failures in the cost."

**Most surprising:** engineering time matters as much as the API bill. A switch that needs new prompts, retries or human review can be a false saving.

**What it means for the product:** it supports the trade-off column in the results, which states the switching effort of each option ("same provider, so a one-line model change" vs "new provider: new API key, re-test your prompts"), so a time-poor founder can pick the easy change, not just the cheapest model.

## Simulated interview 3: developer integrating AI APIs

- **Profile:** software developer on a 2–5 person product team
- **Approx. monthly LLM spend:** ₹3,000–₹8,000 (about $35–$95)
- **Uses:** chat, structured extraction, classification, code assistance and RAG, on OpenAI, Gemini and smaller hosted models

**Quotes (simulated):**
- "I prefer routing different tasks to different models instead of making one model handle everything."
- "Batch pricing is useful for offline workloads such as bulk classification or document processing."
- "The report should show quality regressions, latency distributions, total cost including retries."

**Most surprising:** the answer often isn't replacing one model with another, but routing different tasks to different models and using caching and batch only where they fit.

**What it means for the product:** it supports treating routing as its own lever and applying batch pricing only to the share of traffic the user says can wait, never to live chat. It also points to the next feature: a spot-check that runs the user's own prompt on both models, since all three personas said they'd only trust a saving after testing it on their own data.

