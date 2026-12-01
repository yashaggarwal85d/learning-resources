"""dsa.rabin-karp-rolling-hashes — every number the reel shows, verified.

Every assert checks a number or a relationship the reel's steps actually
display. Run with: python3 -I examples.py
"""

import random


def poly_hash(s: str, base: int, mod: int) -> int:
    """Horner's-rule polynomial hash (the source's own worked convention: the first
    character is the most significant digit): h = ((...((s[0]*base + s[1])*base + s[2])...)*base + s[-1]) mod mod."""
    h = 0
    for c in s:
        h = (h * base + ord(c)) % mod
    return h


def roll_hash(old_hash: int, old_char: str, new_char: str, window_len: int, base: int, mod: int) -> int:
    """Roll a window's hash forward by one character (text pointer form, matching
    the source's own worked example: subtract the old leading term, multiply by
    base, add the new trailing term)."""
    base_pow = pow(base, window_len - 1, mod)
    h = (old_hash - ord(old_char) * base_pow) % mod
    h = (h * base) % mod
    h = (h + ord(new_char)) % mod
    return h


def naive_match_count_reads(text_len: int, window: int) -> int:
    """How many character-reads a from-scratch recompute spends across every window."""
    return (text_len - window + 1) * window


def collision_probability(mod: int, k: int) -> float:
    """1 - (1 - 1/mod)**k, the chance of at least one collision across k comparisons."""
    return 1 - (1 - 1 / mod) ** k


def find_small_modulus_collision(mod: int, length: int, alphabet: str = "ab") -> tuple[str, str]:
    """Brute-force search for two distinct strings of `length` colliding under poly_hash
    with base 31 mod `mod`."""
    seen: dict[int, str] = {}
    for bits in range(len(alphabet) ** length):
        s = []
        n = bits
        for _ in range(length):
            s.append(alphabet[n % len(alphabet)])
            n //= len(alphabet)
        s = "".join(s)
        h = poly_hash(s, 31, mod)
        if h in seen and seen[h] != s:
            return seen[h], s
        seen[h] = s
    raise ValueError("no collision found")


def multi_pattern_search(text: str, patterns: list[str]) -> list[tuple[int, str]]:
    """Hash every pattern into a set once; one pass over text checks each window."""
    m = len(patterns[0])
    assert all(len(p) == m for p in patterns)
    mod = 1_000_000_007
    base = 31
    hashes = {poly_hash(p, base, mod): p for p in patterns}
    found = []
    n = len(text)
    if n < m:
        return found
    h = poly_hash(text[:m], base, mod)
    for i in range(n - m + 1):
        if i > 0:
            h = roll_hash(h, text[i - 1], text[i + m - 1], m, base, mod)
        cand = hashes.get(h)
        if cand is not None and text[i : i + m] == cand:
            found.append((i, cand))
    return found


def brute_multi_pattern_search(text: str, patterns: list[str]) -> list[tuple[int, str]]:
    m = len(patterns[0])
    found = []
    for i in range(len(text) - m + 1):
        window = text[i : i + m]
        if window in patterns:
            found.append((i, window))
    return found


def grid_search(text_grid: list[str], pattern_grid: list[str]) -> list[tuple[int, int]]:
    """Row-then-column rolling hash: hash each row's pattern-width window, then roll
    a second hash down the resulting column of row-hashes."""
    ph, pw = len(pattern_grid), len(pattern_grid[0])
    th, tw = len(text_grid), len(text_grid[0])
    mod = 1_000_000_007
    base = 31
    col_base = 1_000_003
    row_hash_of_pattern = [poly_hash(row, base, mod) for row in pattern_grid]
    pattern_hash = poly_hash("".join(f"{h:010d}" for h in row_hash_of_pattern), col_base, mod)
    found = []
    if tw < pw or th < ph:
        return found
    # row-hashes of every (row, col) window of width pw, for every row
    row_window_hash: list[list[int]] = []
    for row in text_grid:
        hashes_in_row = []
        h = poly_hash(row[:pw], base, mod)
        hashes_in_row.append(h)
        for c in range(1, tw - pw + 1):
            h = roll_hash(h, row[c - 1], row[c + pw - 1], pw, base, mod)
            hashes_in_row.append(h)
        row_window_hash.append(hashes_in_row)
    for c in range(tw - pw + 1):
        col_str = "".join(f"{row_window_hash[r][c]:010d}" for r in range(th))
        for r in range(th - ph + 1):
            window_col_str = col_str[r * 10 : (r + ph) * 10]
            h = poly_hash(window_col_str, col_base, mod)
            if h == pattern_hash:
                # verify directly to rule out a collision
                if [text_grid[r + rr][c : c + pw] for rr in range(ph)] == pattern_grid:
                    found.append((r, c))
    return found


def brute_grid_search(text_grid: list[str], pattern_grid: list[str]) -> list[tuple[int, int]]:
    ph, pw = len(pattern_grid), len(pattern_grid[0])
    th, tw = len(text_grid), len(text_grid[0])
    found = []
    for r in range(th - ph + 1):
        for c in range(tw - pw + 1):
            if [text_grid[r + rr][c : c + pw] for rr in range(ph)] == pattern_grid:
                found.append((r, c))
    return found


# --- step 1: the naive scan re-reads all 3 characters at every one-step shift ---
assert naive_match_count_reads(11, 3) == 27  # text "abracadabra" (11 chars), window 3: 9 windows * 3 reads
optimal_reads = 3 + (9 - 1) * 1  # one full window, then one new character per further shift
assert optimal_reads == 11

# --- step 3: the source's own worked rolling example, with every intermediate number ---
assert poly_hash("abr", 256, 101) == 4
assert poly_hash("bra", 256, 101) == 30
base_pow = pow(256, 3 - 1, 101)
assert base_pow == 88  # 256^2 mod 101, the leading term's weight
after_subtract = (4 - ord("a") * base_pow) % 101
assert after_subtract == 53  # drop "abr"'s leading 'a' contribution
after_multiply = (after_subtract * 256) % 101
assert after_multiply == 34  # shift everything up one place
after_add = (after_multiply + ord("a")) % 101
assert after_add == 30  # add "bra"'s new trailing 'a' -- matches hash("bra") exactly
assert roll_hash(4, "a", "a", 3, 256, 101) == 30  # roll "abr" -> "bra": drop leading 'a', add trailing 'a'

# --- step 4: collision probability scaling ---
p1 = collision_probability(10**9 + 9, 1)
p1e6 = collision_probability(10**9 + 9, 1_000_000)
p1e12 = collision_probability(10**9 + 9, 10**12)
assert 0.9e-9 < p1 < 1.1e-9
assert 0.9e-3 < p1e6 < 1.1e-3
assert p1e12 > 0.999

# --- step 2 and step 5: a genuine small-modulus collision, and double hashing's defense ---
s1, s2 = find_small_modulus_collision(mod=97, length=7)
assert s1 != s2
assert poly_hash(s1, 31, 97) == poly_hash(s2, 31, 97)
assert poly_hash(s1, 31, 89) != poly_hash(s2, 31, 89)  # an independently-chosen second modulus doesn't share it

# --- step 6: multi-pattern search, a fixed worked example ---
mp_text = "abracadabra"
mp_patterns = ["abra", "cada"]
mp_found = multi_pattern_search(mp_text, mp_patterns)
assert mp_found == [(0, "abra"), (4, "cada"), (7, "abra")]
assert mp_found == brute_multi_pattern_search(mp_text, mp_patterns)

random.seed(90)
for _ in range(200):
    text = "".join(random.choice("abc") for _ in range(random.randint(5, 20)))
    m = random.randint(1, 4)
    patterns = list({"".join(random.choice("abc") for _ in range(m)) for _ in range(3)})
    if not patterns or len(text) < m:
        continue
    got = sorted(multi_pattern_search(text, patterns))
    want = sorted(brute_multi_pattern_search(text, patterns))
    assert got == want

# --- step 7: 2D matching, a fixed worked example ---
grid_text = ["xxxxxx", "xxabcx", "xxbcdx", "xxxxxx"]
grid_pattern = ["abc", "bcd"]
grid_found = grid_search(grid_text, grid_pattern)
assert grid_found == [(1, 2)]
assert grid_found == brute_grid_search(grid_text, grid_pattern)

random.seed(91)
for _ in range(50):
    th, tw = random.randint(3, 6), random.randint(3, 6)
    ph, pw = random.randint(1, th), random.randint(1, tw)
    text_grid = ["".join(random.choice("ab") for _ in range(tw)) for _ in range(th)]
    pr, pc = random.randint(0, th - ph), random.randint(0, tw - pw)
    pattern_grid = [text_grid[pr + r][pc : pc + pw] for r in range(ph)]
    got = sorted(grid_search(text_grid, pattern_grid))
    want = sorted(brute_grid_search(text_grid, pattern_grid))
    assert got == want

print("all assertions passed")
