---
id: dsa.regular-expressions-automata-vs
title: 'Regular expressions: automata vs backtracking'
---

<section data-section="outcomes">

## After this topic you can

- Explain how Thompson's construction compiles a regular expression to an NFA, and why
  simulating it breadth-first — tracking the whole set of currently-live states — never
  backtracks.
- State the two engines' complexity bounds precisely (O(mn) for NFA simulation; up to O(2ⁿ) for
  backtracking on an adversarial pattern/input pair) and say where each bound comes from.
- Explain what a lazy DFA construction caches, why it gets most of a precomputed DFA's speed
  without its up-front cost, and how its cache can be bounded.
- Construct a small ReDoS-triggering pattern/input pair, and state concretely which regex feature
  (backreferences) forces a backtracking engine, and why an automaton can't support it.

</section>

<section data-section="internals">

## Into the internals

### Why O(mn), precisely

Thompson's simulation keeps a set of live NFA states, at most one per state in the automaton. For
a pattern of length m, the automaton has O(m) states (Thompson's construction adds a constant
number of states per character or operator). Advancing the whole set by one input character does
at most O(m) work (checking every live state's transitions), and the text has n characters, so the
total is O(mn). Nothing about this bound depends on how the pattern branches — a pattern with many
alternations doesn't change the shape of the argument, only the constant inside it.

### Why backtracking can be O(2ⁿ), precisely

A backtracking engine resolves `a?` by trying "one" first, then "zero" on failure (`examples.py`'s
own `Opt` case does exactly this). A chain of n independent `a?`s gives 2ⁿ ways to resolve them, and
if only one resolution leads to a match (the a?ⁿaⁿ family's own structure — matching requires
choosing zero for every `?`), the engine may have to try all but one of the 2ⁿ before succeeding on
the last. This is not a pessimistic worst case invented for this topic: it is exactly the structure
Russ Cox's own article gives, reproduced in `examples.py`.

### Why backreferences break the automaton approach

NFA simulation's efficiency comes from tracking *which states are reachable*, not *which path
reached them*. A backreference (`\1` matching whatever an earlier group matched) needs to know
exactly which path is live, because two different paths that happen to reach "the same" NFA state
can have matched different text in the group being referenced. Once that distinction matters, the
whole point of collapsing paths into a state set collapses with it — which is why RE2 and the Go
and Rust regex engines, by their own stated design principle, do not support backreferences.

</section>

<section data-section="lab">

## In the lab

`examples.py` builds a Thompson-construction NFA compiler and a continuation-passing backtracking
matcher from scratch, on the same small regex subset (literal characters, concatenation,
alternation, Kleene star, `?`), and cross-checks that the two engines agree on every verdict across
300 random small patterns and strings. It reproduces the chapter's own `ab|a` worked trace
(matching, and reading the input exactly once per character). It measures the a?ⁿaⁿ family's own
backtracking-call-count growth (roughly doubling per added `a?`, over 2¹³ calls by n=14) against
the NFA-simulation work's polynomial growth over the identical range, and finds the smallest n at
which a 2,000,000-call budget runs out (n=18, comfortably inside the source's own "not much beyond
n=25" claim). It implements a minimal lazy-DFA cache on top of the NFA simulation and confirms it builds three
states, once, for ten repeats of "ab" against the pattern `(ab)*` — then serves all seventeen
remaining characters from that cache, never building more states than characters read. Finally it measures the `(a+)+` evil-regex pattern's
own call-count growth against a non-matching tail, confirming the dramatic, OWASP-style doubling
shape directly rather than citing OWASP's own exact path-count figures as this topic's own numbers.

</section>

<section data-section="production">

## In production

ReDoS is a real, named vulnerability class, not a theoretical curiosity: OWASP's own page lists
genuine "evil regex" patterns found in public validation-pattern libraries (an email-validation
pattern, a Java classname pattern), each one a grouping-with-repetition shape that a crafted input
can exploit. RE2's own stated design principle is the production answer: when a service must run
patterns or input it doesn't fully trust, give up backreferences and lookaround on purpose, in
exchange for a match-time guarantee that is linear in the input, regardless of the pattern.
Memoization-based mitigations inside a backtracking engine exist and can help on some patterns, but
they don't recover the automaton's guarantee or its backreference trade-off, and they are not built
here — the real fix for an untrusted pattern or untrusted input is the engine choice, not a patch.

</section>

<section data-section="frontier">

## At the frontier

The regex-to-NFA construction is commonly credited to both Ken Thompson (1968) and, independently,
McNaughton and Yamada — even though neither of their original papers used the term "NFA"; the
construction was recognised as an NFA-building algorithm only in hindsight, by later textbooks.
RE2, Go's `regexp` and Rust's `regex` crate all follow the same automaton principle; none of the
three shares code with the others, which is itself evidence that the linear-time guarantee is a
property of the *approach*, not of one specific implementation.

</section>

<section data-section="questions">

## Questions worth sitting with

- If a regex engine supported backreferences *and* wanted a linear-time guarantee, what would it
  have to give up or restrict about how backreferences could be used?
- The a?ⁿaⁿ family only has one way to match. What happens to the backtracking engine's call count
  on a pattern where *many* resolutions lead to a match, instead of just one?

</section>

<section data-section="next">

## Where this goes next

Every algorithm in this chapter answered a question about position *inside one sequence*: where a
pattern occurs in a text. The next chapter leaves sequences behind; its structures answer where
something sits *on a timeline or a plane* — intervals that overlap, events that sweep past each
other in time or space.

</section>
