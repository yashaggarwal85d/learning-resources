---
id: dsa.huffman-coding
title: Huffman coding
---

<section data-section="outcomes">

## After this topic you can

- Build a Huffman tree by hand from a frequency table (repeatedly merge the two lightest nodes)
  and read off codeword lengths and bits from it.
- State and prove, by an exchange argument, that an optimal prefix-free tree is full and that the
  two least-frequent symbols have some optimal tree where they are siblings — and explain why this
  is a different proof from the matroid theorem, not an instance of it.
- Explain why Huffman's greedy merge order builds a globally optimal tree, by induction on
  collapsing the two least-frequent symbols into one.
- Reconstruct a canonical Huffman code (as DEFLATE and zstd actually transmit it) from code
  lengths alone, with no explicit tree.

</section>

<section data-section="internals">

## Into the internals

### The full exchange-argument proof

The reel's step 6 shows one swap direction: a least-frequent symbol (H) trades places with
whichever symbol (alpha) already sits in a deepest, sibling slot. The full argument needs the
swap twice. First, swap H into alpha's slot: since H is one of the two globally least-frequent
symbols and alpha is not, f[alpha] ≥ f[H], so the swap can only lower or hold the tree's cost; but
the tree was already optimal, so the swap can't lower cost either, forcing f[alpha] = f[H] and the
swapped tree optimal too. Second, repeat the same swap for G, the *second* least-frequent symbol,
against whichever symbol beta now sits in the other deepest slot (Lemma 22.2.1 guarantees the
deepest level has a sibling pair). The result is an optimal tree with both H and G as siblings at
maximum depth — the base case Theorem 22.2.3's induction needs.

### The full inductive optimality proof

Collapsing H and G into one combined symbol "GH" (frequency 3) and solving the 7-symbol problem
{A, B, C, D, E, F, GH} the same way gives some optimal tree T'. Expanding "GH" back into H and G
(each one level deeper than "GH" was) turns T' into a tree T for the original 8-symbol problem,
and the algebra is exact: cost(T) = cost(T') + f[H] + f[G], since every other leaf's depth is
unchanged and H and G are each exactly one level deeper than the combined leaf was. By induction
on the number of symbols, T' is optimal for the smaller problem, and this identity then forces T
to be optimal for the original one too — so Huffman's greedy merge order, run to completion, is
not just locally safe but globally optimal.

### Canonical codes, the zstd side

RFC 1951's three-step algorithm (count codes per length, compute each length's starting code,
assign consecutively) works directly on code lengths. Zstandard (RFC 8878 §4.2.1) stores a
per-symbol **Weight** instead: `Number_of_Bits = Max_Number_of_Bits + 1 - Weight` when
`Weight != 0`, so a *larger* weight means a *shorter* code, and `Weight = 0` marks an unused
symbol. On this topic's own lengths (1, 2, 4, 4, 4, 5, 6, 6, so `Max_Number_of_Bits = 6`), the
weights are A=6, B=5, C=3, D=3, E=3, F=2, G=1 — and the eighth, H's own weight, is never
transmitted at all: the decoder sums `2^(weight-1)` over the known seven weights (63), completes
that to the next power of two (64), and the difference (1) is H's weight, exactly matching the
direct formula (`examples.py` checks both routes agree).

</section>

<section data-section="lab">

## Build, break, measure

Re-run `examples.py`'s own `build_huffman_tree` on a different 8-symbol frequency table (edit the
`freqs` dict, or try it on paper first): a more skewed distribution — a bigger ratio between the
heaviest and lightest symbol — widens the gap against the fixed-length code and pushes the
rarest symbol's codeword deeper. A near-uniform table does the opposite: every symbol ends up
with a code close to `⌈log₂ n⌉` bits, and the saving over a fixed-length code shrinks toward zero.
Checking this by hand (or by re-running the script) is the fastest way to build an intuition for
when Huffman coding is worth bothering with, and when a plain fixed-length code is already close
to optimal.

</section>

<section data-section="production">

## In production

A real measurement puts a number on the limits of plain, per-character Huffman coding. Sariel
Har-Peled's lecture notes report compressing the text of Dickens's *A Tale of Two Cities*
(779,940 bytes) with a Huffman code built from its own character frequencies: 439,688 bytes,
tree storage excluded. gzip, on the same text, reaches 301,295 bytes; bzip2 reaches 220,156 bytes.
Per-character Huffman coding is *provably* optimal for the fixed code shape it is given — one
codeword per character, chosen once for the whole file — but that shape is nowhere near the true
redundancy of English text, which lives in runs of repeated phrases and predictable sequences
that a single per-character table cannot see. This is exactly why gzip and zstd don't stop at
Huffman: they run a separate matching pass first (LZ77-style, finding repeated substrings) and use
Huffman coding only as the *last* stage, to compress what that pass leaves behind. Canonical form
is what makes shipping that last stage cheap: a decoder only needs each symbol's code length (or,
in zstd's case, its weight) to rebuild the whole code, so the compressed stream never has to carry
an explicit tree alongside the data it's compressing.

</section>

<section data-section="frontier">

## The frontier

Both formats actually ship a *length-limited* canonical code, not an unbounded one: DEFLATE caps
code lengths at 15 bits, and Zstandard (RFC 8878 §4.2.1) caps them at 11 bits, which complicates
the construction algorithm slightly (a tree built by plain two-lightest merging can, on a
sufficiently skewed input, produce a codeword longer than the cap) but is not built here, since
this topic's own running example never approaches either limit. Beyond Huffman coding entirely,
**arithmetic coding** and **range coding** can beat it when symbol probabilities aren't themselves
exact powers of two (Lemma 22.2.4's special case is the only case where Huffman coding matches the
Shannon entropy bound exactly; in general it can waste up to almost one bit per symbol). Zstandard
itself leans on a different, faster alternative for its length and offset codes: tANS/FSE, a
table-based instance of asymmetric numeral systems, reaching arithmetic-coding-level compression
ratios at Huffman-like decoding speed. Named here only; not built.

</section>

<section data-section="next">

## Where this goes next

Huffman's exchange argument answers one specific question about one specific shape of problem: a
tree built by always combining the two lightest pieces. Most hard problems don't come with any
such trick, and no exchange argument can be found for them, which is exactly what happened with
knapsack a topic ago. What those problems need instead is a way to build the answer out of answers
to smaller versions of the same problem, kept around so they are never recomputed. State,
transition, base case, evaluation order. DP state design, next.

</section>
