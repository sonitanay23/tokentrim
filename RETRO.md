# Retro

## 1. The hardest bug, and how I found it

Saving a lead worked in every test and failed on the live site.

The first message was "Saving is switched off right now". That one was simple: I had added the Supabase keys in Vercel, but Vercel only uses new keys after a fresh deploy. I redeployed and expected it to work. The message changed to "We couldn't save that".

That change helped, because it meant the site could now see the keys and something later was failing. The database table was there and empty, so nothing was getting through. The page couldn't tell me more, so the next place to look was the Vercel log. It said the key was "an invalid header value", and the printed key was split across two lines. When I copied the key out of the Supabase page, a line break had come with it. Vercel hides the value once it's saved, so there was no way to see that on the settings page.

The same log line showed a worse problem: my own error message had written the secret key into the log.

The fix removes spaces and line breaks from every key when it's read, and hides keys in anything that gets logged. Both have tests now. The tests had passed before because they used a clean fake key. They checked my code, not my copy and paste.

## 2. A decision I reversed

I changed how the tool decides which models are good enough.

On Day 2, models were sorted into three quality tiers by how each provider describes them. Flagship models went at the top, small ones at the bottom, with a few changes by hand for tasks like coding. It was quick and it looked sensible. MODEL_TIERS.md even had a note saying the evidence was weak and benchmark links still had to be added.

On Day 6 I went to add those links, and the scores didn't agree with the tiers. DeepSeek V4.1 Flash was marked "not suitable" for agent work, but it scored 76 on an agent leaderboard, higher than Claude Haiku, which I was recommending. Mistral Large 4 and gpt-oss-120b were in the same tier as Claude Sonnet and scored far below it.

I could have moved those three models and added the links. But then the table would still have been my opinion with sources attached afterwards. So I replaced it with a rule: a published score for each task, and fixed cut-offs. Where the cut-offs sit is still my judgment, and the file says so.

What changed my mind was that the first version couldn't be checked by anyone else. I should have collected the scores on Day 2, before writing the tiers, not on the last day.

## 3. How the intake prompt evolved

The input that broke it was the example from the brief:

> "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."

The first version returned 200,000 requests a month for the nightly job. If the job tags 200k tickets every night, the real number is 6 million, so the cost was 30 times too low. It looked like a normal answer, which made it easy to miss.

The prompt had a rule for "per day", but nothing for words like "nightly" or "weekly". The sentence is also unclear to a person: it could mean 200k a night or 200k in total.

I made two changes to the prompt. A count on a scheduled job is now treated as per run, unless the user says it's a monthly total. The model also has to mark that number as a guess and explain how it read it.

Then I found that the page was throwing those explanations away, so nobody would have seen them. Now they appear in the review step: "Nightly job: 200k tickets * 30 days = 6M requests/month."

I tested the opposite case too. "90k documents a month in a nightly batch job" correctly stays at 90k. The lesson was that when a sentence is unclear, showing the guess is better than hiding it.

## 4. How I used AI coding tools

I used Claude for most of this project, and I want to be clear about how much. It wrote most of the code and tests, and the first drafts of the documents, including this one. It also looked up prices and benchmark scores. I chose the direction, tested the app on my own machine, set up the accounts, made the commits, and decided what to keep. I rejected the first design because it looked lifeless, and the dark version came from that.

I didn't trust it with secrets. I created and pasted every API key myself, and none of them went into the chat on purpose or into the repo.

One time it was wrong: the call to Gemini. The code followed an example from Google's documentation and all the tests passed. When I ran it with a real key, every request failed, and the app only said the AI "didn't answer in time". After we logged the real error, Google's reply showed that it rejected one of the settings. Switching to the older setting fixed it.

It was also wrong about prices. The Day 1 table used an old list of Google's models, and that wasn't noticed until the live pages were checked again on Day 6. I should have opened those pages myself on the first day. Passing tests and confident answers don't prove that something is true.

## 5. Self-rating

- **Discipline: 7/10.** I committed on all six days and kept the build log going, but I left the customer conversations far too late.
- **Code quality: 7/10.** The cost engine is typed, tested and separate from the interface. The rate limits only live in server memory, which wouldn't be enough for real traffic.
- **Design sense: 6/10.** I could tell that the first version looked lifeless and pushed for a better one, but I relied on AI to build it.
- **Problem-solving: 7/10.** I got better at reading the real error before changing anything. At the start of the week I trusted the message on the page.
- **Product thinking: 7/10.** I'm happy that the tool tells people when they have nothing to save, and shows which numbers it guessed. I still haven't proved that people trust the savings figure enough to act on it.

If I did this week again, I'd talk to users on Day 1 and check every price on the live page before writing any code. Both would have changed what I built, and both were harder to fix at the end.
