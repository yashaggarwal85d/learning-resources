<section data-section="outcomes">

## After this topic you can

- Compute the prefix function array for a short string, by hand and by code, and state the
  definition precisely (longest proper prefix of each prefix that is also its suffix).
- State and justify why the prefix function can only rise by one step at a time, and why that's
  what makes the O(n) computation algorithm correct, not merely fast.
- Trace KMP's search phase, including a fallback that jumps the pattern pointer back by more than
  one position, and state precisely why the text pointer itself never moves backward.
- Use the prefix function's final value to find a string's shortest period, and explain why that
  period is only a valid whole-copies compression when it divides the string's length.

</section>

<section data-section="internals">

## Into the internals

### The two-phase complexity, named precisely

Building the prefix-function table costs O(k), where `k` is the pattern's length (step 3's
O(n)-per-pattern-length algorithm, here renamed to the pattern's own letter). The search phase
then costs O(n), where `n` is the text's length, bounded by the amortized argument below. The two
phases run one after another, not nested, so the total is O(n + k) — never O(n·k).

### Who found this, and when

Morris and Pratt described the algorithm in a 1970 technical report. Knuth independently arrived
at the same algorithm weeks later, by way of automata theory rather than string matching directly.
The three published the now-standard joint account in 1977. Separately, Georgy Matiyasevich had
already given an independent two-dimensional-Turing-machine algorithm in 1969 — the first
linear-time string-matching algorithm, predating all three of the 1970/1977 authors, arrived at
through a completely different model of computation.

### The failure-link table as a finite automaton

The prefix function's table doubles as a deterministic finite automaton over the pattern's
alphabet: states are the prefix-function values 0..m (m = pattern length), and the transition from
state `j` on character `c` is computed the same way the search phase's fallback works — fall back
through `π[j-1]` until a character matches `c`, or land on 0. Built once, this automaton answers
questions a single search can't: counting how many times the pattern recurs as a substring across
an enormous or even recursively-defined string (one defined by a generating rule rather than
stored explicitly), by walking the automaton's states instead of re-running a search from scratch
for each occurrence.

### The amortized argument, spelled out

Treat the pattern pointer `j`'s current value as a potential. Every character match (text pointer
advances, pattern pointer rises) raises the potential by exactly 1. Every fallback step (`j = π[j-1]`,
executed inside the `while` loop before a character is even compared) spends potential, since
`π[j-1] < j` strictly. Across the whole search, the potential starts at 0, ends at some value
`j_final >= 0`, and the text pointer advances exactly `n` times, each raising potential by at most
1 — so the total potential ever banked is at most `n`. Since every fallback step must spend
previously banked potential, the total number of fallback steps across the entire search is also
bounded by `n`. Total work (character comparisons plus fallback steps) is therefore O(n), not
O(n·m) — the same style of argument this course already applied to a different structure in the
potential method chapter, now applied to a pointer's position instead of a data structure's
internal state.

</section>

<section data-section="lab">

## In the lab

Run `examples.py`. It cross-checks the O(n) prefix-function algorithm against an O(n³)
definition-following brute force on the two source-worked examples ("abcabcd" -> [0,0,0,1,2,3,0],
"aabaaab" -> [0,1,0,1,2,2,3]) and on 500 random strings, confirming exact agreement and the
increase-by-at-most-one property on every adjacent pair of every output. It cross-checks the full
KMP search against a brute-force O(n·m) substring search on 500 random text/pattern pairs,
confirming identical occurrence sets every time, and reproduces this topic's own worked fallback
event (at text index 5, the pattern pointer falls from 5 to 3). It verifies the shortest-period
formula on both the compressing and non-compressing worked examples.

</section>

<section data-section="production">

## In production

### Where the guarantee actually pays off

KMP's defining property — the text pointer never revisits a character — matters most for
streaming search: searching a pattern inside text arriving incrementally (over a network
connection, or too large to hold in memory at once), where "never re-read a byte" is a hard
requirement, not an optimization. The pattern's failure-link table is built once from the pattern
alone and is entirely reusable across arbitrarily large streamed text.

### Where it doesn't win in practice

Despite the guarantee, most real `memmem`/`strstr` library implementations don't use plain KMP.
They favor algorithms closer to Two-Way string matching or SIMD-accelerated scanning instead,
because KMP's worst-case guarantee rarely matters against typical, non-adversarial text, and those
alternative approaches have better average-case constants on real hardware. (This chapter's own
Boyer-Moore/Two-Way topic is marked skipped in the syllabus, so the mechanics of those alternatives
are named here as a fact about real engineering, not built out.)

</section>

<section data-section="next">

## Where this goes next

KMP's failure links give an exact, deterministic answer with a hard worst-case guarantee, built
entirely from the pattern's own internal structure. The next topic throws that structural insight
away on purpose, in exchange for a different kind of flexibility.

</section>
