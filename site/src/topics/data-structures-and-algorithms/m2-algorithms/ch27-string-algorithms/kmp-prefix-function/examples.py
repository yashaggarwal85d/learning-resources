"""dsa.kmp-prefix-function — every number the reel shows, verified.

Every assert checks a number or a relationship the reel's steps actually
display. Run with: python3 -I examples.py
"""

import random


def prefix_function_brute(s: str) -> list[int]:
    """O(n^3) definition-following implementation, for cross-checking only."""
    n = len(s)
    pi = [0] * n
    for i in range(n):
        best = 0
        for k in range(0, i + 1):
            if s[:k] == s[i - k + 1 : i + 1]:
                best = k
        pi[i] = best
    return pi


def prefix_function(s: str) -> list[int]:
    """cp-algorithms.com's O(n) algorithm: fall back via pi[j-1] on mismatch."""
    n = len(s)
    pi = [0] * n
    for i in range(1, n):
        j = pi[i - 1]
        while j > 0 and s[i] != s[j]:
            j = pi[j - 1]
        if s[i] == s[j]:
            j += 1
        pi[i] = j
    return pi


def kmp_search(text: str, pat: str) -> tuple[list[int], list[tuple[int, int, int]]]:
    """Full KMP search. Returns (match start positions, fallback events).

    A fallback event (i, old_j, new_j) records the text position and the
    pattern pointer's value before/after a fallback — the text pointer i
    never moves backward; only the pattern pointer j does."""
    pi = prefix_function(pat)
    occurrences = []
    events = []
    j = 0
    for i, c in enumerate(text):
        while j > 0 and c != pat[j]:
            events.append((i, j, pi[j - 1]))
            j = pi[j - 1]
        if c == pat[j]:
            j += 1
        if j == len(pat):
            occurrences.append(i - j + 1)
            j = pi[j - 1]
    return occurrences, events


def brute_search(text: str, pat: str) -> list[int]:
    n, m = len(text), len(pat)
    return [i for i in range(n - m + 1) if text[i : i + m] == pat]


def shortest_period(s: str) -> tuple[int, bool]:
    """k = n - pi[n-1] is the shortest period; it's a valid compression iff it divides n."""
    n = len(s)
    k = n - prefix_function(s)[-1]
    return k, n % k == 0


def naive_match_count(text: str, pat: str, start: int) -> int:
    """How many characters match before the first mismatch (or the pattern ends), starting at `start`."""
    matched = 0
    for i in range(len(pat)):
        if start + i >= len(text) or text[start + i] != pat[i]:
            break
        matched += 1
    return matched


# --- step 1: the naive scan re-compares the same 4 characters at consecutive restarts ---
hook_text, hook_pat = "aaaaaaab", "aaaab"
assert naive_match_count(hook_text, hook_pat, 0) == 4  # mismatch at pattern position 4
assert naive_match_count(hook_text, hook_pat, 1) == 4  # naive restart re-matches the same 4
assert naive_match_count(hook_text, hook_pat, 2) == 4  # and again
assert naive_match_count(hook_text, hook_pat, 3) == 5  # the actual, full match

# --- step 3: the source's own worked prefix-function examples ---
assert prefix_function("abcabcd") == [0, 0, 0, 1, 2, 3, 0]
assert prefix_function("aabaaab") == [0, 1, 0, 1, 2, 2, 3]
assert prefix_function_brute("abcabcd") == [0, 0, 0, 1, 2, 3, 0]
assert prefix_function_brute("aabaaab") == [0, 1, 0, 1, 2, 2, 3]

# --- step 4: the increase-by-at-most-one lemma, on the same example ---
pi_abcabcd = prefix_function("abcabcd")
deltas = [pi_abcabcd[i + 1] - pi_abcabcd[i] for i in range(len(pi_abcabcd) - 1)]
assert deltas == [0, 0, 1, 1, 1, -3]
assert all(d <= 1 for d in deltas)

# --- step 5: the search-phase trace, one fallback jump of 2 ---
text, pat = "abababaca", "ababaca"
occurrences, events = kmp_search(text, pat)
assert occurrences == [2]
assert (5, 5, 3) in events  # at text index 5, pattern pointer falls from 5 to 3
assert occurrences == brute_search(text, pat)

# --- step 6: shortest period / compression, positive and negative cases ---
assert len("abcabcabc") == 9 and prefix_function("abcabcabc")[-1] == 6
assert shortest_period("abcabcabc") == (3, True)
assert len("abcabca") == 7 and prefix_function("abcabca")[-1] == 4
assert shortest_period("abcabca") == (3, False)

# --- broad randomized cross-checks ---
random.seed(27)
for _ in range(500):
    s = "".join(random.choice("ab") for _ in range(random.randint(1, 15)))
    assert prefix_function(s) == prefix_function_brute(s)
    pi = prefix_function(s)
    for i in range(len(pi) - 1):
        assert pi[i + 1] <= pi[i] + 1  # the increase-by-one lemma, general case

for _ in range(500):
    t = "".join(random.choice("ab") for _ in range(random.randint(5, 30)))
    p = "".join(random.choice("ab") for _ in range(random.randint(1, 6)))
    assert kmp_search(t, p)[0] == brute_search(t, p)

print("all assertions passed")
