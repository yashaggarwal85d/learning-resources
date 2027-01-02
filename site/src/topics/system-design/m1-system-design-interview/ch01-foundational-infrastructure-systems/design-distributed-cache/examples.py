"""Design a Distributed Cache: every number the reel shows, computed here or recorded from lab/cache_lab.py.

Assumptions (ours): 100 million daily users x 100 requests, peak 3x, 5 cached reads a request, 1 billion items of 1,000
bytes, a database good for 20,000 reads a second, 80,000 reads a second planned per node, popularity 1/rank (Zipf).
Standard library only; about 10 seconds.
"""
import bisect, hashlib, math

PEAK = round(100_000_000 * 100 / 86_400 * 3)
READS = round(100_000_000 * 100 / 86_400 * 3 * 5)
DB_CAN, NODE_PLAN, NODES, ITEMS = 20_000, 80_000, 22, 1_000_000_000

# Recorded from lab/cache_lab.py: Redis 7.0.15, 4-vCPU cloud VM, 2 January 2027.
ITEM_BYTES = 1_142
GETS = [93_691, 92_223, 97_308]
STAMPEDE = {"none": [200, 200, 200], "lock": [1, 1, 1], "early": [5, 3, 6], "early, 1 s expiry": [48]}  # most rebuilds at once, 200 clients, 200 ms a rebuild, 3 s expiry
LEASES = (17, 1.3)  # sourced, not measured: Facebook's peak database queries on such keys, thousands a second, before and after leases
HITS = {"lru": (71.8, 58.1), "lfu": (77.3, 75.9)}  # steady, then with one scan read per normal read


def scale():
    assert PEAK == 347_222 and READS == 1_736_111
    miss = {h: round(READS * (100 - h) / 100) for h in (99, 98)}
    assert miss == {99: 17_361, 98: 34_722} and miss[99] < DB_CAN < miss[98]
    assert math.ceil(READS / NODE_PLAN) == NODES and min(GETS) > 92_000 > NODE_PLAN
    tb = ITEMS * ITEM_BYTES / 1e12
    assert round(tb, 1) == 1.1
    return miss, tb


def harmonic(n): return math.log(n) + 0.5772156649 + 1 / (2 * n)


def memory_for_hits():
    """Cache the most popular items first, popularity 1/rank. Share of hits for 10% of items; share of items for 99%."""
    total = harmonic(ITEMS)
    ten = harmonic(ITEMS // 10) / total
    need = math.exp(0.99 * total - 0.5772156649) / ITEMS
    assert round(100 * ten) == 89 and round(100 * need) == 81
    assert round(100 * (math.log(10_000) + 0.5772) / (math.log(100_000) + 0.5772)) == 81  # the lab's cache if it kept exactly the most popular tenth
    gb = need * ITEMS * ITEM_BYTES / 1e9
    assert round(gb) == 923 and round(gb / NODES) == 42
    return round(100 * ten, 1), round(100 * need, 1), round(gb), round(gb / NODES)


def h(s): return int.from_bytes(hashlib.blake2b(s.encode(), digest_size=8).digest(), "big")


class Ring:
    def __init__(self, nodes, points):
        self.p = sorted((h(f"{n}#{i}"), n) for n in range(nodes) for i in range(points))
        self.k = [x for x, _ in self.p]

    def node(self, key_hash): return self.p[bisect.bisect_right(self.k, key_hash) % len(self.p)][1]


def moves(keys=100_000):
    """Keys that change node when a 23rd joins 22: by hash modulo, and on a ring. Largest share with 1 and 150 points a node."""
    hs = [h(f"user:{i}") for i in range(keys)]
    mod = sum(x % 22 != x % 23 for x in hs) / keys
    a, b = Ring(22, 150), Ring(23, 150)
    ring = sum(a.node(x) != b.node(x) for x in hs) / keys
    assert all(b.node(x) == 22 for x in hs[:20_000] if a.node(x) != b.node(x))  # keys move only to the new node
    assert round(100 * (1 - 1 / 23)) == 96 == round(100 * mod) and round(100 / 23, 1) == 4.3 and 0.03 < ring < 0.055
    def worst(r):
        c = [0] * 22
        for x in hs: c[r.node(x)] += 1
        return max(c) * 22 / keys
    one, many = worst(Ring(22, 1)), worst(a)
    assert round(one, 1) == 3.9 and round(many, 1) == 1.2
    return round(100 * mod, 1), round(100 * ring, 1), round(one, 1), round(many, 2)


def node_dies():
    """One of 22 nodes is gone: its reads miss, and the others still miss 1%."""
    lost = READS / NODES
    load = round(lost + (READS - lost) * 0.01)
    assert load == 95_486 and round(load / DB_CAN, 1) == 4.8 and round(load / DB_CAN) == 5 and round(100 / NODES, 1) == 4.5
    return round(lost), load


def stampede():
    """A key read 1,000 times a second and rebuilt in 200 ms: reads that arrive before the first rebuild lands."""
    assert round(1_000 * 0.2) == 200 and all(x == 200 for x in STAMPEDE["none"]) and all(x == 1 for x in STAMPEDE["lock"])
    assert max(STAMPEDE["early"]) == 6 and min(STAMPEDE["early"]) == 3 and STAMPEDE["early, 1 s expiry"] == [48]
    assert round(HITS["lru"][0] - HITS["lru"][1]) == 14 and round(HITS["lfu"][0] - HITS["lfu"][1], 1) == 1.4


def stale_set():
    """The late fill, step by step; then the same order with a lease that the delete cancels."""
    db, cache, leases = 42, {}, {}
    got = db; db = 43; cache.pop("x", None); cache["x"] = got
    assert cache["x"] == 42 and db == 43
    db, cache = 42, {}; leases["x"] = 7; token = 7
    got = db; db = 43; cache.pop("x", None); leases.pop("x")
    if leases.get("x") == token: cache["x"] = got
    assert "x" not in cache
    return "42 stays; refused with a lease"


def hot_key():
    """300,000 reads a second of one key: copies on nodes, or a 1-second copy in each of 200 servers."""
    assert math.ceil(300_000 / NODE_PLAN) == 4 and 200 * 1 == 200
    return 4, 200


def write_behind(every=5, writes=2_000):
    """A node that flushes every 5 seconds at 2,000 writes a second can lose this many acknowledged writes."""
    assert every * writes == 10_000
    return every * writes


if __name__ == "__main__":
    print("scale", scale()); print("10% of items hits; items for 99%; GB; GB a node", memory_for_hits())
    print("moved % modulo, ring; fullest node with 1 and 150 points, times fair share", moves())
    print("node dies: reads lost, database load", node_dies()); stampede()
    print("stale set", stale_set()); print("hot key copies, local reads", hot_key()); print("write-behind loss", write_behind())
    print("all checks passed")
