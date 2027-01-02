# Sources: Design a Distributed Cache

Fetched 2 January 2027 with `node scripts/sources.mjs fetch`.

## Scaling Memcache at Facebook
URL: https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf
Version: Nishtala et al., USENIX NSDI 2013

> two problems: stale sets and thundering herds.

> servers to return a token only once every 10 seconds per

> 17K/s. With leases, the peak database query rate was

> Gutter accounts for approximately 1% of

> single key can account for 20% of a server’s

> back to full capacity in a few hours instead of a few days.

Contents:
- Look-aside caching: read, miss, fill; write the database, then delete.
- Leases: one mechanism against stale sets and thundering herds, with the measured drop from 17K/s to 1.3K/s.
- Gutter: a small spare pool instead of rehashing a dead server's keys.
- Invalidation from the database's commit log (mcsqueal).
- Cold cluster warmup from a warm cluster.

## Optimal Probabilistic Cache Stampede Prevention
URL: https://cseweb.ucsd.edu/~avattani/papers/cache_stampede.pdf
Version: Vattani, Chierichetti, Lowenstein, PVLDB 8(8), 2015

> if !value or Time() − ∆β log(rand()) ≥ expiry then

> RecomputeValue() is typically expensive.

Contents:
- Early expiration decided at random by each reader, so no coordination is needed (XFetch).

## Redis — Key eviction
URL: https://redis.io/docs/latest/develop/reference/eviction/
Version: page as served 2 January 2027

> allkeys-lru: Evict the least recently used (LRU) keys.

> allkeys-lfu: Evict the least frequently used (LFU) keys.

> The reason Redis does not use a true LRU implementation is because it

> maxmemory-samples 5

Contents:
- Policies: LRU, LFU, TTL and random, over all keys or only keys with a TTL.
- LRU is approximated by sampling a few keys.

## A large scale analysis of hundreds of in-memory cache clusters at Twitter
URL: https://www.usenix.org/system/files/osdi20-yang.pdf
Version: Yang, Yue, Rashmi, USENIX OSDI 2020

> 3. In-memory caching workloads follow approximate Zipfian popularity distribution, sometimes with very high

> 5. Under reasonable cache sizes, FIFO often shows similar

> prioritized over cache eviction.

> workloads have an α around 1.4.

Contents:
- Popularity is roughly Zipfian; FIFO often does as well as LRU; expired items should go before evicting live ones.

## A Fast, Minimal Memory, Consistent Hash Algorithm
URL: https://arxiv.org/pdf/1406.2294
Version: Lamping and Veach, 2014

> completely rearranged among the shards.

> randomly chosen points on the unit circle.

Contents:
- Why hash modulo N moves almost everything; Karger's ring; jump hash, with no memory but numbered buckets only.

## libketama: Consistent Hashing library for memcached clients
URL: https://www.metabrew.com/article/libketama-consistent-hashing-algo-memcached-clients
Version: Richard Jones, Last.fm, April 2007

> This meant that whenever we added or removed servers from the pool, everything hashed to different servers, which effectively wiped the entire cache.

> Hash each server string to several (100-200) unsigned ints

Contents:
- The ring as memcached clients use it, with 100 to 200 points a server.

## Amazon Builders' Library — Caching challenges and strategies
URL: https://aws.amazon.com/builders-library/caching-challenges-and-strategies/
Version: page as served 2 January 2027

> We’ve just described a service that has become addicted to its cache.

> Another pattern we use to improve resiliency when downstream services are unavailable is to use two TTLs: a soft TTL and a hard TTL.

> To remedy this issue we use request coalescing

Contents:
- Services addicted to their cache; in-process against external caches.
- Soft and hard TTL, negative caching, request coalescing.

## Azure Architecture Center — Cache-Aside pattern
URL: https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside
Version: page as served 2 January 2027

> Update the data store before removing the item from the cache.

> Many commercial caching systems provide read-through and write-through or write-behind operations.

Contents:
- Cache-aside, and why the database is written before the key is removed.

## Cache made consistent
URL: https://engineering.fb.com/2022/06/08/core-infra/cache-made-consistent/
Version: Meta Engineering, 8 June 2022

> Now we have “x=43” in the database and “x=42” in the cache indefinitely.

Contents:
- The late fill that overwrites an invalidation; measuring consistency from outside (Polaris).

## Google SRE book — Addressing Cascading Failures
URL: https://sre.google/sre-book/addressing-cascading-failures/
Version: page as served 2 January 2027

> It’s important to note the distinction between a latency cache versus a capacity cache

Contents:
- Cold caches after a restart or a new cluster; latency cache against capacity cache.

## FIFO Queues are All You Need for Cache Eviction
URL: https://jasony.me/publication/sosp23-s3fifo.pdf
Version: Yang et al., ACM SOSP 2023

> a simple, scalable eviction algorithm with three static (fixedsize) FIFO queues.

> on 6594 cache traces from 14 datasets, we show that S3FIFO has lower miss ratios than state-of-the-art algorithms

Contents:
- Three queues in place of an LRU order.

## Redis — Cluster specification
URL: https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/
Version: page as served 2 January 2027

> HASH_SLOT = CRC16(key) mod 16384

Contents:
- A fixed table of 16,384 slots instead of a ring.
