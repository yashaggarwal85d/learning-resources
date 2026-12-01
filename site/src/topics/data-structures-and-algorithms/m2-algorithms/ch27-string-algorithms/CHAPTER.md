# Chapter 27 plan: String Algorithms (Data Structures & Algorithms, Milestone 2)

This is the contract for this chapter's three topics. The builder keeps to this entry. If a topic
really can't keep to it, record why under `OUTLINE.md` → "Changes from the chapter plan" and say
so in the report.

- **Planned:** 1 December 2026, from `syllabus/data-structures-and-algorithms.md` (Chapter 27) and
  Chapter 25's published handoff (topic 89, `dsa.population-count-bit-scanning`, names "a much
  longer sequence — text" and "where a pattern is inside a string" as this chapter's opening).
  Chapter 26 (Number Theory and Algebraic Algorithms) is entirely `(skipped)` in the syllabus, so
  Chapter 25's last topic hands off directly here, not to anything in Chapter 26.
- **Registry fields shared by every topic:** `domain: 'data-structures-and-algorithms'`,
  `milestone: { number: 2, title: 'Algorithms' }`, `chapter: { number: 27, title: 'String
  Algorithms' }`, with `section` numbered sequentially by the topic's order in this chapter
  (`'27.1'` for topic 90, `'27.2'` for topic 91, `'27.3'` for topic 92 — matching the pattern
  Chapter 25 used, not the syllabus document's own subsection headers). The registry `title` and
  `syllabusTitle` are both the syllabus title word for word.
- **Folders:** all three topics live in `…/m2-algorithms/ch27-string-algorithms/<folder>`, next to
  this file.
- **Status:** `dsa.backtracking-pruning` (Chapter 23) is still `status: 'held'` and every topic
  since has shipped `held` behind it (Chapters 24 and 25, both complete). The same applies here:
  every topic in this chapter ships as `status: 'held'`, fully built and reviewed to the same
  standard as a live topic, until Chapter 23 is flipped live and the live cursor reaches this far.
- **Five syllabus bullets of section 27.1 are marked `(skipped)`** and get no topic: "Z-algorithm",
  "Content-defined chunking", "Boyer–Moore, Horspool and Two-Way", "Aho–Corasick automata". None of
  these are taught here or assumed by any topic below.
- **All of section 27.2 (Suffix structures) is `(skipped)`**: "Suffix arrays and LCP arrays",
  "Suffix trees", "Suffix automata", "BWT and the FM-index", "Manacher's algorithm". This chapter's
  last topic therefore hands off directly to Chapter 28's first topic
  (`dsa.interval-merging-scheduling`), not to anything in section 27.2.
- **Inherits from earlier chapters** (used directly, not re-taught): `potential-method` (already
  live, Chapter 1 — the amortized-cost argument that bounds total pointer movement across a whole
  matching pass); `hashdos` (already live, Chapter 3, `dsa.practical-hash-functions-hashdos` — the
  adversarial-input framing topic 91's syllabus line names directly: "double hashing against
  adversarial inputs" is the same threat model as HashDoS, applied to a rolling hash instead of a
  hash table).
- **Named but not built on:** none this chapter. Section 27.2's suffix structures would be the
  natural "what comes after exact and probabilistic matching" follow-up, but every one of its
  bullets is skipped, so nothing here reaches forward to it even as a one-line mention.
- **Forward references (declared, not taught early):** none.

---

## The chapter

### The problem it solves

Every topic since Chapter 21 has searched, sorted or scanned over a sequence of independent,
unrelated values — comparable items, not language. This chapter's three topics all answer one
question in different ways: given a long text, where (if anywhere) does a shorter pattern occur in
it? The three topics are three fundamentally different answers to that same question, in order of
how much of the pattern's exact literal structure each one actually uses: KMP exploits the
pattern's own internal repetition to avoid ever re-reading text it's already seen; Rabin–Karp
throws exactness away in favor of a numeric fingerprint, trading a (controllable, provably small)
false-positive rate for the ability to search for many patterns or two-dimensional patterns at
once; regular expressions generalize the *pattern* itself from one literal string to a whole
language of possible strings, which forces a choice between two entirely different execution
strategies — one with a hard worst-case guarantee, one without.

### Order of ideas

1. **KMP and the prefix function** establishes the chapter's running example (text `T`, pattern
   `P`, searching for every occurrence of `P` in `T`) and its first key idea: a mismatch during
   matching tells you something reusable about the pattern itself — specifically, how much of a
   match-so-far is also a valid restart point — so the text pointer never needs to move backward
   and re-read characters it's already compared. The prefix function that makes this possible is
   introduced as a reusable primitive in its own right (borders and periods of a string), not just
   a KMP implementation detail.
2. **Rabin–Karp and rolling hashes** answers the same search problem with a completely different
   mechanism: instead of structural insight into the pattern, compare a cheap-to-update numeric
   fingerprint of each window of text against the pattern's fingerprint, verifying only on a
   fingerprint match. This trades KMP's deterministic worst-case guarantee for probabilistic
   guarantees (a collision bound that depends on the hash's modulus and base) and for flexibility
   KMP's automaton doesn't have for free: matching several patterns at once, matching in two
   dimensions, and — because the comparison is numeric rather than structural — needing an explicit
   defense (double hashing, randomized base) against an adversary who can choose the input text.
3. **Regular expressions: automata vs backtracking** generalizes the pattern from one literal
   string to a whole language (alternation, repetition, wildcards), which breaks both of the first
   two topics' approaches outright — neither a fixed failure-link automaton nor a single numeric
   fingerprint describes a language. The chapter's payoff is the contrast between the two engine
   families that remain: compiling the pattern to an automaton (Thompson NFA simulation, optionally
   made fast by constructing a DFA lazily) with a linear-time worst-case guarantee regardless of
   the pattern's shape, versus a backtracking engine that explores the pattern's choices
   recursively, which supports convenient features automata can't (backreferences) at the cost of
   worst-case behavior that can go exponential on an adversarial pattern and input — catastrophic
   backtracking, ReDoS.

### Notation and running convention

`T` (text, length `n`) and `P` (pattern, length `m`) are used throughout, matching the syllabus's
and the sources' own convention. `π` denotes the prefix function, 0-indexed, with `π[i]` the length
of the longest proper prefix of `P[0..i]` that is also a suffix of `P[0..i]`. Every worked trace
uses a short, explicit string (under 12 characters) so every comparison can be checked by hand; no
topic in this chapter hides a claim behind "and this generalizes to longer strings."

### Visual language for this chapter

Text and pattern are both drawn as a row of individually-addressable character cells (one letter
per cell), continuing the array-of-boxes visual language from Chapters 21–25 one level up: a cell
now holds a character instead of a bit or a plain value, with the pattern row drawn directly beneath
the aligned portion of the text it's being compared against. Caramel marks the characters currently
being compared; cherry marks a confirmed match (a prefix-function value revealed, a full pattern
occurrence found); cinnamon marks a second distinct role where a figure needs one (a fingerprint
collision that verification rejects, a backtracking engine's abandoned branch).

---

## Topics

### Topic 90 — KMP and the prefix function

- **id:** `dsa.kmp-prefix-function` · **folder:** `kmp-prefix-function` · **kind:** full
- **Scope (syllabus, clause by clause):**
  - "failure links that never move the text pointer backwards" — the core KMP invariant: on a
    mismatch at pattern position `j`, the algorithm sets `j := π[j-1]` (or restarts at 0) and
    retries, but the text pointer `i` only ever advances, which is what makes the total work
    `O(n + m)` rather than the naive algorithm's `O(n·m)`.
  - "the prefix function as a reusable primitive (periods, borders)" — `π[i]`, the length of the
    longest proper prefix of `P[0..i]` that is also a suffix of `P[0..i]` (a "border" of that
    prefix); the relationship between a string's borders and its periods (a string of length `k`
    has period `p` iff `p = k - (border of the whole string)`, when that quantity divides `k`
    evenly for the strict case, or as a general bound otherwise); using `π` directly to answer
    border/period questions without running a full pattern search.
- **Outcomes:** compute the prefix function array for a short string by hand and by code; state
  and justify (via the potential-method style argument, not just assert) why the text pointer's
  total movement across an entire scan of `T` is `O(n)`; trace KMP's matching phase step by step,
  including at least one mismatch that triggers a failure-link jump of more than one position; use
  `π` to find a string's shortest period without a separate algorithm.
- **Concepts:** `introduces`: `kmp-prefix-function`, `string-border-period`,
  `failure-link-no-backtrack`. `uses`: `potential-method`.
- **Bridge:** from topic 89's handoff, verbatim: "Counting and locating bits inside one machine
  word is as far as a single word goes. The next chapter moves to a much longer sequence — text —
  and asks the analogous question at that scale: not where a bit is inside a word, but where a
  pattern is inside a string."
- **Handoff:** to topic 91 — KMP's failure links give an exact, deterministic answer with a hard
  worst-case guarantee, built entirely from the pattern's own internal structure. The next topic
  throws that structural insight away on purpose, in exchange for a different kind of flexibility.
- **Prerequisites / pre-notes terms:** `potential-method` (already live, Chapter 1) named but not
  re-taught — pre-notes should give only the one-sentence shape of an amortized-cost argument
  (bounding total work across a whole sequence of operations, not each operation individually),
  since this topic doesn't re-derive the potential method itself, only applies its style of
  argument to the pointer-movement bound.
- **Hook / visual idea:** a short text and pattern, aligned character cells; a naive scan hitting a
  mismatch and restarting the pattern from its very first character against the next text
  position (visibly re-comparing characters it's already matched); then the same mismatch handled
  by a failure-link jump that keeps the text pointer exactly where it was.
- **Primary sources to start from:** a current, authoritative reference on the Knuth–Morris–Pratt
  algorithm and the prefix function (e.g. the original KMP paper's own statement of the algorithm,
  or a well-regarded competitive-programming/algorithms reference with a worked prefix-function
  trace), fetched and checked, used to confirm the exact prefix-function recurrence and the
  border/period relationship, not as the sole source for any complexity claim.

### Topic 91 — Rabin–Karp and rolling hashes

- **id:** `dsa.rabin-karp-rolling-hashes` · **folder:** `rabin-karp-rolling-hashes` · **kind:** full
- **Scope (syllabus, clause by clause):**
  - "polynomial rolling hashes" — representing a string as a polynomial evaluated at a base `b`
    modulo a prime `p`, and updating that value in `O(1)` as a fixed-size window slides by one
    character (removing the old leading term, multiplying, adding the new trailing term).
  - "collision probability with a random base modulo a prime" — the standard argument bounding the
    chance two different strings of length `m` hash to the same value, as a function of `p` and the
    number of comparisons made, when the base is chosen uniformly at random from a large enough
    range.
  - "multi-pattern and 2D matching" — hashing several patterns' fingerprints into a set for a
    single text pass (as opposed to KMP's one-pattern automaton); extending the rolling hash to a
    2D grid (row hashes rolled, then those row-hash sequences rolled again column-wise) for matching
    a small grid pattern inside a larger one.
  - "double hashing against adversarial inputs" — using two independent rolling hashes (different
    bases and/or moduli) and requiring both to match before accepting, specifically to defend
    against an adversary who knows a single hash's parameters and can construct inputs that collide
    under it (the same threat model as HashDoS, Chapter 3, applied to a rolling hash instead of a
    hash table's bucket function).
- **Outcomes:** implement a polynomial rolling hash with `O(1)` window updates; state the collision
  probability bound and explain which quantities it depends on; explain how the same technique
  extends to multiple patterns and to 2D matching without re-deriving the rolling update; explain
  concretely why a single fixed hash function is unsafe against an adversarial input and how double
  hashing closes that gap.
- **Concepts:** `introduces`: `rolling-hash`, `polynomial-hash-collision-bound`,
  `multi-pattern-2d-hash-matching`. `uses`: `hashdos`.
- **Bridge:** from topic 90's handoff, verbatim (above).
- **Handoff:** to topic 92 — Rabin–Karp still searches for one or several *literal* strings, just
  by a numeric shortcut instead of a structural one. The next topic breaks the "pattern is a fixed
  string" assumption entirely: a pattern that describes a whole language of possible matches needs
  a fundamentally different kind of machine.
- **Prerequisites / pre-notes terms:** `hashdos` (already live, Chapter 3) named but not re-taught
  — pre-notes should give only the one-sentence shape of what an adversarial-input attack on a hash
  function is (an attacker who knows the hash's parameters choosing inputs that collide on
  purpose), since this topic applies that same threat model to a rolling hash rather than
  re-explaining hash-table attacks from scratch.
- **Hook / visual idea:** a sliding window over a text, its rolling-hash value updating by one
  multiply/add/subtract per shift rather than being recomputed from scratch; a hash match followed
  by an explicit character-by-character verification step (making the "fingerprint match isn't
  proof" point visually, not just in prose); a small 2D grid for the extension.
- **Primary sources to start from:** a current, authoritative reference on the Rabin–Karp algorithm
  and polynomial rolling hashes (e.g. the original Karp–Rabin paper's own collision-probability
  argument, or a well-regarded algorithms reference covering double hashing against adversarial
  inputs), fetched and checked, used to confirm the exact collision bound and the double-hashing
  defense, not as the sole source for any hardware or language-specific claim.

### Topic 92 — Regular expressions: automata vs backtracking

- **id:** `dsa.regular-expressions-automata-vs` · **folder:** `regular-expressions-automata-vs` ·
  **kind:** full
- **Scope (syllabus, clause by clause):**
  - "Thompson NFA simulation" — compiling a regular expression to a nondeterministic finite
    automaton (Thompson's construction) and simulating all active states in parallel per input
    character, which guarantees `O(n·m)` worst-case time (text length times pattern/automaton size)
    with no backtracking and no exponential blowup.
  - "lazy DFA construction" — building the equivalent deterministic automaton's states on demand,
    caching each newly-seen subset-construction state as it's first reached during matching, to get
    DFA-speed per-character transitions without the up-front cost (or potential state-count
    blowup) of building the whole DFA ahead of time.
  - "linear-time engines (RE2, Rust `regex`) vs backtracking engines" — naming real engines that
    take the automaton approach specifically to guarantee linear-time matching, as a deliberate
    design choice (and what capability they give up to get it: no backreferences, since
    backreferences aren't regular).
  - "catastrophic backtracking (ReDoS)" — why a backtracking engine evaluating an ambiguous
    repetition (e.g. nested or overlapping quantifiers) against a crafted non-matching input can
    take exponential time, and why this is a real, named denial-of-service vector (ReDoS) against
    services that run untrusted patterns or untrusted input through a backtracking regex engine.
- **Outcomes:** explain how Thompson's construction compiles a regular expression to an NFA and why
  simulating it breadth-first (all active states at once) avoids backtracking; explain what a lazy
  DFA construction caches and why; state concretely which regex features force a backtracking
  engine (e.g. backreferences) and why automata can't support them; construct (and explain, not
  just cite) a small ReDoS-triggering pattern/input pair and show why a linear engine is immune to
  it.
- **Concepts:** `introduces`: `thompson-nfa-simulation`, `lazy-dfa-construction`,
  `redos-catastrophic-backtracking`. `uses`: (none beyond this chapter's own running vocabulary).
- **Bridge:** from topic 91's handoff, verbatim (above).
- **Handoff:** to Chapter 28's first topic (`dsa.interval-merging-scheduling`) — every algorithm in
  this chapter answered a question about position *inside one sequence*: where a pattern occurs in
  a text. The next chapter leaves sequences behind; its structures answer where something sits
  *on a timeline or a plane* — intervals that overlap, events that sweep past each other in time
  or space.
- **Prerequisites / pre-notes terms:** none beyond this chapter's own topics 90–91 (NFA/DFA are
  introduced fresh here, not assumed); pre-notes should cover only generic regex syntax the reel
  assumes a reader already recognizes (alternation `|`, Kleene star `*`, character classes), not
  re-teach automata theory.
- **Hook / visual idea:** one small regex with a nested/ambiguous repetition, run against a
  crafted non-matching input on a backtracking engine (visibly exploring exponentially many
  branches, time climbing) side by side with the same pattern and input on an NFA-simulation
  engine (visibly finishing in a fixed small number of steps, one pass over the input).
- **Primary sources to start from:** a current, authoritative reference on Thompson's construction
  and NFA/DFA simulation (e.g. Russ Cox's own published articles on regular expression matching, or
  the RE2/Rust `regex` engines' own documentation on their linear-time guarantees), and a current
  reference on ReDoS (e.g. OWASP's ReDoS page or a documented real-world ReDoS incident), fetched
  and checked, used to confirm the exact complexity guarantees and a real, verifiable ReDoS
  example, not asserted from memory.
