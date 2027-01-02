<section data-section="outcomes">

## What you can do now

- Pick a counting algorithm and defend it in bytes per caller and in error.
- Show on a whiteboard why read-then-write lets extra requests through, and fix it.
- Say where the count lives (central, split or leased) and bound the error of each.
- Decide, rule by rule, what happens when the limiter itself is down.

</section>

<section data-section="walkthrough">

## The 45-minute walkthrough

A script to say out loud. The timings are a guide, not a rule.

**0–5 min, requirements.** "I'll limit by user, IP, API key and a global cap, and return 429 with a retry time. I'm leaving network floods to the layer below and billing to another system. Three targets drive me: under 5 ms added at p99, the API survives losing the limiter, and a small overshoot is fine. Is that last one true for you?" If the answer is no, for example for a paid quota, count centrally and accept the latency.

**5–9 min, scale.** "I'll assume 100 million daily users and 100 requests each: 10 billion a day, about 116,000 a second, 350,000 at a peak of 3 times. Three tiers counted per request is about a million checks a second. State is small: under 2 GB for 10 million active callers. So I'm sharding for throughput, not memory."

**9–13 min, data and API.** "A rule has a scope, a rate, a burst and an on-failure choice. State is one key per rule and caller: tokens and a timestamp, with an expiry. One call: `check(rule, caller, cost)`."

**13–20 min, high-level design.** Draw client, gateway, API. Put the check in the gateway. Add the shared store and say why: many gateways, one count. Shard it by caller. Add the rules store, pushed to gateway memory.

**20–40 min, deep dives.** Offer a choice: "I can go into the algorithm, the race, the global limit or failure. Which is most useful?" Then take each as options, cost, choice, and when the choice is wrong.

**40–45 min, close.** Say what you would watch (refusals by rule, check latency, how often you failed open) and how you would launch: count without refusing first, compare, then enforce.

</section>

<section data-section="levels">

## What each level is expected to say

Our own editorial guide, not any company's rubric.

- **Mid-level.** Names two or three algorithms, puts a shared Redis behind the gateways, returns 429, and fixes the race when it is pointed out.
- **Senior.** Raises the race unprompted. Shards by caller and knows why. Spots that the global key is hot. Chooses fail open or closed per rule and bounds the wait on a slow store.
- **Staff.** Asks what accuracy is worth before designing. Shows that leasing breaks down for small limits. Sees that a retry storm and a refused request both cost capacity. Plans the rollout, the kill switch and who may change a rule.

</section>

<section data-section="internals">

## Into the internals

**The token bucket as one script.** Nothing refills the bucket in the background. Each check computes what has dripped in since the last one:

```lua
-- KEYS[1] bucket   ARGV: capacity, tokens per second, now in seconds
local cap, rate, now = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3])
local h = redis.call('HMGET', KEYS[1], 't', 'ts')
local tokens, ts = tonumber(h[1]) or cap, tonumber(h[2]) or now
tokens = math.min(cap, tokens + math.max(0, now - ts) * rate)
local ok = tokens >= 1
if ok then tokens = tokens - 1 end
redis.call('HSET', KEYS[1], 't', tokens, 'ts', now)
redis.call('EXPIRE', KEYS[1], math.ceil(cap / rate))
return { ok and 1 or 0, tostring(tokens) }
```

Three details matter. `math.max(0, …)` protects against a gateway whose clock is behind. The expiry is the time to refill, because a full bucket and a missing one mean the same thing. And Redis blocks everything else while a script runs, so keep it this short.

**One timestamp instead of two fields.** GCRA, a form of the leaky bucket, stores only the "theoretical arrival time" of the next conforming request and gives the same decisions as a token bucket.

**Two stages in a real proxy.** Envoy can run a local token bucket first and call a global rate limit service second, so a burst is absorbed before it reaches the service. Its rate limit service, in Go, uses Redis. The call times out after 20 ms by default, and `failure_mode_deny` chooses to fail closed.

**Leasing in DynamoDB.** Each request router keeps a local token bucket and refills it from a central service, global admission control, every few seconds. That service holds only temporary state, so a server can restart without harm. Partition-level buckets stay as a second line of defence.

**Counting after the fact.** Cloudflare counts per data centre, because one address normally reaches the same one. It increments asynchronously, and once a server knows a client is blocked it stops asking. The cheapest check is the one you already know the answer to.

**The shards and multi-key scripts.** In Redis Cluster, one script's keys must share a slot. A hash tag can force a user's own keys together, but a user's key, an IP's key and a global key can't all be neighbours for everyone. So the tiers are checked separately and refunded when a later one refuses.

</section>

<section data-section="lab">

## Lab: build, break, measure

`lab/redis_lab.py` starts its own Redis and needs only Python. On Redis 7.0.15 and a 4-vCPU cloud VM we measured:

| What | Result |
|---|---|
| Fixed window, one counter | 123 bytes per caller |
| Token bucket, a hash of two fields | 179 bytes |
| Sliding counter, two keys | 258 bytes |
| Sliding log, 100 entries | 2,189 bytes |
| Sliding log, 1,000 entries | 126,420 bytes |
| Token bucket script | 44,400 to 48,373 a second, one process, with the client on the same machine |
| Read-then-write, limit 100 | 1,992 to 2,000 of 2,000 admitted |
| One atomic script, limit 100 | 100 of 2,000, all five runs |

Read-then-write doesn't leak a little under this load. It stops limiting, because a slow writer keeps putting an old, higher count back.

The log jumps far more than tenfold between 100 and 1,000 entries because Redis stores small sorted sets in a compact form and switches to a larger structure as they grow.

**Break it yourself.**
1. Lower the connections in `race()` from 50 to 2. How much leaks now?
2. Remove the `EXPIRE` and fill a million callers. What does memory do after they leave?
3. Put a 5 ms sleep between the read and the write. Predict the result first.

</section>

<section data-section="production">

## In production

**The counters were evicted.** GitHub's first limiter shared a Memcached with other caches. When it filled up, live counters were thrown out and clients got fresh windows. Give the limiter its own store.

**The replica was behind.** After moving to Redis, GitHub's check read from a replica that still held an expired window, so clients were refused with headers saying they had 5,000 requests left. Redis replicas still wait for the primary to delete an expired key, but current versions hide it from reads, so this exact bug is now unlikely. The lesson stands, because replicas lag in other ways: store the reset time yourself, and build the headers from the same read that made the decision.

**Everyone came back together.** Tell 1,000 blocked clients to return in exactly 60 seconds and all 1,000 arrive in the same instant. Spread over an extra 10 seconds, the busiest 100 ms in our simulation saw 17. The IETF draft recommends the same jitter.

**The attacker read the status code.** Figma's spammers saw the 429 and made new accounts. Figma then answered 200 and quietly dropped the work. Against abuse, a clear refusal is also information.

**The limiter was the outage.** Stripe's advice is to catch every error and let the request through, to keep a kill switch, and to launch each rule dark, watching what it would have blocked.

**A rate limiter is not a load shedder.** A limiter looks at one caller. A shedder looks at the state of the whole system and drops the least important work. You want both, because every caller can be within their limit while the sum is too much.

</section>

<section data-section="frontier">

## The frontier

- **Headers are not settled.** The IETF draft defines `RateLimit` and `RateLimit-Policy`. Draft 11 expired on 24 November 2026 and it is not an RFC, so most APIs still use their own `X-RateLimit-*` names.
- **Requests are the wrong unit** when one costs a thousand times another. Charging by cost, estimated first and corrected after, is the usual answer, and is why the check takes a `cost`.
- **Too many keys.** A limit per IPv6 address has no useful upper bound on keys. Amazon describes heavy-hitter algorithms and counting Bloom filters to cap the memory, tracking only the callers that matter.
- **Limits that set themselves,** from recent traffic and the health of the service behind, instead of numbers someone chose last year.

</section>

<section data-section="questions">

## Follow-up questions with worked answers

**"How would you limit to 20 requests in progress, not per second?"** Use a concurrency limiter: add on start, remove on finish, and give each entry an expiry so a crashed server doesn't hold its slot for ever. It suits slow, expensive endpoints.

**"A caller sends 50,000 requests a second and all are refused. Are you fine?"** Not yet, because refusing costs a check. Cache the refusal in the gateway until the caller's next token is due, and most of those requests never reach the store.

**"One huge customer is a hot key by themselves."** Treat them like the global limit: lease tokens to the gateways. Their limit is large, which is exactly when leasing works.

**"A shard dies. What happens to its counters?"** They are lost, or slightly behind on a replica. Callers on that shard get a fresh bucket, so the damage is one extra burst each. That is acceptable here and is why replication can be asynchronous.

**"How do you add shards?"** With consistent hashing, a few callers move and start with a full bucket. The cost is again one extra burst each, so there is no need to migrate state.

**"Can you promise the limit is never exceeded?"** Only with one atomic count per key, on every request, failing closed. Amazon says its API Gateway limits are targets, not guaranteed ceilings. Ask what an extra 1% would really cost.

**"Three regions, one worldwide limit?"** Regional shares moved by demand, as in the last step. If the limit must be exact, send that customer's checks to one home region and accept the added delay.

</section>

<section data-section="next">

## Where this goes next

The limiter was easy to keep fast for one reason: its state is tiny, lives in memory, and may be lost. Lose a counter and someone gets one extra burst. Now put the product's own data in that memory: profiles, prices, sessions. It no longer fits on one machine, it can be wrong as well as missing, and the database behind it may not survive the cache going cold. Designing a distributed cache is next.

</section>
