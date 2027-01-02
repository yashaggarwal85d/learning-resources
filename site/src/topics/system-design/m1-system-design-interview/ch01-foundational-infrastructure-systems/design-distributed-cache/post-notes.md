<section data-section="outcomes">

## What you can do now

- Size a cache from a hit-rate target, in memory and in reads a second.
- Explain why hash modulo N empties a cache and a ring doesn't.
- Choose a write policy by what it can lose.
- Stop a stampede and a late fill with one mechanism, and say what the database sees when a node dies.

</section>

<section data-section="walkthrough">

## The 45-minute walkthrough

A script to say out loud. The timings are a guide, not a rule.

**0–5 min, requirements.** "Get, set with an expiry, delete. It's a copy, so no durability and no transactions. My targets: 99% hits, under 1 ms at p99, and the database survives losing a node. How old may a value be? That answer decides most of the design."

**5–10 min, scale.** "350,000 requests a second at peak, 5 cached reads each, so about 1.7 million reads a second. At 80,000 a node that's 22 nodes. A billion 1 KB items is 1.1 TB, and the most popular 10% already gives most of the hits. I'd measure the real curve before buying memory for the last few points."

**10–14 min, data and API.** Draw the read path and the write path. "Cache-aside. Write the database first, then delete the key."

**14–20 min, high-level design.** "The client library picks the node. No proxy unless we have clients in many languages. Nodes know nothing about each other."

**20–40 min, deep dives.** Offer: "placement, eviction, stampedes, staleness or node failure?" For each: the options, the cost, the choice, and when it is wrong.

**40–45 min, close.** "I'd watch hit rate per key family, database load, evictions of unexpired keys, and the age of the values we serve. I'd test with the cache switched off, before an outage does it for me."

</section>

<section data-section="levels">

## What each level is expected to say

Our own editorial guide, not any company's rubric.

- **Mid-level.** Cache-aside with an expiry, LRU, consistent hashing by name, and a fix for the stampede when it is pointed out.
- **Senior.** Computes what the database sees when a node dies. Deletes instead of setting, and says why. Brings up the hot key and the stampede unprompted.
- **Staff.** Asks how stale is acceptable before choosing anything. Separates a cache that saves time from one the database can't live without. Explains the late fill. Plans the cold start and tests it.

</section>

<section data-section="internals">

## Into the internals

**One lease, two problems.** In Facebook's memcached, a miss returns a 64-bit token tied to the key. The client must show it to store a value. A delete cancels the token, so a late fill is refused. By default the server also gives out only one token per key every 10 seconds, and tells other clients to wait briefly. That second rule is the stampede fix.

**A lease in two Redis scripts.** Redis has no built-in lease, but two small scripts give you one:

```lua
-- get: KEYS[1] value, KEYS[2] lease
local v = redis.call('GET', KEYS[1]); if v then return {v, ''} end
local t = redis.call('INCR', 'lease:counter')
redis.call('SET', KEYS[2], t, 'PX', 10000)
return {'', tostring(t)}

-- set: KEYS[1] lease, KEYS[2] value   ARGV: token, value
if redis.call('GET', KEYS[1]) == ARGV[1] then
  redis.call('DEL', KEYS[1]); redis.call('SET', KEYS[2], ARGV[2]); return 1
end
return 0
```

A write deletes both keys together. This version stops late fills but not stampedes: to stop those too, hand out a token only when no lease exists. In production, also set an expiry on the value.

**Refreshing early at random.** In XFetch, each reader refreshes when `now − Δ·β·ln(rand)` passes the expiry, where Δ is the rebuild time. The nearer the expiry, the likelier a refresh. It needs no lock. The busier the key and the slower the rebuild, the earlier it starts, so the expiry must be much longer than the rebuild. With a 200 ms rebuild and a 3 s expiry, our very busy key peaked at 3 to 6 rebuilds. With a 1 s expiry it had no quiet period left, and peaked at 48.

**Three ways to place keys.** The ring stores 100 to 200 points per server in ketama. Jump hash needs no memory and spreads keys more evenly, but buckets are numbered, so you can only add or remove at the end. Redis Cluster uses a fixed table: a key hashes to one of 16,384 slots, and slots are assigned to nodes, which makes moves explicit.

**LRU is usually a guess.** Redis doesn't keep an exact order, which would cost memory on every key. It samples 5 keys by default and evicts the best candidate among them.

**LFU isn't always the answer.** It holds on to yesterday's favourites, so it must let old counts fade. Twitter's study of 153 clusters found that at reasonable cache sizes even FIFO often does about as well as LRU. Measure on your own traffic.

**Invalidation from the log.** An application can crash between writing the database and deleting the key. Facebook has a daemon on each database that reads committed statements and sends the deletes, and can replay them after a failure.

</section>

<section data-section="lab">

## Lab: build, break, measure

`lab/cache_lab.py` starts its own Redis and needs only Python. On Redis 7.0.15 and a 4-vCPU cloud VM, with the clients on the same machine, we measured:

| What | Result |
|---|---|
| Memory for a 1,000-byte item with an expiry | 1,142 bytes |
| Reads of 1,000-byte values, one process | 92,223 to 97,308 a second |
| Rebuilds at once, no protection, 200 clients | 200 |
| Rebuilds at once, random early refresh, 3 s expiry | 3 to 6 |
| The same with a 1 s expiry | 48 |
| Rebuilds at once, lock | 1 |
| LRU hit rate, then during a scan | 71.8%, then 58.1% |
| LFU hit rate, then during a scan | 77.3%, then 75.9% |
| Late fill with a plain set | old value stays |
| Late fill with a lease | refused |

The eviction test has 100,000 items with popularity 1/rank, and room for about 10,000. The scan reads one new item for every normal read. A cache that always held exactly the most popular tenth would score 81%, so real policies fall short of the ideal curve in step 4.

**Break it yourself.**
1. Run early refresh with `ttl=1.0`, then `ttl=3.0`. Why does the short expiry break it?
2. Lower the clients from 200 to 5. Which protection is still worth having?
3. Set the cache to hold half the items. Does the gap between LRU and LFU survive?

</section>

<section data-section="production">

## In production

**The service is addicted to its cache.** Amazon's phrase for a service that was fine without its cache at launch and can't run without it a year later. Google makes the same distinction: a latency cache makes things faster, a capacity cache is holding the system up. Know which one you have.

**The cold start.** Empty caches send every read to the database. Facebook fills a new cluster from a warm one, which takes hours instead of days. Otherwise, let traffic in slowly.

**Moving the dead node's keys makes it worse.** If its keys are spread over the survivors, one very hot key can take down the next node, then the next. Facebook saw single keys make up 20% of a server's requests. Hence the spare pool, where entries expire quickly.

**Everything expires at once.** Fill a million keys at midnight with a one-hour expiry and they all expire at 1:00. Add a random amount to each expiry.

**Errors weren't cached.** An item that doesn't exist is a miss every time. Cache the "not found" too, with a short expiry of its own.

**The new version couldn't read the old values.** After a deploy, both versions of the code share one cache. Put a version in the key, or keep the format readable both ways.

</section>

<section data-section="frontier">

## The frontier

- **Measuring consistency from outside.** Meta's Polaris acts as a cache client, compares replicas after each invalidation, and reports how many writes are consistent within a few minutes. It took one cache from 6 nines to 10 by showing which bugs to fix.
- **Simpler eviction.** S3-FIFO (2023) uses three plain queues instead of an LRU order. Its authors report fewer misses than leading algorithms on 6,594 traces, and better scaling over many cores.
- **Flash behind memory.** Keep hot items in memory and the long tail on SSD. It is attractive for exactly the reason in step 4: the last points of hit rate need the most space.

</section>

<section data-section="questions">

## Follow-up questions with worked answers

**"Make the cache persistent, with a TTL and LRU."** Keep the index and the hot items in memory, and append every write to a log on disk. After a restart, replay the log and drop what has expired. Expiry: store the deadline with the item, check it on read, and clean up in the background. Say what a crash loses: whatever was not yet flushed to disk. It is still a cache, so losing that is acceptable.

**"Why not update the key instead of deleting it?"** Two writers can update the database in one order and the cache in the other, and the older value stays. A delete has no value to get wrong.

**"Can cache and database ever be exactly in step?"** Not with two systems and no shared transaction. You can make the gap short and bounded: delete after commit, leases, and an expiry. If a read must be exact, read the database.

**"Is a proxy better than a client library?"** A proxy keeps the routing in one place and shares connections, for one more hop and one more thing to run. Choose it when many languages or thousands of clients make a library hard to roll out.

**"Should we replicate each cache node?"** It halves the damage of a failure and doubles the memory. Worth it for hot keys and when the database can't take a node's misses. Otherwise a small spare pool is cheaper.

**"How do you add 5 nodes safely?"** One at a time. Each takes about 4% of the keys with it, and the database must absorb those misses before the next one.

**"Hits dropped from 99% to 95% overnight. Where do you look?"** Evictions of unexpired keys (memory is full), a new key format after a deploy, a shorter expiry, a scan, or a node that left the ring. Each leaves a different mark in the metrics.

</section>

<section data-section="next">

## Where this goes next

A cache may forget, because a database behind it remembers. Every shortcut in this design rests on that: no replicas, no log, and an empty node is only a slow one. Now take the database away. The memory tier holds the only copy, so losing a node loses data, and two copies can disagree with nobody to ask. Designing a distributed key-value store is next.

</section>
