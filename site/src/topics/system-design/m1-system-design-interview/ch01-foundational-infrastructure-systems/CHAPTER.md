# Chapter 1 plan: Foundational Infrastructure Systems (System Design, Milestone 1)

The contract for the six topics of Chapter 1. A topic keeps to its own entry and reads the entries beside it.

- **Planned:** 2 January 2027, from `syllabus/system-design.md` §1.1.
- **First chapter of the domain.** Nothing comes before topic 1, so its bridge opens the domain. The last topic hands off to Chapter 2's first, "Design a URL Shortener".
- **Relation to the other tracks.** Data Engineering Ch. 5, 9 and 14 and Rust Ch. 25–28 teach the mechanisms (consistent hashing, ISR, leases, Raft) as subjects. This domain *assembles and defends* them: a topic states the mechanism at the depth an interview needs, links the deep version in Prerequisites, and spends its time on the choice and its cost. Concept ids from other tracks can't go in `uses` (the ledger is per domain); a topic that needs one puts it in `declared`.
- **Registry fields:** `domain: 'system-design'`, `milestone: { number: 1, title: 'System Design Interview Problems' }`, `chapter: { number: 1, title: 'Foundational Infrastructure Systems', section: '1.1' }`, `kind: 'full'`, `title` and `syllabusTitle` the syllabus title word for word.

## The structure every topic of this domain follows

Agreed with the owner on 2 January 2027. Each reel runs in the order a candidate would speak in a 45-minute interview:

1. **The problem.** One concrete failure the system exists to prevent, with a real number.
2. **Requirements.** In scope, cut (and why), and the two or three non-functional targets that decide the design.
3. **Scale estimate.** Worked from stated assumptions, one line at a time. Every estimate ends in a design decision; an estimate that decides nothing is left out.
4. **Data model and API.** The keys, the records and the calls the rest of the design serves.
5. **High-level design.** The simplest thing that works, then each box added because something broke without it.
6. **Deep dives.** The two or three places an interviewer pushes: the options, what each costs, which to pick, and when that pick is wrong.
7. **Defend it.** The whole architecture in one figure, then a follow-up question of the kind an interviewer asks.

At least two predictions per reel, the first within four steps. 14–18 steps.

**Post-notes sections, in this order:** What you can do now · The 45-minute walkthrough (spoken script with rough timings) · What each level is expected to say (mid, senior, staff) · Into the internals (real systems and their sources) · Lab: build, break, measure · In production (how it fails) · The frontier · Follow-up questions with worked answers · Where this goes next.

**Honesty rules.** Three kinds of number, always told apart: an **assumption** (our own input, such as 100 million users, said to be one), a **measurement** (run by the topic's `examples.py` or a lab script, with the machine named), and a **sourced fact** (quoted in `SOURCES.md`). Never present one as another. Interview-level expectations ("a senior candidate says…") are our editorial judgement and are labelled so; no claim is made about a specific company's rubric.

## Shared workload, notation and visual language

- **The platform.** One fictional public API platform runs through the chapter. Assumptions: 100 million daily active users, 100 requests each per day, a peak of 3 times the average, 200 stateless API servers. So 10 billion requests a day, 115,741 a second on average, 347,222 a second at peak. Each topic derives its own numbers from these and adds its own stated assumptions.
- **Notation.** `N` servers or nodes; `R` a rate; `B` a burst or batch; `p99` a latency percentile; `N/R/W` only in topic 3, where it means replicas, read quorum, write quorum.
- **The whiteboard.** The architecture figure keeps its boxes in the same place for the whole reel: clients at the left (top in portrait), the service in the middle, state at the right (bottom). A deep dive zooms into one box. Requests are white dots that travel; a rejected, lost or wrong one turns red; a second series (the approximate or the stale one) is pale blue.
- **The estimate ladder.** Each line of arithmetic lands on a beat and counts to its value; the last rung is the decision, locked on.

## The topics

### 1. Design a Distributed Rate Limiter — `sd.design-distributed-rate-limiter`

- **Scope:** fixed window, sliding window (log and counter), token bucket, leaky bucket, with accuracy against memory; enforcing across stateless servers: central Redis, local counters, token batches synced lazily; tiers (user, IP, API key, global); fail open against fail closed. Multi-region quota in the Deep dive and the last question.
- **Leaves out:** DDoS scrubbing at the network layer (out of scope, said in Requirements); consistent hashing in depth (topic 2); consensus for the config store (topic 5).
- **Outcomes:** choose an algorithm and justify it in bytes and error; explain why read-then-write over-admits and fix it; place the counter (central, local, leased) and bound the error; decide fail-open or fail-closed per rule.
- **Introduces:** `sd-interview-shape`, `sd-scale-estimate`, `rate-limit-algorithms`, `token-bucket`, `atomic-counter-script`, `leased-tokens`, `fail-open-closed`, `hot-key`. **Uses:** none.
- **Bridge:** opens the domain: the same five-part shape serves every design; the limiter is first because it sits in front of all the others.
- **Handoff:** the limiter worked only because its state was small, in memory and allowed to be lost. Put the product's own data in that memory and every one of those excuses goes away. A distributed cache, next.
- **Hook:** the limit says 100 a minute; 200 servers each counting alone let 20,000 through.
- **Prerequisites/pre-notes:** throughput and percentile, stateless server, load balancer, Redis, atomic operation, sharding, round trip, HTTP 429.
- **Start from:** Cloudflare, Stripe, Figma and GitHub engineering posts; DynamoDB (USENIX ATC 2022) §4.2; Amazon Builders' Library on fairness; Envoy docs; RFC 6585 and the IETF RateLimit draft.

### 2. Design a Distributed Cache — `sd.design-distributed-cache`

- **Scope:** an in-memory key-value tier in front of a slower store: consistent hashing and how little moves on a node change; LRU, LFU and TTL under a fixed budget; cache-aside, write-through, write-behind; stampede on a hot key's expiry, thundering herd on a cold start, staleness against invalidation cost. The reported persistent variant (TTL plus LRU) as a follow-up question.
- **Leaves out:** durability and quorums (topic 3).
- **Outcomes:** size the cache from a hit-rate target; choose a write policy by what it can lose; stop a stampede; explain the stale-set race and its fix.
- **Introduces:** `consistent-hashing-ring`, `eviction-policy`, `cache-write-policies`, `cache-stampede`, `cache-invalidation-race`. **Uses:** `sd-scale-estimate`, `hot-key`, `fail-open-closed`.
- **Bridge:** answers topic 1's handoff. **Handoff:** a cache may forget, because a database behind it remembers. Remove that database: now the memory tier is the truth, and losing a node loses data. A key-value store, next.
- **Hook:** a 99% hit rate falling to 98% doubles the database's load.
- **Start from:** Nishtala et al., *Scaling Memcache at Facebook* (NSDI 2013); Karger et al. (1997); Redis eviction docs; Vattani et al. on probabilistic early expiration (VLDB 2015).

### 3. Design a Distributed Key-Value Store — `sd.design-distributed-key-value`

- **Scope:** consistent hashing with virtual nodes; N/R/W quorums tuned per operation; vector clocks against last-write-wins; anti-entropy: read repair and Merkle trees.
- **Leaves out:** consensus-replicated stores (topic 5 names them); storage-engine internals (Data Engineering Ch. 5, linked).
- **Outcomes:** partition and replicate a key space; pick N, R and W for a stated need; say what each conflict rule can lose; explain how replicas converge.
- **Introduces:** `virtual-nodes`, `quorum-nrw`, `conflict-resolution`, `anti-entropy-merkle`. **Uses:** `consistent-hashing-ring`, `hot-key`, `sd-scale-estimate`.
- **Bridge:** answers topic 2's. **Handoff:** the store keeps the latest value and throws away how it got there. Many consumers need exactly that history, in order. A message queue and event log, next.
- **Hook:** two people add to one cart during a partition; last-write-wins deletes an item.
- **Start from:** DeCandia et al., *Dynamo* (SOSP 2007); Cassandra docs; DynamoDB (ATC 2022).

### 4. Design a Distributed Message Queue / Event Log — `sd.design-distributed-message-queue`

- **Scope:** append-only log; partitions and ordering only within one; consumer groups and offsets, at-least-once; backpressure; replication, ISR and surviving a broker failure without losing acknowledged writes; sizing for 10 million events a second.
- **Leaves out:** stream processing (Data Engineering Ch. 9).
- **Outcomes:** size partitions from throughput; place the offset commit and name the failure each placement causes; state which `acks` and ISR settings lose nothing.
- **Introduces:** `partitioned-log`, `consumer-offset`, `at-least-once`, `isr-replication`, `backpressure`. **Uses:** `sd-scale-estimate`, `hot-key`, `quorum-nrw`.
- **Bridge:** answers topic 3's. **Handoff:** every partition had one leader, and we assumed the brokers agreed who it was. That agreement is a system of its own. A lock service, next.
- **Hook:** commit the offset one line too early and a crash loses messages with no error.
- **Start from:** Kafka design docs (current version); Kreps et al. (NetDB 2011).

### 5. Design a Distributed Lock Service — `sd.design-distributed-lock-service`

- **Scope:** why a lock needs a lease; fencing tokens; a small odd consensus group for availability; when optimistic concurrency is enough.
- **Leaves out:** Raft's proof (Data Engineering Ch. 14, linked).
- **Outcomes:** show how a paused client breaks a lease; fix it at the resource; size the group; refuse the lock when a version check will do.
- **Introduces:** `lock-lease`, `fencing-token`, `consensus-group`, `optimistic-concurrency`. **Uses:** `quorum-nrw`, `fail-open-closed`.
- **Bridge:** answers topic 4's. **Handoff:** one holder at a time is what a scheduler needs to avoid firing a job twice, and it is still not enough. A job scheduler, next.
- **Hook:** a worker pauses, its lease ends, and it wakes up and writes.
- **Start from:** Burrows, *Chubby* (OSDI 2006); Hunt et al., *ZooKeeper* (ATC 2010); etcd docs; Kleppmann on distributed locking (2016).

### 6. Design a Distributed Job Scheduler — `sd.design-distributed-job-scheduler`

- **Scope:** firing at a time across a worker fleet; effectively-once with idempotent execution; stopping two schedulers double-firing; misfires and catch-up; priority and backpressure.
- **Leaves out:** workflow DAGs (Data Engineering Ch. 11).
- **Outcomes:** store and find due jobs at scale; claim one safely; choose a catch-up policy; keep urgent work moving under backlog.
- **Introduces:** `due-time-index`, `job-claim`, `idempotent-execution`, `misfire-policy`. **Uses:** `lock-lease`, `fencing-token`, `at-least-once`, `backpressure`, `hot-key`.
- **Bridge:** answers topic 5's. **Handoff:** six building blocks, each with its failure mode. Chapter 2 composes them into products, starting with one that looks trivial. A URL shortener, next.
- **Hook:** midnight: everything scheduled "daily" fires in the same second.
- **Start from:** Google SRE book, "Distributed Periodic Scheduling with Cron"; Kubernetes CronJob docs; PostgreSQL `SKIP LOCKED` docs.

## Review of this plan (self-review, 2 January 2027)

- Every clause of the six syllabus lines is assigned to exactly one topic. Consistent hashing appears in lines 2 and 3: topic 2 introduces the ring, topic 3 adds virtual nodes.
- Each concept is introduced before it is used: `hot-key` and `fail-open-closed` (1), the ring (2), `quorum-nrw` (3), `at-least-once` and `backpressure` (4), leases and fencing (5).
- Each bridge answers the handoff before it. `N` is overloaded (servers, replicas); topic 3 restates it on first use.
