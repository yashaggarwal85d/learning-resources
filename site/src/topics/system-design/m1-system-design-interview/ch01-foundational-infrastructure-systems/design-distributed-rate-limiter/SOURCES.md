# Sources: Design a Distributed Rate Limiter

Fetched 2 January 2027 with `node scripts/sources.mjs fetch`. Uber's "Uber's Rate Limiting System" was read but its host refuses the checker most of the time (HTTP 406), so nothing in the topic rests on it; it is listed as further reading only.

## Cloudflare — How we built rate limiting capable of scaling to millions of domains
URL: https://blog.cloudflare.com/counting-things-a-lot-of-different-things/
Version: 2017 engineering post, page as served 2 January 2027

> the traffic from a single IP address will always reach the same PoP

> we can actually create an isolated counting system inside each PoP

> This works but is not terribly accurate as the counter will be arbitrarily reset at regular intervals, allowing regular traffic spikes to go through the rate limiter.

> This is more accurate, but has huge processing and memory requirements

> rate = 42 * ((60-15)/60) + 18

> = 49.5 requests

> This algorithm assumes a constant rate of requests during the previous sampling period

> an analysis on 400 million requests from 270,000 distinct sources

> 0.003% of requests have been wrongly allowed or rate limited

> An average difference of 6% between real rate and the approximate rate

> the increment jobs are run asynchronously without slowing down the requests

> Once a server starts to mitigate a client, it will not even run another query for the subsequent requests it might see from that source!

Contents:
- Why one shared store for the whole network is too slow and too fragile; count per data centre instead.
- Fixed window, sliding log and leaky bucket, with what each costs.
- The sliding window counter, its formula and its measured error.
- Asynchronous counting and caching the "blocked" verdict in each server.

## Stripe — Scaling your API with rate limiters
URL: https://stripe.com/blog/rate-limiters
Version: 30 March 2017, page as served 2 January 2027

> A load shedder makes its decisions based on the whole state of the system rather than the user who is making the request.

> You can only have 20 API requests in progress at the same time

> We always reserve a fraction of our infrastructure for critical requests.

> We use the token bucket algorithm to do rate limiting.

> Make sure that if there were bugs in the rate limiting code (or if Redis were to go down), requests wouldn’t be affected. This means catching exceptions at all levels so that any coding or operational errors would fail open and the API would still stay functional.

> Make sure you have kill switches to disable the rate limiters should they kick in erroneously.

> Dark launch each rate limiter to watch the traffic they would block.

Contents:
- Four limiters: request rate, concurrent requests, fleet-usage shedder, worker-utilisation shedder.
- Token bucket in Redis, one bucket per user.
- Practice: fail open, clear 429 or 503, kill switches, dark launch.

## Figma — An alternative approach to rate limiting
URL: https://www.figma.com/blog/an-alternative-approach-to-rate-limiting/
Version: 12 April 2017, page as served 2 January 2027

> In a distributed environment, the “read-and-then-write” behavior creates a race condition, which means the rate limiter can at times be too lenient.

> we could make the token bucket’s Redis operations atomic via Lua scripting

> Despite a rate limit of 5 requests per minute, we’ve now allowed 10 requests in less than one minute!

> it leaves a considerably large memory footprint because it stores a value for every request

> our attackers saw the response code change from 200 to 429 and simply created new accounts to circumvent the rate limiting on their blocked accounts

Contents:
- Token bucket, fixed window, sliding log compared on accuracy and memory.
- The read-then-write race, and locks or Lua as fixes.
- Sub-window counters; the shadow ban.

## GitHub — How we scaled the GitHub API with a sharded, replicated rate limiter in Redis
URL: https://github.blog/engineering/infrastructure/how-we-scaled-github-api-sharded-replicated-rate-limiter-redis/
Version: 5 April 2021, updated 23 March 2023

> when it filled up, it would sometimes evict rate limiter data, even when it was still active

> Implement the storage logic in Lua, to guarantee atomicity of operations

> Shard inside the application: the app would pick, for each key, which Redis cluster to read and write from

> replicas don’t expire data until they receive instructions to do so from their primaries

> Some clients had their requests rejected for being over the limit, but the response headers said X-RateLimit-Remaining: 5000.

Contents:
- Why a shared Memcached failed: eviction of live counters, one cache per data centre.
- Sharded Redis with replicas and Lua.
- Two bugs: the wobbling reset time and stale reads from replicas.

## Amazon DynamoDB: A Scalable, Predictably Performant, and Fully Managed NoSQL Database Service
URL: https://www.usenix.org/system/files/atc22-elhemali.pdf
Version: USENIX ATC 2022, section 4.2

> The GAC service centrally tracks the total consumption of the table capacity in terms of tokens. Each request router maintains a local token bucket to make admission decisions and communicates with GAC to replenish tokens at regular intervals (in the order of few seconds).

> Each GAC server can be stopped and restarted without any impact on the overall operation of the service.

> Request routers manage several time-limited tokens locally.

> When the request router runs of tokens, it requests more tokens from GAC.

> the partition-level token buckets were retained for defense-indepth

Contents:
- Global admission control: a central token count, local buckets, periodic refill.
- Ephemeral state; tokens that expire; per-node buckets kept as a second line.

## Amazon Builders' Library — Fairness in multi-tenant systems
URL: https://aws.amazon.com/builders-library/fairness-in-multi-tenant-systems/
Version: page as served 2 January 2027

> This maximum capacity is known as the burst capacity because these tokens can be consumed instantly, supporting a burst in traffic.

> they divide the quota for each key by the number of servers that are serving traffic for that throttle key. This approach assumes that requests are relatively uniformly distributed across servers.

> when a load balancer is used in a connection balancing mode instead of a request balancing mode, clients with few enough connections will send their requests to a subset of servers at a time

> a basic implementation would create a “hot spot” in the cache fleet when a particular throttle key is requested at a high enough rate

> Some systems at Amazon deploy quota value configuration changes first in an evaluation mode, where we verify that the rules would affect the right traffic before we make the rules live.

> To put an upper bound on the amount of memory that an admission control system needs to use for these dimensions, we use algorithms like Heavy Hitters, Top Talkers, and Counting Bloom filters

Contents:
- Quotas for fairness between tenants.
- Local token buckets, dividing by the server count, consistent hashing to rate trackers, sharing rates asynchronously.
- Hot keys; changing rules safely; high-cardinality keys.

## Envoy — Global rate limiting
URL: https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/other_features/global_rate_limiting
Version: 1.41.0-dev, 2 January 2027

> a local token bucket rate limit can absorb very large bursts in load that might otherwise overwhelm a global rate limit service

> Quota based, with periodic load reports that allows fair sharing of a global rate limit among multiple instances of Envoy.

Contents:
- Two stages: coarse local bucket, then a global service backed by Redis.
- Quota-based limiting with periodic reports.

## Envoy — Rate limit filter (proto)
URL: https://www.envoyproxy.io/docs/envoy/latest/api-v3/extensions/filters/http/ratelimit/v3/rate_limit.proto
Version: 1.41.0-dev, 2 January 2027

> set, this defaults to 20ms.

> When it is set to true, Envoy will not allow traffic in case of communication failure between rate limiting service and the proxy.

Contents:
- The timeout, and `failure_mode_deny` to fail closed.

## AWS — Throttle requests to your REST APIs in API Gateway
URL: https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html
Version: page as served 2 January 2027

> Both throttles and quotas are applied on a best-effort basis and should be thought of as targets rather than guaranteed request ceilings.

> Per-client or per-method throttling limits that you set for an API stage in a usage plan

Contents:
- Token bucket with a rate and a burst; tiers from client to Region; best effort, not a ceiling.

## RFC 6585 — Additional HTTP Status Codes
URL: https://www.rfc-editor.org/rfc/rfc6585.txt
Version: April 2012, section 4

> The 429 status code indicates that the user has sent too many requests in a given amount of time ("rate limiting").

> MAY include a Retry-After header indicating how long to wait before making a new request

Contents:
- 429, Retry-After; how the server identifies and counts is left open.

## IETF draft — RateLimit header fields for HTTP
URL: https://www.ietf.org/archive/id/draft-ietf-httpapi-ratelimit-headers-11.txt
Version: draft 11, May 2026; expired 24 November 2026; not an RFC

> This document defines the RateLimit-Policy and RateLimit HTTP header fields for servers to advertise their quota policies and the current service limits

> This could be mitigated by adding some jitter to the effective window.

Contents:
- `RateLimit-Policy` and `RateLimit`; why every client returning at the reset moment is a problem.

## Redis — Scripting with Lua
URL: https://redis.io/docs/latest/develop/programmability/eval-intro/
Version: page as served 2 January 2027

> Redis guarantees the script's atomic execution. While executing the script, all server activities are blocked during its entire runtime.

Contents:
- Atomic scripts, and that they block the server.

## Redis — Cluster specification
URL: https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/
Version: page as served 2 January 2027

> all of the keys involved in the operation hash to the same slot.

Contents:
- Multi-key operations need one slot; hash tags force it.

## Redis — Replication
URL: https://redis.io/docs/latest/operate/oss_and_stack/management/replication/
Version: page as served 2 January 2027

> Replicas don't expire keys, instead they wait for masters to expire the keys.

> In this way replicas avoid reporting logically expired keys that are still existing.

Contents:
- Expiry is driven by the primary; replicas hide logically expired keys from reads, unlike the behaviour GitHub describes.

## nginx — ngx_http_limit_req_module
URL: https://nginx.org/en/docs/http/ngx_http_limit_req_module.html
Version: page as served 2 January 2027

> The limitation is done using the “leaky bucket” method.

> Excessive requests are delayed until their number exceeds the maximum burst size

Contents:
- Leaky bucket as a queue: delay, then reject.

## Brandur Leach — Rate Limiting, Cells, and GCRA
URL: https://brandur.org/rate-limiting
Version: 18 September 2015

> GCRA works by tracking remaining limit through a time called the “theoretical arrival time” (TAT)

Contents:
- Leaky bucket without a background drip: one timestamp per key.

## Google SRE book — Handling Overload
URL: https://sre.google/sre-book/handling-overload/
Version: page as served 2 January 2027

> Requests above the cap fail locally without even reaching the network.

Contents:
- Per-customer limits; client-side adaptive throttling, because rejecting also costs.
