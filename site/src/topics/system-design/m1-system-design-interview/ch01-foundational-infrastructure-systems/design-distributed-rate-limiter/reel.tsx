import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Design a Distributed Rate Limiter, in the interview's order: problem, requirements, scale, data and API, architecture,
// deep dives (algorithm, race, placement, tiers, failure), defence. Every number is computed or recorded in examples.py.
const reel: Reel = {
  steps: [
    {
      title: 'The limit is 100 a minute. 20,000 get through.',
      body: (
        <>
          You run 200 API servers and each one enforces “100 requests a minute per user” with its own counter. A user whose
          script is spread across all of them gets 100 from every server. No server broke the rule. The fleet did. This design
          is about making 200 servers agree, without slowing any of them down.
        </>
      ),
      duration: 4.6,
      fig: 'servers counting alone',
      Visual: S.Hook,
    },
    {
      title: 'Requirements: what it promises, and what it does not',
      body: (
        <>
          Say what is in and what you cut. Network floods are stopped lower down, and billing needs exact counts from another
          system. Then name the targets that decide the design: the check adds under 5 ms at p99, losing the limiter must not take
          the API down, and a small overshoot is acceptable. That last one is what makes the cheap designs legal.
        </>
      ),
      duration: 5.2,
      fig: 'scope and targets',
      Visual: S.Requirements,
    },
    {
      title: 'Scale: from users to checks a second',
      body: (
        <>
          Our assumptions: 100 million daily users, 100 requests each, and a peak of 3 times the average. That is 347,222 requests
          a second at peak. Each one is counted per user, per IP and per API key, so the shared store sees 1,041,667 checks a second.
        </>
      ),
      duration: 5.2,
      fig: 'estimate ladder',
      Visual: S.Ladder,
    },
    {
      title: 'Predict: what forces a second Redis machine?',
      body: <>10 million callers are active at once, and every check must be answered. Which one outgrows a single machine first?</>,
      duration: 2.8,
      fig: 'memory or checks',
      predict: {
        options: [{ label: 'Memory' }, { label: 'Checks per second', correct: true }, { label: 'Neither' }],
        explain: (
          <>
            A token bucket took 179 bytes per caller in our lab, so 10 million need 1.8 GB. One Redis process ran our script about
            45,000 times a second, so we plan 40,000 each: 27 shards. You shard for work, not for space.
          </>
        ),
      },
      Visual: S.MemoryOrChecks,
    },
    {
      title: 'Data model and API: one rule, one key, one call',
      body: (
        <>
          A rule says who is counted, how fast, how large a burst, and what to do when the store is gone. The state is one small key per
          rule and caller that expires by itself. The API is one call, and a refusal is a 429 with Retry-After, so a
          well-behaved client knows when to return.
        </>
      ),
      duration: 4.8,
      fig: 'rule, state, call',
      Visual: S.DataAndApi,
    },
    {
      title: 'High-level design: every box fixes a failure',
      body: (
        <>
          Put the check in the gateway, so a refused request costs the API nothing. Gateways are stateless and many, so the count moves to a shared
          store, sharded by caller. Rules live in their own store and are pushed to each gateway&apos;s memory: reading them on every request would add a second hop.
        </>
      ),
      duration: 4.8,
      fig: 'the architecture',
      takeaway: 'Check in the gateway, count in a store sharded by caller, and keep the rules in memory.',
      Visual: S.HighLevel,
    },
    {
      title: 'Algorithm 1: a fixed window lets 200 through',
      body: (
        <>
          Deep dive one: how to count. The simplest way is one counter per minute. But send 100 requests in the last second of one minute and 100 in
          the first second of the next: both windows are within the limit, and your API takes 200 in 2 seconds.
        </>
      ),
      duration: 4.8,
      fig: 'the seam between windows',
      takeaway: 'A fixed window allows twice the limit across its boundary.',
      Visual: S.FixedWindow,
    },
    {
      title: 'Algorithm 2: exact costs 8 times the memory',
      body: (
        <>
          A sliding log keeps every timestamp: exact, but 21.9 GB for our callers. A sliding counter keeps two numbers and assumes the last minute was even.
          15 seconds in, 75% of it still counts, giving 49.5. Cloudflare measured this on 400 million requests: 0.003% were decided wrongly.
        </>
      ),
      duration: 4.8,
      fig: 'sliding window',
      Visual: S.Sliding,
    },
    {
      title: 'Predict: what passes in the bucket’s worst minute?',
      body: <>Algorithm 3, the token bucket: each request takes a token. It holds 100 and refills 100 a minute. Starting full, how many can pass in one minute?</>,
      duration: 3.6,
      fig: 'token bucket',
      predict: {
        options: [{ label: '100, the rate' }, { label: 'About 200', correct: true }, { label: 'About 110' }],
        explain: (
          <>
            The 100 saved tokens go at once, and the refill adds another 100. Burst and rate are two separate promises. With a burst of
            10, the worst minute is about 110. We pick this one: one small key, and bursts you choose on purpose.
          </>
        ),
      },
      takeaway: 'A token bucket’s worst minute is its burst plus its rate, so choose the burst deliberately.',
      Visual: S.WorstMinute,
    },
    {
      title: 'Algorithm 4: pass the burst, or smooth it',
      body: (
        <>
          A leaky bucket used as a queue releases requests at a steady pace. 10 arrive together: the token bucket passes all 10 at once, the leaky one takes 4.5
          seconds. Smoothing protects something fragile behind you, such as a partner&apos;s API. For a user waiting on a page, it is only added delay.
        </>
      ),
      duration: 5.1,
      fig: 'same ten requests',
      Visual: S.TokenOrLeaky,
    },
    {
      title: 'Predict: two servers read the last token',
      body: <>One token is left. Servers A and B both read it, then each writes back the new count. How many requests pass?</>,
      duration: 2.6,
      fig: 'read, then write',
      predict: {
        options: [{ label: 'One' }, { label: 'Both', correct: true }, { label: 'Neither' }],
        explain: (
          <>
            Redis runs commands one at a time, but the pair is not atomic. In our lab, 50 connections sent 2,000 requests at a limit of 100, and read-then-write let up to all 2,000
            through. The same logic in one Lua script let through exactly 100, every run.
          </>
        ),
      },
      takeaway: 'Read, decide and write must be one atomic step inside the store.',
      Visual: S.LastToken,
    },
    {
      title: 'Where to count: three places, three costs',
      body: (
        <>
          Deep dive three: avoiding the choke point. Per-user keys spread over shards, but the global limit is one key that every request hits. Dividing it between 200
          servers fails when traffic is uneven: a caller on 4 servers gets 20 of their 1,000. Leasing tokens in batches avoids both.
        </>
      ),
      duration: 5.4,
      fig: 'central, split, leased',
      Visual: S.WhereToCount,
    },
    {
      title: 'Leasing: 347,222 checks become 1,737 calls',
      body: (
        <>
          Each gateway takes 200 tokens from the global bucket and spends them locally. The price is accuracy: up to 40,000 tokens, 10% of a second&apos;s
          limit, can sit unused or be spent late. DynamoDB&apos;s admission control works this way. It cannot work for 100 a minute: one token per server is already 200.
        </>
      ),
      duration: 5,
      fig: 'leased tokens',
      takeaway: 'Lease large limits, count small ones centrally: servers × batch must stay far below the limit.',
      Visual: S.Leasing,
    },
    {
      title: 'Tiers: check every limit before spending from any',
      body: (
        <>
          A request must pass its user, IP, API key and global limits. Debit them in turn, and a request refused at the last tier has already cost the user a token: 5 tries, 0
          left, nothing served. So check all, then spend. The keys sit on different shards, where one script cannot reach them all: refund on refusal, or accept the small loss.
        </>
      ),
      duration: 5,
      fig: 'four limits, one decision',
      takeaway: 'A refused request should not spend any caller’s tokens.',
      Visual: S.Tiers,
    },
    {
      title: 'Predict: what does failing closed cost?',
      body: <>The API alone is down 4.3 minutes a month. The limiter in front of it is up 99.9% of the time, and refuses everything when its store is down.</>,
      duration: 3.2,
      fig: 'failure in series',
      predict: {
        options: [{ label: 'Barely changes' }, { label: 'About 10 minutes down' }, { label: 'About 47 minutes down', correct: true }],
        explain: (
          <>
            A limiter that fails closed is in series with the API: 47.5 minutes. So most rules fail open, with a cap in each gateway&apos;s memory. That is step 1&apos;s broken design, now a sound fallback.
            Login and paid SMS fail closed. And cut off a slow store: waiting 20 ms at peak holds 6,944 requests.
          </>
        ),
      },
      takeaway: 'Fail open where the limit protects capacity, and closed where it protects money or accounts.',
      Visual: S.FailClosed,
    },
    {
      title: 'The whole design, in one breath',
      body: (
        <>
          Gateways check. User, IP and key limits are token buckets, each updated by one atomic script on one of 27 shards. The global limit is leased. Rules are pushed and cached. A refusal returns 429 and
          Retry-After. If the store dies, each rule already says what to do. Every box has a number or a failure behind it.
        </>
      ),
      duration: 5.6,
      fig: 'the finished design',
      Visual: S.Recap,
    },
    {
      title: 'Defend it: one limit across three regions',
      body: <>“A customer has 1,000 requests a second worldwide, and we run in 3 regions. Where does the count live?” What do you answer?</>,
      duration: 2.6,
      fig: 'the follow-up',
      predict: {
        options: [{ label: 'One central counter' }, { label: 'A third in each region' }, { label: 'A share per region, moved with demand', correct: true }],
        explain: (
          <>
            One counter puts a cross-region trip on every request. Equal thirds waste quota: with demand of 600, 300 and 100, only 733 pass. Leasing again,
            one level up: each region holds a share, and a background job moves shares to demand. Say what you give up: for a few seconds the split is out of date.
          </>
        ),
      },
      Visual: S.Regions,
    },
  ],
};

export default reel;
