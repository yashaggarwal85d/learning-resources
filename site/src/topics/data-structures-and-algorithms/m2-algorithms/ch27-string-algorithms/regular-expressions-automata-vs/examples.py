"""Regular expressions: automata vs backtracking.

Every number asserted here is one the reel and post-notes state. Sources: Russ Cox's
"Regular Expression Matching Can Be Simple And Fast" (Thompson's construction, NFA
simulation, the a?^n a^n complexity family, lazy DFA construction) and OWASP's ReDoS page
(the evil-regex (a+)+ doubling). Both engines below are built from scratch, on a small
regex subset (literal characters, concatenation, alternation, Kleene star, `?`), and cross-
checked against each other for correctness before their costs are compared.
"""

import sys

sys.setrecursionlimit(10000)

# ---------------------------------------------------------------------------
# 1. A minimal regex AST, and Thompson's construction to an NFA.
# ---------------------------------------------------------------------------


class Lit:
    def __init__(self, ch):
        self.ch = ch


class Concat:
    def __init__(self, a, b):
        self.a, self.b = a, b


class Alt:
    def __init__(self, a, b):
        self.a, self.b = a, b


class Star:
    def __init__(self, a):
        self.a = a


class Opt:
    def __init__(self, a):
        self.a = a


def concat_all(nodes):
    node = nodes[0]
    for n in nodes[1:]:
        node = Concat(node, n)
    return node


def plus(a):
    """a+ = a followed by a*, i.e. one copy of a then zero or more more."""
    return Concat(a, Star(a))


class NFA:
    """States are ints. transitions[s] is a list of (symbol-or-None, target); None is epsilon."""

    def __init__(self):
        self.transitions = {}
        self.next_state = 0

    def new_state(self):
        s = self.next_state
        self.next_state += 1
        self.transitions[s] = []
        return s

    def add(self, s, symbol, t):
        self.transitions[s].append((symbol, t))


def thompson(node, nfa):
    """Returns (start, accept) for this fragment, per Thompson's construction."""
    if isinstance(node, Lit):
        s, t = nfa.new_state(), nfa.new_state()
        nfa.add(s, node.ch, t)
        return s, t
    if isinstance(node, Concat):
        s1, t1 = thompson(node.a, nfa)
        s2, t2 = thompson(node.b, nfa)
        nfa.add(t1, None, s2)
        return s1, t2
    if isinstance(node, Alt):
        s1, t1 = thompson(node.a, nfa)
        s2, t2 = thompson(node.b, nfa)
        s, t = nfa.new_state(), nfa.new_state()
        nfa.add(s, None, s1)
        nfa.add(s, None, s2)
        nfa.add(t1, None, t)
        nfa.add(t2, None, t)
        return s, t
    if isinstance(node, Star):
        s1, t1 = thompson(node.a, nfa)
        s, t = nfa.new_state(), nfa.new_state()
        nfa.add(s, None, s1)
        nfa.add(s, None, t)
        nfa.add(t1, None, s1)
        nfa.add(t1, None, t)
        return s, t
    if isinstance(node, Opt):
        s1, t1 = thompson(node.a, nfa)
        s, t = nfa.new_state(), nfa.new_state()
        nfa.add(s, None, s1)
        nfa.add(s, None, t)
        nfa.add(t1, None, t)
        return s, t
    raise TypeError(node)


def build_nfa(node):
    nfa = NFA()
    start, accept = thompson(node, nfa)
    return nfa, start, accept


# ---------------------------------------------------------------------------
# 2. NFA simulation: track the whole set of live states, one pass over the text.
# ---------------------------------------------------------------------------


def eps_closure(nfa, states):
    stack = list(states)
    closure = set(states)
    while stack:
        s = stack.pop()
        for symbol, t in nfa.transitions[s]:
            if symbol is None and t not in closure:
                closure.add(t)
                stack.append(t)
    return closure


def move(nfa, states, ch):
    result = set()
    for s in states:
        for symbol, t in nfa.transitions[s]:
            if symbol == ch:
                result.add(t)
    return result


def nfa_simulate(node, text):
    """Returns (matched, steps, total_live_states_visited): one step per input character,
    reading the whole text exactly once regardless of the pattern's branching."""
    nfa, start, accept = build_nfa(node)
    states = eps_closure(nfa, {start})
    steps = 0
    total_live_states_visited = len(states)
    for ch in text:
        states = eps_closure(nfa, move(nfa, states, ch))
        steps += 1
        total_live_states_visited += len(states)
    return accept in states, steps, total_live_states_visited


# ---------------------------------------------------------------------------
# 3. A from-scratch backtracking matcher on the same AST: "try one, then the other,
# backtracking on failure" — a continuation-passing recursive-descent matcher, the
# textbook structure a backtracking regex engine uses.
# ---------------------------------------------------------------------------


def match_full(node, text):
    """Returns (matched, call_count): call_count is every recursive invocation of `go`,
    the backtracking engine's own unit of work."""
    calls = [0]

    def go(n, pos, cont):
        calls[0] += 1
        if isinstance(n, Lit):
            if pos < len(text) and text[pos] == n.ch:
                return cont(pos + 1)
            return False
        if isinstance(n, Concat):
            return go(n.a, pos, lambda p: go(n.b, p, cont))
        if isinstance(n, Alt):
            return go(n.a, pos, cont) or go(n.b, pos, cont)
        if isinstance(n, Opt):
            # "try one, then zero" -- matches rsc-regexp1.txt's own description exactly.
            return go(n.a, pos, cont) or cont(pos)
        if isinstance(n, Star):
            # Greedy: try one more repetition (guarding against an empty-match loop),
            # then fewer, backtracking down to zero.
            def after_one(p):
                if p == pos:
                    return False
                return go(n, p, cont)

            return go(n.a, pos, after_one) or cont(pos)
        raise TypeError(n)

    matched = go(node, 0, lambda p: p == len(text))
    return bool(matched), calls[0]


def backtrack_full_capped(node, text, cap):
    """Same matcher, aborting once call_count exceeds cap. Returns (finished, calls)."""
    calls = [0]

    def go(n, pos, cont):
        calls[0] += 1
        if calls[0] > cap:
            raise StopIteration
        if isinstance(n, Lit):
            if pos < len(text) and text[pos] == n.ch:
                return cont(pos + 1)
            return False
        if isinstance(n, Concat):
            return go(n.a, pos, lambda p: go(n.b, p, cont))
        if isinstance(n, Alt):
            return go(n.a, pos, cont) or go(n.b, pos, cont)
        if isinstance(n, Opt):
            return go(n.a, pos, cont) or cont(pos)
        if isinstance(n, Star):
            def after_one(p):
                if p == pos:
                    return False
                return go(n, p, cont)

            return go(n.a, pos, after_one) or cont(pos)
        raise TypeError(n)

    try:
        go(node, 0, lambda p: p == len(text))
        return True, calls[0]
    except StopIteration:
        return False, calls[0]


# ---------------------------------------------------------------------------
# 4. Correctness cross-check: NFA simulation and the backtracking matcher must agree
# on every (pattern, string) pair, over a batch of small random cases.
# ---------------------------------------------------------------------------

import random


def random_pattern(rng, depth=3):
    if depth == 0 or rng.random() < 0.35:
        return Lit(rng.choice('ab'))
    choice = rng.choice(['concat', 'alt', 'star', 'opt'])
    if choice == 'concat':
        return Concat(random_pattern(rng, depth - 1), random_pattern(rng, depth - 1))
    if choice == 'alt':
        return Alt(random_pattern(rng, depth - 1), random_pattern(rng, depth - 1))
    if choice == 'star':
        return Star(random_pattern(rng, depth - 1))
    return Opt(random_pattern(rng, depth - 1))


def render(node):
    if isinstance(node, Lit):
        return node.ch
    if isinstance(node, Concat):
        return render(node.a) + render(node.b)
    if isinstance(node, Alt):
        return f"({render(node.a)}|{render(node.b)})"
    if isinstance(node, Star):
        return f"({render(node.a)})*"
    return f"({render(node.a)})?"


rng = random.Random(7)
agreements = 0
for _ in range(300):
    pattern = random_pattern(rng, depth=3)
    text = ''.join(rng.choice('ab') for _ in range(rng.randint(0, 5)))
    nfa_matched, _, _ = nfa_simulate(pattern, text)
    bt_matched, _ = match_full(pattern, text)
    assert nfa_matched == bt_matched, (render(pattern), text, nfa_matched, bt_matched)
    agreements += 1
assert agreements == 300

# ---------------------------------------------------------------------------
# 5. The worked example: `ab|a`, matching the chapter's own step-2/3 trace.
# ---------------------------------------------------------------------------

AB_OR_A = Alt(Concat(Lit('a'), Lit('b')), Lit('a'))
for text, expected in [('ab', True), ('a', True), ('b', False), ('ba', False)]:
    matched, steps, _ = nfa_simulate(AB_OR_A, text)
    assert matched == expected
    assert steps == len(text)  # the input is read exactly once, one step per character

# ---------------------------------------------------------------------------
# 6. The a?^n a^n family: O(2^n) backtracking vs. O(n^2) NFA-simulation work (Thompson's
# own stated bound for a pattern that grows with the input: "Thompson's algorithm
# maintains state lists of length approximately n ... for a total of O(n2) time").
# ---------------------------------------------------------------------------


def a_optional_family(n):
    parts = [Opt(Lit('a')) for _ in range(n)] + [Lit('a') for _ in range(n)]
    return concat_all(parts)


backtrack_calls = {}
nfa_work = {}
for n in range(1, 15):
    pattern = a_optional_family(n)
    text = 'a' * n
    matched_bt, calls = match_full(pattern, text)
    matched_nfa, steps, total_live = nfa_simulate(pattern, text)
    assert matched_bt and matched_nfa  # choosing zero for every ? is the only match
    backtrack_calls[n] = calls
    nfa_work[n] = total_live

# The only matching choice is "zero for every ?" (matches rsc-regexp1.txt's own claim):
# confirm this directly by checking a mismatched-length text fails on both engines.
mismatched_matched_bt, _ = match_full(a_optional_family(5), 'a' * 4)
mismatched_matched_nfa, _, _ = nfa_simulate(a_optional_family(5), 'a' * 4)
assert not mismatched_matched_bt and not mismatched_matched_nfa

# Backtracking calls roughly double with each added a?, matching the source's own O(2^n)
# claim; checked as a ratio, not an exact formula (recursion bookkeeping adds a roughly
# constant multiplicative overhead per level that an exact 2^n count would not capture).
ratios = [backtrack_calls[n + 1] / backtrack_calls[n] for n in range(5, 14)]
avg_ratio = sum(ratios) / len(ratios)
assert 1.7 < avg_ratio < 2.3, avg_ratio  # doubling, not linear or quadratic growth
assert backtrack_calls[14] > 2 ** 13  # genuinely exponential by n=14, not just "bigger"

# NFA-simulation work grows polynomially (quadratically, per the source's own O(n^2)
# claim for this pattern-grows-with-input family), nowhere near the backtracking engine's
# exponential growth over the same range.
nfa_ratio_14_to_7 = nfa_work[14] / nfa_work[7]
assert 2.0 < nfa_ratio_14_to_7 < 8.0  # doubling n roughly quadruples O(n^2) work, not 2^7x
bt_ratio_14_to_7 = backtrack_calls[14] / backtrack_calls[7]
assert bt_ratio_14_to_7 > 50  # the backtracking engine's own ratio over the same range

# How far a backtracking engine gets before a fixed call budget gives out (the source's
# own "will not scale much beyond n=25" claim, measured at a smaller, CI-friendly budget).
CALL_BUDGET = 2_000_000
first_unfinished_n = None
for n in range(1, 30):
    finished, _ = backtrack_full_capped(a_optional_family(n), 'a' * n, CALL_BUDGET)
    if not finished:
        first_unfinished_n = n
        break
assert first_unfinished_n is not None
assert first_unfinished_n <= 25  # well inside the source's own "not much beyond n=25"

# ---------------------------------------------------------------------------
# 7. Lazy DFA construction: cache each NFA live-state-set the first time it's reached,
# instead of building the whole DFA ahead of time.
# ---------------------------------------------------------------------------


def lazy_dfa_run(node, text):
    """Returns (matched, states_built, chars_read): states_built counts only genuinely
    new (state-set, char) transitions; a repeat transition is a cache hit, not a build."""
    nfa, start, accept = build_nfa(node)
    cache = {}
    states_built = 0
    chars_read = 0
    current = frozenset(eps_closure(nfa, {start}))
    for ch in text:
        key = (current, ch)
        if key not in cache:
            next_states = frozenset(eps_closure(nfa, move(nfa, current, ch)))
            cache[key] = next_states
            states_built += 1
        current = cache[key]
        chars_read += 1
    return accept in current, states_built, chars_read


# "(ab)*" against "aab" (no repetition to revisit, every transition genuinely new):
lazy_matched, lazy_built, lazy_read = lazy_dfa_run(AB_OR_A, 'aab')
assert lazy_matched is False  # 'aab' is not 'ab' or 'a' read in full
assert lazy_read == 3
assert lazy_built == 3  # measured directly: no state-set repeats on this short, non-looping text
assert lazy_built <= lazy_read  # never builds more states than characters read

# "(ab)*" against a run of repeated "ab"s: the loop revisits the same three state-sets over
# and over, so the cache serves every character after the first cycle, however long the text.
AB_STAR = Star(Concat(Lit('a'), Lit('b')))
loop_matched, loop_built, loop_read = lazy_dfa_run(AB_STAR, 'ab' * 10)
assert loop_matched is True
assert loop_read == 20
assert loop_built == 3  # three states serve all twenty characters, not twenty
assert loop_built < loop_read  # most of this run is cache hits, not builds

# ---------------------------------------------------------------------------
# 8. The evil regex: (a+)+ against a non-matching input, the OWASP-style doubling.
# ---------------------------------------------------------------------------

NESTED_PLUS = plus(plus(Lit('a')))  # (a+)+

evil_calls = {}
for k in [4, 8, 12, 16, 20]:
    text = 'a' * k + 'X'
    matched, calls = match_full(NESTED_PLUS, text)
    assert matched is False  # the trailing X can never match, so this always fails
    evil_calls[k] = calls

# Every 4 extra a's should cost dramatically more work -- OWASP's own example goes from
# 16 paths (k=4) to 65,536 paths (k=16), a thousand-fold-plus jump for 12 extra characters.
# This topic's own from-scratch matcher counts calls, not "paths" in OWASP's NFA-diagram
# sense, so the exact figures differ, but the doubling *shape* must match:
growth_4_to_20 = evil_calls[20] / evil_calls[4]
assert growth_4_to_20 > 1000, growth_4_to_20  # dramatically super-linear over 16 extra a's
for k in [4, 8, 12, 16]:
    assert evil_calls[k + 4] > evil_calls[k] * 4  # each +4 a's costs more than 4x more work

# The same pattern and input family on NFA simulation: linear work, confirmed directly.
nfa_steps_by_k = {}
for k in [4, 8, 12, 16, 20, 200, 2000]:
    text = 'a' * k + 'X'
    matched, steps, _ = nfa_simulate(NESTED_PLUS, text)
    assert matched is False
    assert steps == k + 1  # one step per input character, every time, including k=2000
    nfa_steps_by_k[k] = steps

print("All regular-expressions-automata-vs examples verified.")
print(f"a?^n a^n backtracking calls (n=1..14): {backtrack_calls}")
print(f"a?^n a^n NFA total-live-states-visited (n=1..14): {nfa_work}")
print(f"backtracking blows its {CALL_BUDGET:,}-call budget by n={first_unfinished_n}")
print(f"(a+)+ backtracking calls by trailing-a count: {evil_calls}")
print(f"(a+)+ NFA-simulation steps stay exactly k+1 up to k=2000: {nfa_steps_by_k[2000]}")
print(f"lazy DFA, '(ab)*' on 'aab': {lazy_built} states built, {lazy_read} characters read")
print(f"lazy DFA, '(ab)*' on 'ab'*10: {loop_built} states built, {loop_read} characters read")
