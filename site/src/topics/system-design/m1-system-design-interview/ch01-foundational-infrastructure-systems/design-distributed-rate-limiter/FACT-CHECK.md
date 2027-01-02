# FACT-CHECK: sd.design-distributed-rate-limiter

Adversarial fact-check, self-review, 2 January 2027. Each claim was re-derived from the fetched source text, from `examples.py` (executed) or from `lab/redis_lab.py` (executed on Redis 7.0.15). No independent reviewer.

## Claims

| # | Claim | Evidence | Status |
|---|---|---|---|
| 1 | 200 servers counting alone let 20,000 through at a limit of 100 | Arithmetic, `examples.py` | Confirmed |
| 2 | 115,741 average, 347,222 peak, 1,041,667 checks a second | `examples.py`, from stated assumptions, labelled "our assumptions" | Confirmed |
| 3 | 179 bytes a bucket; 1.8 GB for 10 million callers | Lab, then `examples.py` (1.79) | Confirmed |
| 4 | About 45,000 scripts a second in one process; 27 shards at a planned 40,000 | Lab: 48,373 / 44,400 / 45,662. Client and server shared the VM, so this is our figure, not a Redis limit | Confirmed, condition added to the lab table |
| 5 | 429, with an optional Retry-After | RFC 6585 section 4 | Confirmed |
| 6 | A fixed window passes 200 in 2 seconds | `examples.py`; Figma gives the same effect at 5 a minute | Confirmed |
| 7 | Sliding counter gives 49.5; 0.003% of 400 million requests decided wrongly | Cloudflare, verbatim | Confirmed |
| 8 | A sliding log needs 21.9 GB, 8 times the sliding counter | Lab bytes × 10 million callers: 21.89 and 2.58, a ratio of 8.5 | **Corrected** in the title: 12 times is the ratio to the token bucket, which the step does not draw |
| 9 | Worst minute of a full bucket is about burst plus rate | `examples.py`: 199 and 109 | Confirmed, "about" is needed |
| 10 | Ten requests leak out over 4.5 s at 2 a second | `examples.py`; nginx documents leaky bucket as delay | Confirmed |
| 11 | Read-then-write passes up to all 2,000; one script passes 100 | Lab: 1,992 to 2,000, and 100 in five runs | Confirmed for this load only |
| 12 | Redis scripts are atomic and block the server | Redis scripting docs | Confirmed |
| 13 | Dividing the limit by servers fails for a caller on few servers (20 of 1,000) | Amazon Builders' Library; arithmetic | Confirmed |
| 14 | Leasing 200 tokens gives 1,737 calls a second, with up to 40,000 out | `examples.py` | Confirmed |
| 15 | DynamoDB's admission control works this way | USENIX ATC 2022, section 4.2 | Confirmed |
| 16 | A script's keys must share a slot in Redis Cluster | Redis cluster specification | Confirmed |
| 17 | Failing closed: 4.3 minutes a month becomes 47.5 | Series availability, `examples.py`; assumes independent failures | Confirmed |
| 18 | 6,944 requests wait at peak with a 20 ms stall | Little's law on claim 2 | Confirmed |
| 19 | Envoy waits 20 ms by default and can fail closed | Envoy `rate_limit.proto` docs | Confirmed |
| 20 | Equal thirds across regions pass 733 of 1,000 | 333 + 300 + 100 | Confirmed |
| 21 | Redis replicas wait for the primary to expire keys (GitHub's stale reads) | GitHub 2021, against current Redis replication docs | **Corrected**: replicas now hide expired keys from reads; the post-notes say so |
| 22 | The RateLimit header draft is not an RFC and has expired | IETF draft 11 | Confirmed |
| 23 | API Gateway limits are targets, not ceilings | AWS docs, verbatim | Confirmed |
| 24 | GCRA makes the same decisions as the bucket | Brandur Leach for the method; `examples.py` asserts equal decisions on 20,000 arrivals, of which 14,002 pass | Confirmed |

## Red team

- **"Why not check all tiers in one script?"** The keys sit on different shards (claim 16). Checking first and spending second is itself a small race; the reel names refund or a small loss as the price.
- **"Leasing always wins."** It fails for small limits: 200 servers with one token each already exceed 100. The step says so.
- **Predict 4, "Neither".** Wrong under our stated planning rate. A machine 26 times faster than our lab would make it right; the explanation shows the rate it depends on.
- **Predict 9, "100, the rate".** True only when the bucket starts empty. The question says it starts full.
- **Predict 15.** Needs independent failures and a limiter that refuses everything when down. Both are in the question or in claim 17.

## Not established

- Company interview reports in the syllabus line are not claims of the reel and were not checked here.
- Uber's own post could not be fetched reliably, so nothing rests on it.
