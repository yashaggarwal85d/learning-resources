"""Design a Distributed Rate Limiter: every number on screen, computed or asserted. Standard library only.

    python examples.py

Three kinds of number, kept apart: ASSUMED (our inputs), MEASURED (recorded from lab/redis_lab.py) and SOURCED
(quoted in SOURCES.md). Everything else is computed here.
"""
import math
import random
from collections import deque
from http import HTTPStatus

# --- ASSUMED: the chapter's shared platform (CHAPTER.md) -------------------------------------------------------------
USERS, REQUESTS_PER_USER, PEAK, SERVERS = 100_000_000, 100, 3, 200
LIMIT, WINDOW = 100, 60  # the running rule: 100 requests a minute per user
ACTIVE = 10_000_000  # callers with live limiter state at once
CENTRAL_TIERS = 3  # user, IP and API key are counted in the shared store; the global tier is leased

# --- MEASURED: lab/redis_lab.py on a 4-vCPU Xeon 2.60 GHz cloud VM, Redis 7.0.15, 2 January 2027 ---------------------
BYTES = {"fixed": 123, "counter": 258, "bucket": 179, "log100": 2_189, "log1000": 126_420}
SCRIPT_OPS = [48_373, 44_400, 45_662]
RACE_NAIVE, RACE_SCRIPT = [2_000, 1_992, 2_000, 2_000, 2_000], [100, 100, 100, 100, 100]
PLAN_OPS = 40_000  # what we plan one shard at: under the slowest run
assert PLAN_OPS < min(SCRIPT_OPS) and abs(sum(SCRIPT_OPS) / 3 - 45_000) < 2_000  # "about 45,000"
assert max(RACE_NAIVE) == 2_000 and set(RACE_SCRIPT) == {LIMIT}  # 2,000 requests, 50 connections, 100 tokens

# --- SOURCED: Cloudflare's analysis, 400 million requests; Envoy's default timeout -----------------------------------
CF_WRONG_PERCENT = 0.003
ENVOY_TIMEOUT_MS = 20
TOO_MANY_REQUESTS = 429  # RFC 6585
assert HTTPStatus.TOO_MANY_REQUESTS == TOO_MANY_REQUESTS
assert math.ceil(WINDOW / LIMIT) == 1  # an empty bucket's next token is 0.6 s away: Retry-After, in whole seconds, is 1

# --- ASSUMED: our non-functional target for the check, at p99 --------------------------------------------------------
P99_BUDGET_MS = 5


def scale():
    per_day = USERS * REQUESTS_PER_USER
    average = per_day / 86_400
    peak = average * PEAK
    checks = peak * CENTRAL_TIERS
    shards = math.ceil(checks / PLAN_OPS)
    gb = {k: ACTIVE * b / 1e9 for k, b in BYTES.items()}
    assert per_day == 10_000_000_000
    assert round(average) == 115_741 and round(peak) == 347_222 and round(checks) == 1_041_667
    assert shards == 27
    assert round(gb["bucket"], 1) == 1.8 and round(gb["log100"], 1) == 21.9 and round(gb["counter"], 1) == 2.6 and round(gb["fixed"], 1) == 1.2
    assert round(gb["log1000"]) == 1_264
    assert round(BYTES["log100"] / BYTES["bucket"]) == 12
    assert BYTES["log100"] // BYTES["counter"] == 8  # the two sliding windows step 8 draws
    return dict(per_day=per_day, average=round(average), peak=round(peak), checks=round(checks), shards=shards, gb=gb)


# --- The algorithms, on one clock ------------------------------------------------------------------------------------
class Fixed:
    def __init__(s, limit, window): s.l, s.w, s.k, s.n = limit, window, None, 0
    def allow(s, t):
        k = int(t // s.w)
        if k != s.k: s.k, s.n = k, 0
        if s.n >= s.l: return False
        s.n += 1
        return True


class Log:
    def __init__(s, limit, window): s.l, s.w, s.q = limit, window, deque()
    def allow(s, t):
        while s.q and s.q[0] <= t - s.w: s.q.popleft()
        if len(s.q) >= s.l: return False
        s.q.append(t)
        return True


class Counter:
    def __init__(s, limit, window): s.l, s.w, s.k, s.cur, s.prev = limit, window, 0, 0, 0
    def estimate(s, t):
        k = int(t // s.w)
        if k != s.k: s.prev, s.cur, s.k = (s.cur if k == s.k + 1 else 0), 0, k
        return s.prev * (1 - (t % s.w) / s.w) + s.cur
    def allow(s, t):
        if s.estimate(t) + 1 > s.l: return False
        s.cur += 1
        return True


class Bucket:
    def __init__(s, cap, rate): s.cap, s.r, s.tok, s.ts = cap, rate, cap, 0.0
    def allow(s, t):
        s.tok, s.ts = min(s.cap, s.tok + (t - s.ts) * s.r), t
        if s.tok < 1: return False
        s.tok -= 1
        return True


def boundary():
    """100 requests in the last second of one minute, 100 in the first second of the next."""
    ts = [59 + i / 100 for i in range(100)] + [60 + i / 100 for i in range(100)]
    out = {n: sum(a.allow(t) for t in ts) for n, a in
           dict(fixed=Fixed(LIMIT, WINDOW), log=Log(LIMIT, WINDOW), counter=Counter(LIMIT, WINDOW), bucket=Bucket(LIMIT, LIMIT / WINDOW)).items()}
    assert out == dict(fixed=200, log=100, counter=101, bucket=103), out
    return out


def cloudflare_example():
    """15 s into the minute, 42 requests in the last one, 18 in this one, limit 50."""
    rate = 42 * ((60 - 15) / 60) + 18
    assert (60 - 15) / 60 == 0.75 and 42 * 0.75 == 31.5 and rate == 49.5 and rate + 1 > 50
    return rate


def bucket_and_leak():
    """10 requests at once. Token bucket (burst 10, refill 2 a second) passes all at once; a leaky queue passes 2 a second."""
    burst, rate = 10, 2
    b = Bucket(burst, rate)
    bucket = [0.0 for _ in range(10) if b.allow(0.0)]
    leak = [i / rate for i in range(10)]
    assert len(bucket) == 10 and max(leak) == 4.5
    return bucket, leak


def bucket_worst_minute():
    """A bucket of 100 refilled at 100 a minute, drained as fast as it will go: what passes in one minute?"""
    def drain(cap):
        b, passed = Bucket(cap, LIMIT / WINDOW), 0
        for i in range(60 * 1_000):  # a try every millisecond, from a full bucket
            passed += b.allow(i / 1_000)
        return passed
    assert LIMIT + LIMIT == 200 and drain(100) in (199, 200)
    assert drain(10) in (109, 110)  # a burst of 10 keeps the worst minute near 110
    return drain(100), drain(10)


def gcra_equals_bucket(seed=5):
    """GCRA keeps one time per key. On whole-number clocks it makes the token bucket's decisions exactly."""
    rnd, interval, burst = random.Random(seed), 10, 5  # one token every 10 ticks, 5 saved at most
    tat, credit, last, now, passed = 0, burst * interval, 0, 0, 0
    for _ in range(20_000):
        now += rnd.randrange(0, 15)
        credit, last = min(burst * interval, credit + now - last), now  # the bucket, in ticks
        by_bucket = credit >= interval
        by_gcra = max(tat, now) - now <= (burst - 1) * interval
        assert by_bucket == by_gcra
        if by_bucket: credit -= interval; tat = max(tat, now) + interval; passed += 1
    assert 0 < passed < 20_000
    return passed


def race_step():
    """One token left. Two servers each read 1, decide yes, and write 0."""
    tokens = 1
    a = tokens; b = tokens
    admitted = (a > 0) + (b > 0)
    tokens = a - 1; tokens = b - 1
    assert admitted == 2 and tokens == 0
    return admitted


def placement():
    """One customer, limit 1,000 a second, offering 3,000 a second over 200 servers."""
    limit, offered = 1_000, 3_000
    share = limit // SERVERS  # 5 a second per server
    def split(pinned):  # the customer's connections land on `pinned` servers
        return sum(min(offered / pinned, share) for _ in range(pinned))
    assert share == 5 and split(200) == 1_000 and split(4) == 20 and split(4) / limit == 0.02
    assert LIMIT * SERVERS == 20_000  # every server applies the whole limit: the hook
    return dict(even=split(200), pinned=split(4))


def lease():
    """Global tier: 400,000 a second across 200 servers, leased in batches of 200 tokens."""
    limit, batch = 400_000, 200
    peak = scale()["peak"]
    calls = math.ceil(peak / batch)
    outstanding = SERVERS * batch
    assert calls == 1_737 and outstanding == 40_000 and outstanding / limit == 0.10
    # The small rule can't be leased: even one token per server is twice the whole limit.
    assert SERVERS * 1 == 2 * LIMIT == 200
    return dict(calls=calls, outstanding=outstanding)


def lease_simulation(seed=7):
    """One second of Poisson arrivals at the peak, random server, strict leases debited centrally. Never over the limit."""
    rnd = random.Random(seed)
    limit, batch, offered = 4_000, 2, 6_000  # the same shape at 1/100 scale
    left, local, admitted, calls = limit, [0] * SERVERS, 0, 0
    for _ in range(offered):
        s = rnd.randrange(SERVERS)
        if local[s] == 0 and left >= batch:
            left -= batch; local[s] = batch; calls += 1
        if local[s]: local[s] -= 1; admitted += 1
    assert admitted <= limit and limit - admitted <= SERVERS * batch
    return admitted, sum(local), calls


def tiers():
    """A caller with 5 tokens of their own, while the global tier is refusing. Debit tier by tier, or check all first?"""
    def run(check_first):
        user, ok = 5, 0
        for _ in range(5):
            global_ok = False
            if check_first:
                if user > 0 and global_ok: user -= 1; ok += 1
            else:
                if user > 0:
                    user -= 1
                    if global_ok: ok += 1
        return user, ok
    assert run(False) == (0, 0) and run(True) == (5, 0)


def failure():
    """A limiter that fails closed is in series with the API."""
    api, limiter = 0.9999, 0.999
    month = 30 * 24 * 60
    alone, closed = (1 - api) * month, (1 - api * limiter) * month
    assert round(alone, 1) == 4.3 and round(closed, 1) == 47.5 and int(closed) == 47
    waiting = scale()["peak"] * ENVOY_TIMEOUT_MS / 1000  # Little's law: arrivals x wait
    healthy = scale()["peak"] * 1 / 1000  # at a 1 ms check
    assert round(waiting) == 6_944 and round(healthy) == 347
    return alone, closed, waiting


def regions():
    """1,000 a second worldwide over 3 regions: fixed shares move with demand."""
    shares = [600, 300, 100]
    assert sum(shares) == 1_000 and len(shares) == 3
    static = 1_000 // 3
    assert static == 333 and min(600, static) + min(300, static) + min(100, static) == 733
    return static


def retries(seed=3):
    """1,000 blocked clients told to come back in exactly 60 s, or in 60 s plus up to 10 s of jitter: the busiest 100 ms."""
    rnd = random.Random(seed)
    def busiest(ts):
        c = {}
        for t in ts: c[int(t * 10)] = c.get(int(t * 10), 0) + 1
        return max(c.values())
    same, spread = busiest([60.0] * 1_000), busiest([60 + rnd.uniform(0, 10) for _ in range(1_000)])
    assert same == 1_000 and spread < 30
    return same, spread


if __name__ == "__main__":
    print("scale", scale())
    print("boundary: admitted in two seconds", boundary())
    print("sliding counter", cloudflare_example())
    print("bucket and leak", bucket_and_leak())
    print("bucket, worst minute: burst 100, burst 10", bucket_worst_minute())
    print("GCRA agrees with the bucket; passed", gcra_equals_bucket())
    print("race: admitted with one token", race_step())
    print("placement", placement())
    print("lease", lease(), lease_simulation())
    tiers()
    print("failure: minutes down a month alone, closed; requests waiting", failure())
    print("regions: static third", regions())
    print("retries", retries())
    print("all checks passed")
