"""Lab: a cache against a real Redis. Needs redis-server and redis-benchmark on the PATH; standard library only.

    python cache_lab.py            # about a minute

1. memory per 1,000-byte item          4. hit rate of LRU and LFU, before and during a scan
2. reads a second of one process       5. the stale set, and a lease that refuses it
3. a hot key expires: who recomputes?
It starts its own Redis on a spare port and stops it at the end.
"""
import bisect, math, os, random, re, socket, subprocess, sys, tempfile, threading, time
from itertools import accumulate

PORT = 7398
VALUE = "x" * 1000
DB = 0.2  # the pretend database takes 200 ms to rebuild the hot value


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
        if kind == b"-": raise RuntimeError(rest.decode())
        if kind == b":": return int(rest)
        if kind == b"$":
            n = int(rest)
            return None if n < 0 else self.f.read(n + 2)[:-2].decode()
        if kind == b"*": return [self.read() for _ in range(int(rest))]
        return rest.decode()

    def __call__(self, *args):
        self.s.sendall(self.enc(*args))
        return self.read()

    def pipe(self, cmds):
        self.s.sendall(b"".join(self.enc(*c) for c in cmds))
        return [self.read() for _ in cmds]


def used(r):
    return int(re.search(r"used_memory:(\d+)", r("INFO", "memory")).group(1))


def memory(r, n=50_000):
    r("FLUSHALL"); before = used(r)
    for i in range(0, n, 500):
        r.pipe([("SET", f"user:{j:09d}", VALUE, "EX", 3600) for j in range(i, i + 500)])
    return (used(r) - before) / n


def throughput():
    out = []
    for _ in range(3):
        o = subprocess.run(["redis-benchmark", "-p", str(PORT), "-t", "get", "-d", "1000", "-n", "300000", "-c", "50", "-r", "50000", "--csv"],
                           capture_output=True, text=True, check=True).stdout
        out.append(round(float(o.strip().splitlines()[-1].split(",")[1].strip('"'))))
    return out


def stampede(mode, clients=200, seconds=7.0, ttl=3.0, beta=1.0):
    """Clients read one hot key every 10 ms or so. It lives for 3 s, well over the 1.7 s or so
    before expiry at which early refresh starts at this read rate. Count database rebuilds, and the most running at once."""
    r = Conn(); r("FLUSHALL")
    lock, state = threading.Lock(), {"now": 0, "peak": 0, "total": 0, "waits": 0}
    def rebuild(c):
        with lock:
            state["now"] += 1; state["total"] += 1; state["peak"] = max(state["peak"], state["now"])
        time.sleep(DB)
        with lock: state["now"] -= 1
        c("SET", "hot", f"{time.time() + ttl}", "PX", int(ttl * 1000))
    r("SET", "hot", f"{time.time() + ttl}", "PX", int(ttl * 1000))
    stop, start = time.time() + seconds, threading.Barrier(clients)
    def client(i):
        rnd, c = random.Random(i), Conn()
        start.wait()
        while time.time() < stop:
            v = c("GET", "hot")
            if mode == "early" and v is not None and time.time() - DB * beta * math.log(1 - rnd.random()) >= float(v):
                rebuild(c)
            elif v is None:
                if mode != "lock" or c("SET", "hot:lock", i, "NX", "PX", 2000):
                    rebuild(c)
                    if mode == "lock": c("DEL", "hot:lock")
                else:
                    with lock: state["waits"] += 1
            time.sleep(0.01 * (0.5 + rnd.random()))
    ts = [threading.Thread(target=client, args=(i,)) for i in range(clients)]
    for t in ts: t.start()
    for t in ts: t.join()
    return state["peak"], state["total"]


def eviction(policy, keys=100_000, hold=10_000, seed=1):
    """Zipf reads over 100,000 items with room for about 10,000; then the same reads with a one-time scan mixed in."""
    r = Conn(); r("FLUSHALL"); r("CONFIG", "SET", "maxmemory", "0")
    base = used(r)
    r("CONFIG", "SET", "maxmemory-policy", policy); r("CONFIG", "SET", "maxmemory", str(base + int(hold * ITEM)))
    rnd = random.Random(seed)
    cum = list(accumulate(1 / (i + 1) for i in range(keys)))
    draw = lambda: f"user:{bisect.bisect_left(cum, rnd.random() * cum[-1]):09d}"
    scan = iter(range(10 ** 8, 2 * 10 ** 8))
    def run(n, scanning):
        hit = tot = 0
        for _ in range(0, n, 100):
            batch = [draw() for _ in range(100)]
            extra = [f"scan:{next(scan):09d}" for _ in range(100)] if scanning else []
            got = r.pipe([("GET", k) for k in batch + extra])
            hit += sum(g is not None for g in got[:100]); tot += 100
            miss = [k for k, g in zip(batch + extra, got) if g is None]
            if miss: r.pipe([("SET", k, VALUE) for k in dict.fromkeys(miss)])
        return hit / tot
    run(200_000, False)
    out = round(100 * run(100_000, False), 1), round(100 * run(100_000, True), 1)
    r("CONFIG", "SET", "maxmemory", "0")
    return out


LEASE_GET = """local v = redis.call('GET', KEYS[1]); if v then return {v, ''} end
local t = redis.call('INCR', 'lease:counter'); redis.call('SET', KEYS[2], t, 'PX', 10000); return {'', tostring(t)}"""
LEASE_SET = """if redis.call('GET', KEYS[1]) == ARGV[1] then redis.call('DEL', KEYS[1]); redis.call('SET', KEYS[2], ARGV[2]); return 1 end return 0"""


def stale_set():
    """A reads 42 from the database, B writes 43 and deletes the key, then A's late fill arrives. Returns the cached value each way."""
    a, b = Conn(), Conn(); a("FLUSHALL"); db = {"x": 42}
    assert a("GET", "x") is None
    slow = db["x"]; db["x"] = 43; b("DEL", "x"); a("SET", "x", slow)
    plain = a("GET", "x")
    a("FLUSHALL"); db["x"] = 42
    _, token = a("EVAL", LEASE_GET, 2, "x", "x:lease")
    slow = db["x"]; db["x"] = 43; b("DEL", "x", "x:lease")
    stored = a("EVAL", LEASE_SET, 2, "x:lease", "x", token, slow)
    return plain, stored, a("GET", "x")


if __name__ == "__main__":
    tmp = tempfile.mkdtemp()
    srv = subprocess.Popen(["redis-server", "--port", str(PORT), "--save", "", "--appendonly", "no", "--dir", tmp], stdout=subprocess.DEVNULL)
    try:
        for _ in range(50):
            try: r = Conn(); break
            except OSError: time.sleep(0.1)
        ITEM = memory(r); print("bytes per 1,000-byte item", round(ITEM), flush=True)
        print("GET a second, one process", throughput(), flush=True)
        for m in ("none", "lock", "early"):
            print("stampede", m, "(most rebuilds at once, rebuilds in 7 s)", [stampede(m) for _ in range(3)], flush=True)
        for p in ("allkeys-lru", "allkeys-lfu"):
            print("hit rate %", p, "(steady, during a scan)", eviction(p), flush=True)
        print("stale set: cached after a plain set; lease accepted?; cached after", stale_set())
    finally:
        srv.terminate(); srv.wait(); os.rmdir(tmp)
