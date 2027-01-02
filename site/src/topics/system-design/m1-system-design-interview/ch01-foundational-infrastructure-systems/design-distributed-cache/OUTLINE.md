# Outline: Design a Distributed Cache

**Outcomes.** Size a cache from a hit-rate target. Choose a write policy by what it can lose. Stop a stampede. Explain the stale-set race and its fix. Say what the database sees when a node dies.

**Canvas.** 600 wide; 460 high for roomy steps, about 290 for steps with a question or a takeaway (phones). White dots are requests, red is a miss storm, a loss or a wrong value, pale blue is the second series.

## Steps and storyboard

| # | Step | Fig and motion | Final frame |
|---|---|---|---|
| 1 | Hook: 99% to 98% | The hit bar loses a sliver; the database bar doubles past its limit | 17,361 to 34,722, limit 20,000 |
| 2 | Requirements | Cards to In and Cut, three targets land | Targets locked on |
| 3 | Scale | The ladder counts up | 22 nodes |
| 4 | Predict: memory for 99% | After the answer, the hit curve **draws**: steep, then flat | 10% of items gives 89%; 99% needs 81% |
| 5 | Data and API | Read path then write path, dot by dot | Get, miss, fill; write, delete |
| 6 | High-level design | Boxes added, one node goes red and the rest stay | The architecture |
| 7 | Predict: hash mod N | 92 cells; after the answer the moved ones light red | 96% moved |
| 8 | The ring | A 23rd node lands on the ring and takes one arc | 4.3% moved |
| 9 | Eviction | LRU and LFU bars; the scan arrives and LRU falls | 71.8 to 58.1 against 77.3 to 75.9 |
| 10 | Write policies | Three lanes, dots in the order each policy writes | What each can lose |
| 11 | Predict: a hot key expires | 200 clients; after the answer all 200 turn red, then one | 200 against 1 |
| 12 | Refresh before expiry | Timeline: soft TTL, one refresh, old value served | 200, 41, 1 |
| 13 | Predict: the late fill | Sequence between A, cache, database, B | Cache 42, database 43 |
| 14 | A node dies | 22 nodes, one red; the database bar jumps | 95,486 against 20,000 |
| 15 | Recap | The architecture draws with its numbers | Whole design |
| 16 | Defend it: one key | One node over its limit; then copies | 300,000 to 200 |

**Engagement arc.** Hook 1; predictions 4, 7, 11, 13, 16; surprising numbers 4, 7, 11, 14; takeaways 6, 8, 10, 11, 13, 14; recap 15.

**Predictions and why the wrong answers tempt.** 4: 20%, because of the 80/20 rule. 7: 4%, because only one node was added. 11: one, because the key is one key. 13: 43, because the delete came after the write. 16: more nodes, because that fixed everything before.

## Claims

Sourced: leases and 17K/s to 1.3K/s, Gutter at about 1%, warmup (Facebook); XFetch; sampled LRU (Redis); Zipf-like popularity (Twitter); ketama's 100 to 200 points; soft and hard TTL (Amazon); order of write and delete (Azure); the late fill (Meta).
Measured: `lab/cache_lab.py`. Computed: `examples.py`. Assumed: 5 cached reads a request, 1 billion items of 1,000 bytes, a database good for 20,000 reads a second, 80,000 reads a second planned per node, popularity 1/rank.

## Ledger

Introduces `consistent-hashing-ring`, `eviction-policy`, `cache-write-policies`, `cache-stampede`, `cache-invalidation-race`. Uses `sd-scale-estimate`, `hot-key`, `fail-open-closed`.
