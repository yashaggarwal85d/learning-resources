# Sources

- Nishtala et al., "Scaling Memcache at Facebook", USENIX NSDI, 2013. [link](https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf)
- Vattani, Chierichetti and Lowenstein, "Optimal Probabilistic Cache Stampede Prevention", PVLDB 8(8), 2015. [link](https://cseweb.ucsd.edu/~avattani/papers/cache_stampede.pdf)
- "Key eviction" and "Redis cluster specification", Redis documentation. [link](https://redis.io/docs/latest/develop/reference/eviction/)
- Yang, Yue and Rashmi, "A large scale analysis of hundreds of in-memory cache clusters at Twitter", USENIX OSDI, 2020. [link](https://www.usenix.org/system/files/osdi20-yang.pdf)
- Yang et al., "FIFO Queues are All You Need for Cache Eviction", ACM SOSP, 2023. [link](https://jasony.me/publication/sosp23-s3fifo.pdf)
- Lamping and Veach, "A Fast, Minimal Memory, Consistent Hash Algorithm", 2014. [link](https://arxiv.org/pdf/1406.2294)
- Richard Jones, "libketama: Consistent Hashing library for memcached clients", Last.fm, 2007. [link](https://www.metabrew.com/article/libketama-consistent-hashing-algo-memcached-clients)
- "Caching challenges and strategies", Amazon Builders' Library. [link](https://aws.amazon.com/builders-library/caching-challenges-and-strategies/)
- "Cache-Aside pattern", Azure Architecture Center. [link](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)
- "Cache made consistent", Meta Engineering, 2022. [link](https://engineering.fb.com/2022/06/08/core-infra/cache-made-consistent/)
- "Addressing Cascading Failures", Site Reliability Engineering, Google. [link](https://sre.google/sre-book/addressing-cascading-failures/)

Measured by this topic: memory per item, read rate, stampede, eviction under a scan and the late fill, with Redis 7.0.15 on a 4-vCPU cloud VM (`lab/cache_lab.py`).

Last verified: 2027-01-02. Expert sign-off: pending.
