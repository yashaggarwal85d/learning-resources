# Outline: Design a Distributed Rate Limiter

**Outcomes.** Choose an algorithm and justify it in bytes and error. Show why read-then-write over-admits, and fix it. Place the counter (central, split, leased) and bound the error. Decide fail-open or fail-closed per rule, with the downtime it costs.

**Canvas.** 600 wide. Steps with room use 460 high; steps with a question or a takeaway use about 290, because a phone gives them a third of the screen. In both, boxes stay put. White dots are requests, red is over-admitted or refused or down, pale blue is the second series.

## Steps and storyboard

| # | Step | Fig and motion | Final frame |
|---|---|---|---|
| 1 | Hook: limit 100, 20,000 pass | 200 cells light one by one, each letting 100 through; the total **counts** up | 20,000 in red beside the limit, 100 |
| 2 | Requirements | Cards travel from the middle to In and Cut; three targets land | Two columns and three targets, locked on |
| 3 | Scale | The ladder: each rung counts to its value | 1,041,667 checks a second |
| 4 | Predict: what forces a second machine? | Two empty gauges; after the answer, memory barely fills and checks split into 27 blocks | 1.8 GB fits; 27 shards |
| 5 | Data model and API | Rule, state and call cards arrive; a request **draws** through them | One rule, one key, one call |
| 6 | High-level design | Boxes added one failure at a time; dots travel; one comes back red | The architecture |
| 7 | Fixed window | The counter **draws** up to 100, resets, draws up again | 200 in two seconds, locked on |
| 8 | Sliding windows | The window slides 15 s into the new minute; the estimate counts to 49.5 | 42 × 0.75 + 18, and 21.9 GB against 2.6 |
| 9 | Predict: the bucket's worst minute | After the answer the passed curve jumps to 100 and **draws** to 200; burst 10 in blue | 200 against 110 |
| 10 | Token or leaky bucket | Ten requests leave together on one lane, every half second on the other | Both lanes |
| 11 | Predict: the last token | Two servers read 1, both write 0 | Both pass; lab bars 2,000 and 100 |
| 12 | Where to count | Three rows: one hot box, four lit cells of many, batches | Three placements with the failure of each |
| 13 | Leasing | Batches travel down, dots spend them locally; the calls **count** down | 347,222 to 1,737 |
| 14 | Tiers | Two lanes debit five tries against a refusing global tier | 0 tokens left against 5 |
| 15 | Predict: fail closed | Bars after the answer: 4.3 and 47.5 minutes | The rule decides |
| 16 | Recap | The architecture draws itself with the number that justified each box | Whole design |
| 17 | Defend it: three regions | Static thirds against moving shares | 733 against 1,000 |

**Engagement arc.** Hook 1; predictions 4, 9, 11, 15, 17; surprising numbers 1, 9, 11, 13; takeaways 6, 7, 9, 11, 13, 14, 15; recap 16. No takeaway before step 6 (QUALITY #59, #64).

**Predictions and why the wrong answers tempt.** 4: memory, because "100 million users" sounds like storage. 9: 100, because the rate is 100 a minute. 11: one, because Redis runs commands one at a time. 15: barely changes, because the limiter is small. 17: one global counter, because it is exact.

## Claims

Sourced: Cloudflare (0.003% of 400 million requests; counting per data centre; caching the block verdict), Stripe (token bucket, fail open, dark launch), Figma (the race), GitHub (sharding in the app, evicted counters, stale replicas), DynamoDB (central count, local buckets, refill every few seconds), Builders' Library (divide by servers assumes even traffic; hot spot), Envoy (20 ms, `failure_mode_deny`, two stages), API Gateway (targets, not ceilings), RFC 6585 (429, Retry-After), Redis (scripts atomic and blocking; one slot).
Measured: bytes per key, script throughput, the race (`lab/redis_lab.py`). Computed: everything else (`examples.py`). Assumed: users, requests per user, peak factor, servers, active callers, the 5 ms budget.

## Ledger

Introduces `sd-interview-shape`, `sd-scale-estimate`, `rate-limit-algorithms`, `token-bucket`, `atomic-counter-script`, `leased-tokens`, `fail-open-closed`, `hot-key`. Uses none.

## Progress

Built, fact-checked and reviewed on 2 January 2027; see `FACT-CHECK.md` and `REVIEW.md`.
