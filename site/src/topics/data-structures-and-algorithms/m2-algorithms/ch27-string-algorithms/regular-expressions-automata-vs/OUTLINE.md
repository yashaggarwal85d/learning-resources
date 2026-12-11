# OUTLINE — dsa.regular-expressions-automata-vs

## Learning outcomes

1. Explain how Thompson's construction compiles a regular expression (alternation, concatenation, Kleene star) to an NFA, and why simulating it breadth-first (tracking the whole set of currently-live states) never backtracks.
2. State the two engines' complexity bounds precisely (O(mn) for NFA simulation; up to O(2^n) for backtracking on an adversarial pattern/input pair) and explain where each bound comes from.
3. Explain what a lazy DFA construction caches, why it gets most of a precomputed DFA's speed without its up-front cost, and how its cache can be bounded.
4. Construct (and explain, not just cite) a small ReDoS-triggering pattern/input pair, and state concretely which regex feature (backreferences) forces a backtracking engine and why an automaton can't support it.

## Reel — 11 steps

### Step 1 — Hook
**Title:** "One extra character in the input. The backtracking engine's time just doubled."
**fig:** `ReDoSHook`
**Visual:** the pattern `a?a?a?...a?aaa` (n copies of `a?` then n literal `a`s) run against the non-matching input `aaa...a` (n a's, no trailing character to let it succeed) on a backtracking engine (step counter climbing, doubling with each added `a?`) side by side with the same pattern/input on an NFA-simulation engine (step counter rising by exactly one per input character, finishing immediately).
**Final frame:** at n=25, the backtracking counter is past 33 million and still climbing; the NFA-simulation counter reads 25 and is done.
**Caption:** same pattern, same input, two engines — one tries every possibility, one tracks all of them at once.

### Step 2 — Thompson's construction: a regex is a small graph
**Title:** "Alternation branches. Concatenation chains. A star loops back on itself."
**fig:** `ThompsonConstruction`
**Visual:** the pattern `ab|a` compiled piece by piece into an NFA fragment: a two-way branch (`|`) merging into two two-character chains (concatenation), each character its own labelled edge, with unlabeled ("epsilon") edges doing the wiring. `fig` reuses the array-of-boxes/graph visual language from this chapter's running convention, drawing states as circles and transitions as arrows.
**Moves:** `Draw` building the graph fragment by fragment, one regex operator at a time.
**Final frame:** the complete NFA for `ab|a`, every state numbered, matching exactly the two strings it should.
**Caption:** the automaton's size tracks the pattern's length, not the strings it can match.

### Step 3 — Predict (within first 4)
**Title:** "Feeding the NFA one character at a time: does it ever have to guess?"
**fig:** `MultiStatePredict`
**predict options:**
- "Yes — at the branch, it has to pick one path and backtrack if that was wrong" (tempting: the backtracking engine's own strategy)
- "No — it tracks every state it could be in at once, so there's nothing to guess" (correct)
- "No — because the pattern `ab|a` has no real ambiguity"
- "It depends on whether the input matches"
**explain:** The branch isn't resolved by choosing — it's resolved by tracking both destinations simultaneously as a *set* of live states, and letting characters that don't match fall out of the set on their own. No guess is made, so there's nothing to undo.
**Visual:** the same `ab|a` NFA run on input `a`: step 0 the live set is {start-reachable states}, step 1 after reading `a` the live set narrows to exactly the states both branches agree are reachable — shown as a set shrinking, never branching into alternate searches.

### Step 4 — Simulating the whole set, one pass
**Title:** "Each character advances every live state along every arrow that matches it."
**fig:** `NFASimulationTrace`
**Visual:** the chapter's own running text/pattern-row convention, extended: instead of one pointer position, a *row of currently-live NFA states*, redrawn after each input character is consumed; demonstrated on `ab|a` against both `ab` and `a`, each finishing in exactly as many steps as characters read.
**Caption:** the input is read exactly once, left to right, regardless of how many ways the pattern could branch.
**takeaway:** "Reading the input once and tracking every live state beats reading it many times and hoping the first guess was right."

### Step 5 — The complexity bound, measured
**Title:** "For a pattern of length m on a text of length n: O(mn), not O(2^n)."
**fig:** `ComplexityMeasured`
**Visual:** the step-1 hook's two counters replotted as a proper growth chart: backtracking calls on `a?^n` doubling with each added `a?` (a straight line on a log-y axis — the signature of exponential growth) against NFA-simulation steps growing in a dead-straight line proportional to n (linear).
**Caption:** the backtracking line isn't just steeper — it's a different shape entirely.
**takeaway:** "O(2^n) and O(mn) aren't close for anything but tiny n — the backtracking engine's cost is a different shape of curve, not just a bigger constant."

### Step 6 — The DFA idea: collapse the set into one state
**Title:** "Every live-state *set* the NFA simulation ever visits is itself one DFA state."
**fig:** `SubsetConstruction`
**Visual:** the `ab|a` NFA's live-state sets from step 4, relabelled as single nodes of an equivalent DFA; each DFA state transition is exactly the "advance every live state" step collapsed into a single table lookup.
**Caption:** a DFA never has to track a set — because the set *is* the state.
**takeaway:** "An NFA's live-state-set computation and a DFA's single-state table lookup are the same work, done at a different time."

### Step 7 — Predict
**Title:** "Build the whole DFA ahead of time, or only the states matching actually visits?"
**fig:** `LazyDFAPredict`
**predict options:**
- "Build it all ahead of time — it's the same automaton either way, so timing shouldn't matter" (tempting: ignores the up-front cost)
- "Build only the states reached during matching, caching each one the first time it's seen" (correct)
- "Neither — a DFA has to be rebuilt for every new input"
- "It only matters for very long patterns"
**explain:** The full DFA's state count can grow far faster than the pattern — in the worst case exponentially in the number of NFA states — so computing every state up front can cost far more than any single match will ever use. Building each state only the first time matching actually reaches it (and caching it) pays only for the states that get used.

### Step 8 — Lazy DFA construction, traced
**Title:** "The first time a state is reached, it's built and cached. Every time after, it's a lookup."
**fig:** `LazyDFACache`
**Visual:** matching `ab|a` against `aab`: the first `a` builds and caches a new DFA state (an NFA-state-set not seen before); the second `a` and the `b` each either hit the cache or build one more new state; a running tally of "states built" vs. "characters read" shows the cache growing only as fast as genuinely new state-sets appear.
**Caption:** after the first few characters of any real pattern, most of the DFA that matters is already cached.
**takeaway:** "Lazy DFA construction gets a precomputed DFA's per-character speed for the states a match actually visits, without ever paying to build the states it doesn't."

### Step 9 — Catastrophic backtracking: an evil regex
**Title:** "`(a+)+` against `aaaaaaaaaaaaaaaaX`: sixteen paths becomes sixty-five thousand."
**fig:** `EvilRegexReveal`
**Visual:** the pattern `(a+)+` (repetition nested inside repetition) against two inputs that both fail to match (`aaaaX`, `aaaaaaaaaaaaaaaaX`) on a backtracking engine: the shorter input's explored-path count and the longer one's, side by side, the second dwarfing the first after only four more `a`s.
**Caption:** every extra `a` roughly doubles the number of ways the repeated group could have split up the string before the engine can prove none of them work.
**takeaway:** "A regex with repetition inside repetition can force a backtracking engine to re-derive the same failure exponentially many ways before it gives up."

### Step 10 — Why automata are immune, and what that costs
**Title:** "RE2 and Rust's regex engine chose the automaton, on purpose, for this reason — and gave up backreferences to get it."
**fig:** `LinearEnginesTradeoff`
**Visual:** two columns: "automaton engines" (RE2, Rust `regex`: linear-time guarantee, no backreferences, no catastrophic backtracking) against "backtracking engines" (most others: backreferences and lookaround supported, no guarantee against an adversarial pattern/input). A single small arrow marks backreferences as the one feature that forces the right-hand column, because testing a backreference match isn't expressible as "which states are reachable" — it depends on *which path* reached a state, which an NFA-simulation throws away on purpose.
**Caption:** the automaton's safety and the backtracking engine's extra features are the same trade-off, seen from two sides.

### Step 11 — Recap
**Title:** "Track every live state at once, and the worst case is just a slower version of the best case."
**fig:** `Recap`
**Visual:** four labelled lines: Thompson's construction (pattern → graph), simulating the whole state set (no guessing, read once), the lazy DFA (cache what's actually visited), and catastrophic backtracking (what a backtracking engine pays for guessing wrong, and why automata can't) — with a line forward to the next chapter's different kind of question (where something sits on a timeline or a plane, not inside a text).

## Engagement arc

- Hook: step 1 (the backtracking counter doubling against the NFA-simulation counter rising by one).
- Predicts: step 3 (does the NFA ever guess) and step 7 (build the whole DFA or only what's visited) — both within the first eight steps (step 3 within the first four, as required).
- Takeaways: steps 4, 5, 6, 8, 9 — five, well past the minimum of three.
- Surprising number: four extra characters of input take the evil-regex path count from 16 to 65,536 — a number that *feels* like it should scale with input length, not double four times over from one extra character apiece.
- Recap: step 11, naming all four ideas and bridging to Chapter 28.

## Narrator's line of thought, per step

1. Names the doubling directly as a measured fact (33 million calls by n=25) before any theory — the number should feel wrong before it's explained.
2. Treats the automaton as a graph with a size proportional to the pattern, not the language it matches — the thing an expert takes for granted but a learner needs stated.
3. Poses the real question (does it ever have to guess) before showing the mechanism that answers it.
4. Makes "read once" a measured fact (step counts equal to character counts), not an assertion.
5. Distinguishes the *shape* of the two growth curves, not just their size — a learner who thinks "exponential is just a bigger version of linear" needs this corrected explicitly.
6. States the subset-construction insight as "the same work done at a different time," which is the actual insight, not just a definition of "DFA."
7. Poses the up-front-cost question before the measurement answers it.
8. Walks the cache hit/miss distinction concretely on a short trace, not abstractly.
9. Lets the doubling (16 → 65,536) do the persuading, then names the mechanism (repetition inside repetition) that causes it.
10. Frames the backreference trade-off as *why* automata can't just also support backreferences (reachability throws away path identity) rather than listing it as an arbitrary limitation.
11. Recaps by naming the four ideas plainly and naming the next chapter's actual subject (intervals and geometry, not sequences).

## Post-notes headings (Deep dive)

- **Outcomes** — the four learning outcomes above, restated for after-the-reel review.
- **Internals** — the exact O(mn) derivation (state-list length ≤ number of NFA states ≈ m, one pass per input character ≈ n); why subset construction's DFA-state count is bounded by 2^(number of NFA states) in the worst case, and why that worst case is rarely reached in practice for typical patterns; the precise reason backreferences break the reachability argument (two different paths reaching "the same" NFA state can disagree on what a backreference should match, so the states aren't really interchangeable once backreferences exist).
- **Lab** — run `examples.py`: Thompson's construction and NFA simulation built directly, cross-checked against a reference brute-force matcher on random small patterns and strings; the `a?^n a^n` family's backtracking-call-count vs. NFA-simulation-step-count growth, measured and checked for the stated O(2^n) vs O(mn) shapes; a minimal lazy-DFA cache built on top of the NFA simulation, with a running count of states built vs. characters read; the `(a+)+`-style evil-regex call-count doubling, measured directly on a from-scratch recursive backtracking matcher.
- **Production** — ReDoS as a real, named class of vulnerability (OWASP's own examples: email-validation and classname-validation regexes in public pattern libraries); RE2's own stated design principle (no backreferences, no lookaround, by deliberate choice) as the production answer to "how do you run untrusted patterns against untrusted input safely"; a one-line mention that memoization-based backtracking mitigations exist but don't recover the automaton's guarantee or backreference support (named, not built, per the expert list's own `out` item).
- **Where this goes next** — the handoff to Chapter 28: every algorithm in this chapter answered a question about position *inside one sequence* (where a pattern occurs in a text); the next chapter's structures answer where something sits on a timeline or a plane.

## Examples to execute (examples.py)

- `compile_thompson(pattern)` / a minimal Thompson-construction NFA builder for a small regex subset (literal characters, concatenation, alternation `|`, Kleene star `*`, `?`), built as fragments with explicit start/accept state sets and epsilon transitions.
- `nfa_simulate(nfa, text)`: breadth-first "advance every live state" simulation; cross-check against a from-scratch recursive backtracking matcher for the same regex subset on a batch of random small patterns and strings — both must agree on every match/no-match verdict.
- Reproduce the source's own `a?^n a^n` family: for growing n, count (a) the backtracking matcher's recursive call count and (b) the NFA simulation's step count on the same non-matching input (`a^n`, one character short of matching); assert the backtracking count roughly doubles per added `a?` (the O(2^n) shape) while the NFA-simulation count grows linearly in n (the O(mn) shape, m fixed here at n+1 states).
- `lazy_dfa_step(cache, nfa, state_set, char)`: the minimal on-the-fly DFA cache — look up `(state_set, char)` in a dict, build and insert it on a miss; run it across a short match and assert the number of cache misses equals the number of genuinely new NFA-state-sets reached, never more than the number of characters read.
- Reproduce OWASP's own evil-regex doubling: a from-scratch backtracking matcher for `(a+)+`-equivalent logic, call count measured on `a*4 + "X"` and `a*16 + "X"` (or the nearest inputs that stay inside a sane time budget); assert the longer input's call count is dramatically larger than a linear scaling would predict, demonstrating the doubling shape directly rather than citing OWASP's own exact 16/65536 figures as this topic's own numbers.
- A capped run of the backtracking matcher against the growing `a?^n a^n` family, recording the smallest n at which it fails to finish inside a fixed call-count budget — the concrete "won't scale much beyond a modest n" claim, measured rather than asserted.

## Bridge (from topic 91's handoff, verbatim)

"Regular expressions generalize the *pattern* itself from one literal string to a whole language of possible strings, which forces a choice between two entirely different execution strategies — one with a hard worst-case guarantee, one without."

## Handoff (to Chapter 28's first topic, `dsa.interval-merging-scheduling`, per CHAPTER.md)

"Every algorithm in this chapter answered a question about position *inside one sequence*: where a pattern occurs in a text. The next chapter leaves sequences behind; its structures answer where something sits *on a timeline or a plane* — intervals that overlap, events that sweep past each other in time or space."

## Concept ledger

- `introduces`: `thompson-nfa-simulation`, `lazy-dfa-construction`, `redos-catastrophic-backtracking`.
- `uses`: (none beyond this chapter's own running vocabulary, per CHAPTER.md).

## Claims list (source for each)

1. Backtracking explores one path at a time and can read the input many times; in the worst case there are exponentially many paths. — rsc-regexp1.txt.
2. Tracking the whole set of live NFA states (Thompson's multi-state simulation) reads the input exactly once and does at worst a constant amount of work per character independent of input length, giving linear time. — rsc-regexp1.txt.
3. The `a?^n a^n` pattern family: a backtracking engine costs O(2^n); Thompson's NFA simulation costs O(mn) (O(n^2) when m is allowed to grow with n). — rsc-regexp1.txt.
4. An NFA can be converted to an equivalent DFA where each DFA state corresponds to a list (set) of NFA states; Thompson's simulation is executing that equivalent DFA, reconstructing each state as needed rather than ahead of time. — rsc-regexp1.txt.
5. Lazy ("on-the-fly") DFA construction caches each newly-reached state, avoiding the cost of recomputing it later, essentially building the DFA as needed instead of all at once; the cache can be bounded by discarding it if it grows too large. Real systems have done this since at least 1985 (egrep). — rsc-regexp1.txt.
6. McNaughton/Yamada and Thompson are both credited with the first regex-to-NFA constructions, though neither paper used the term "NFA" — a historical aside. — rsc-regexp2.txt.
7. RE2 guarantees match time linear in input length, specifically so it can safely run untrusted patterns; it evaluates all alternatives in parallel rather than one at a time, and as a matter of principle does not support backreferences or lookaround because only backtracking solutions for them are known. — re2-readme.txt.
8. The Rust `regex` crate does not share code with RE2 but follows the same principles and gives the same efficiency guarantee. — re2-readme.txt.
9. ReDoS is a real denial-of-service attack exploiting regex engines that can reach exponentially-slow situations on crafted input; an "evil regex" contains repetition inside a repeated group, or overlapping alternation; `(a+)+`-style patterns are a named example, vulnerable to crafted repeated-character inputs. — owasp-redos.txt.
10. For the evil-regex example, going from a 4-`a` to a 16-`a` non-matching input grows the backtracking engine's explored-path count from 16 to 65,536 (OWASP's own path-counting method on their own NFA diagram; this topic's own from-scratch matcher measures its own call count instead, checked for the same doubling shape rather than the exact figures). — owasp-redos.txt.

## Progress

Research (SOURCES.md, 26/26 quotes verified), expert list (coverage.json → expert, 11 items), and
content plan (this file, 11 reel steps) written. Next: fact-check (section 5) re-deriving each
claim above against the fetched source texts, then build `examples.py` and the rest of the topic's
files.
