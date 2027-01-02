# Sources

- Julien Desgats, "How we built rate limiting capable of scaling to millions of domains", Cloudflare, 2017. [link](https://blog.cloudflare.com/counting-things-a-lot-of-different-things/)
- Paul Tarjan, "Scaling your API with rate limiters", Stripe, 2017. [link](https://stripe.com/blog/rate-limiters)
- Nikrad Mahdi, "An alternative approach to rate limiting", Figma, 2017. [link](https://www.figma.com/blog/an-alternative-approach-to-rate-limiting/)
- Robert Mosolgo, "How we scaled the GitHub API with a sharded, replicated rate limiter in Redis", GitHub, 2021. [link](https://github.blog/engineering/infrastructure/how-we-scaled-github-api-sharded-replicated-rate-limiter-redis/)
- Elhemali et al., "Amazon DynamoDB: A Scalable, Predictably Performant, and Fully Managed NoSQL Database Service", USENIX ATC, 2022, section 4.2. [link](https://www.usenix.org/system/files/atc22-elhemali.pdf)
- "Fairness in multi-tenant systems", Amazon Builders' Library. [link](https://aws.amazon.com/builders-library/fairness-in-multi-tenant-systems/)
- "Global rate limiting" and "Rate limit (proto)", Envoy 1.41.0-dev documentation. [link](https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/other_features/global_rate_limiting)
- "Throttle requests to your REST APIs", Amazon API Gateway documentation. [link](https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html)
- Nottingham and Fielding, "Additional HTTP Status Codes", RFC 6585, 2012. [link](https://www.rfc-editor.org/rfc/rfc6585.txt)
- "RateLimit header fields for HTTP", IETF draft 11, May 2026 (work in progress, expired 24 November 2026). [link](https://www.ietf.org/archive/id/draft-ietf-httpapi-ratelimit-headers-11.txt)
- "Scripting with Lua", "Redis cluster specification" and "Replication", Redis documentation. [link](https://redis.io/docs/latest/develop/programmability/eval-intro/)
- "Module ngx_http_limit_req_module", nginx documentation. [link](https://nginx.org/en/docs/http/ngx_http_limit_req_module.html)
- Brandur Leach, "Rate Limiting, Cells, and GCRA", 2015. [link](https://brandur.org/rate-limiting)
- "Handling Overload", Site Reliability Engineering, Google. [link](https://sre.google/sre-book/handling-overload/)

Measured by this topic: memory per key, the read-then-write race and script throughput, with Redis 7.0.15 on a 4-vCPU cloud VM (`lab/redis_lab.py`).

Last verified: 2027-01-02. Expert sign-off: pending.
