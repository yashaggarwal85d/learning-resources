"""Lab: a rate limiter against a real Redis. Needs redis-server and redis-benchmark on the PATH; standard library only.

    python redis_lab.py            # about 20 seconds

1. memory per key for each algorithm        3. script throughput of one Redis process
2. read-then-write against one atomic script
It starts its own Redis on a spare port and stops it at the end.
"""
import re, socket, subprocess, threading, time

PORT = 7399
BUCKET_LUA = """
local cap, rate, now = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3])
local h = redis.call('HMGET', KEYS[1], 't', 'ts')
local tokens, ts = tonumber(h[1]) or cap, tonumber(h[2]) or now
tokens = math.min(cap, tokens + math.max(0, now - ts) * rate)
local ok = tokens >= 1
if ok then tokens = tokens - 1 end
redis.call('HSET', KEYS[1], 't', tokens, 'ts', now)
redis.call('EXPIRE', KEYS[1], math.ceil(cap / rate))
return { ok and 1 or 0, tostring(tokens) }
"""


class Conn:
    def __init__(self):
        self.s = socket.create_connection(("127.0.0.1", PORT))
        self.s.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
        self.f = self.s.makefile("rb")

    @staticmethod
    def enc(*args):
        out = b"*%d\r\n" % len(args)
        for a in args:
            b = str(a).encode()
            out += b"$%d\r\n%s\r\n" % (len(b), b)
        return out

    def read(self):
        line = self.f.readline()[:-2]
        kind, rest = line[:1], line[1:]
        if kind == b"-":
            raise RuntimeError(rest.decode())
        if kind == b":":
            return int(rest)
        if kind == b"$":
            n = int(rest)
            return None if n < 0 else self.f.read(n + 2)[:-2].decode()
        if kind == b"*":
            return [self.read() for _ in range(int(rest))]
        return rest.decode()

    def __call__(self, *args):
        self.s.sendall(self.enc(*args))
        return self.read()

    def pipe(self, cmds):
        self.s.sendall(b"".join(self.enc(*c) for c in cmds))
        return [self.read() for _ in cmds]


def used(r):
    return int(re.search(r"used_memory:(\d+)", r("INFO", "memory")).group(1))


def bytes_per_key(r, make, n):
    r("FLUSHALL")
    before, batch = used(r), []
    for i in range(n):
        batch += make(f"rl:user:{i:08d}")
        if len(batch) > 1000:
            r.pipe(batch)
            batch = []
    r.pipe(batch)
    return (used(r) - before) / n


def memory(r):
    us = 1_767_344_711_123_000
    log = lambda m: lambda k: [("ZADD", k, *[v for j in range(m) for v in (us + j * 600, us + j * 600)]), ("EXPIRE", k, 60)]
    rows = {
        "fixed window": (lambda k: [("SET", k + ":28333333", 57, "EX", 60)], 20_000),
        "sliding counter": (lambda k: [("SET", k + ":28333333", 57, "EX", 120), ("SET", k + ":28333332", 57, "EX", 120)], 20_000),
        "token bucket": (lambda k: [("HSET", k, "t", "57.25", "ts", "1767344711123"), ("EXPIRE", k, 60)], 20_000),
        "sliding log, 100 entries": (log(100), 2_000),
        "sliding log, 1000 entries": (log(1000), 400),
    }
    return {name: bytes_per_key(r, make, n) for name, (make, n) in rows.items()}


def race(mode, servers=50, tries=40, limit=100):
    """`servers` connections fire `tries` requests each at one key holding `limit` tokens; how many get through?"""
    admin = Conn()
    admin("FLUSHALL")
    admin("SET", "left", limit)
    sha = admin("SCRIPT", "LOAD", BUCKET_LUA)
    gate, admitted = threading.Barrier(servers), []

    def worker():
        c, mine = Conn(), 0
        gate.wait()
        for _ in range(tries):
            if mode == "read-then-write":
                left = int(c("GET", "left"))
                if left > 0:
                    c("SET", "left", left - 1)
                    mine += 1
            else:  # one script, refill rate so low that nothing returns during the run
                mine += c("EVALSHA", sha, 1, "bucket", limit, 0.0001, 1)[0]
        admitted.append(mine)

    ts = [threading.Thread(target=worker) for _ in range(servers)]
    [t.start() for t in ts]
    [t.join() for t in ts]
    return sum(admitted)


def throughput(r):
    sha = r("SCRIPT", "LOAD", BUCKET_LUA)
    out = subprocess.run(
        ["redis-benchmark", "-p", str(PORT), "-n", "400000", "-c", "50", "-r", "1000000", "--threads", "2", "-q",
         "EVALSHA", sha, "1", "rl:user:__rand_int__", "100", "1.6667", "1767344711"],
        capture_output=True, text=True).stdout
    return float(re.findall(r"([\d.]+) requests per second", out)[-1])


if __name__ == "__main__":
    srv = subprocess.Popen(["redis-server", "--port", str(PORT), "--save", "", "--appendonly", "no", "--loglevel", "warning"])
    try:
        time.sleep(0.5)
        r = Conn()
        print("redis", re.search(r"redis_version:(\S+)", r("INFO", "server")).group(1))
        for name, b in memory(r).items():
            print(f"{name:28s}{b:10.0f} bytes per key")
        for mode in ("read-then-write", "atomic script"):
            print(f"{mode:18s} limit 100, 2000 requests from 50 connections: admitted", [race(mode) for _ in range(5)])
        print("token bucket script:", [round(throughput(r)) for _ in range(3)], "per second, one Redis process")
    finally:
        srv.terminate()
