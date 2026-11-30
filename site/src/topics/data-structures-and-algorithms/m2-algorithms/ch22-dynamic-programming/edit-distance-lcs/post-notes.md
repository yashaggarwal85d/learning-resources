<section data-section="outcomes">

## After this topic you can

- Write the Wagner–Fischer transition over a pair of string indices, and read an edit script off
  its traceback.
- Explain why Hirschberg's forward/backward split reconstructs the script in linear space without
  costing any extra asymptotic time.
- Decide whether a banded table is sound for a given problem, and say exactly what goes wrong when
  it isn't.
- State what Myers' bit-vector algorithm packs into a machine word, and why that's a constant-
  factor win, not a different growth rate.

</section>

<section data-section="internals">

## Into the internals

### Why LCS and edit distance are the same table read two ways

Longest common subsequence maximizes how much survives; edit distance (without substitution)
minimizes how much is spent. They're related by a fixed identity — the edit distance using only
insertions and deletions equals the sum of the two lengths minus twice the LCS length — which is
why Hirschberg's 1975 paper, written for LCS, extends to edit distance in one sentence at the end:
the same forward/backward split theorem, read as a minimum instead of a maximum.

### What word size actually buys Myers' algorithm

A 64-bit machine word holds the vertical deltas for a 64-character pattern in one register.
Beyond that width, the pattern is split into `ceil(m/w)` blocks, each updated the same way, so the
time bound becomes O(nm/w) rather than O(nm) — real, but bounded by how wide the machine's
registers are, not by anything about the strings themselves. This is exactly why the paper calls
it an engineering result: the recurrence and its worst-case shape are unchanged; only the constant
divides.

### How real aligners use banding

Bioinformatics sequence aligners (BLAST-style tools) don't band blindly — they first find short
exact or near-exact seed matches, then band the full alignment around each seed, because a seed
match gives exactly the kind of prior bound on distance that makes banding sound. Banding without
a seed, on sequences with no prior bound, is the failure mode this topic's own example reproduces.

</section>

<section data-section="lab">

## Build, break, measure

- Reproduce the band failure directly: run `banded_distance` on the twenty-character pair with
  `k=0` and confirm it returns a wrong, too-large value instead of raising an error or returning
  no answer.
- Time the full `wagner_fischer_table` against `myers_bitvector_row` on strings long enough that
  the constant-factor difference becomes visible, and confirm both still agree on every value.

</section>

<section data-section="production">

## In production

- `diff` and `git diff`'s line-level engine (and the next topic's Myers algorithm) build directly
  on this table, read as a graph.
- Spell-checkers and fuzzy search use Myers' bit-vector algorithm (or the closely related
  `editdistance` family of libraries) for exactly the reason this topic names: it's fast and its
  speed doesn't depend on how many differences are allowed.
- DNA/protein aligners band their dynamic programming around seed matches, for the same reason a
  known distance bound makes a stripe sound here.

</section>

<section data-section="frontier">

## The frontier

- The Four Russians / Masek–Paterson technique speeds up the same table by a logarithmic factor
  using precomputed lookup blocks — a third lever, distinct from banding (fewer cells) and
  bit-packing (cheaper cells), named here and left for further reading.
- A long-standing open question: edit distance likely has no truly sub-quadratic exact algorithm
  (a fine-grained lower bound under the Strong Exponential Time Hypothesis), which is why every
  speed-up in this topic changes the constant or trades soundness for speed, never the exponent.

</section>

<section data-section="next">

## Where this goes next

The next topic redraws this exact table as a graph — each cell a node, each transition an edge —
and reframes the search for the minimum-cost path as the shortest-path problem Myers' O(ND) diff
algorithm (the one `git diff` actually runs) solves directly.

</section>
