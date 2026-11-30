---
id: dsa.exchange-arguments-matroids
title: Exchange arguments and matroids
---

<section data-section="outcomes">

## After this topic you can

- State what an exchange argument must show, and give one on the graphic matroid for Kruskal's
  choice rule.
- Define a matroid by its three axioms and check the exchange property on a concrete example.
- State the general greedy-matroid theorem and explain why it certifies Kruskal's correctness as
  one instance rather than a separate proof.
- Produce a coin system and a 0/1 knapsack instance where the greedy choice is not optimal, and
  say what structural property they are missing.

</section>

<section data-section="internals">

## Into the internals

### The full proof, not just the graphic-matroid case

The reel proves the greedy-matroid theorem only informally, on one matroid. The real proof (Jeff
Erickson's Lecture 8) goes through for *any* matroid and *any* weight function. Let G be the set
GREEDYBASIS returns and suppose, for contradiction, some independent set H beats it in total
weight. The exchange property forces G and H to have the same size, k. Order both by decreasing
weight and let i be the smallest index where G's i-th element is lighter than H's i-th element.
Applying the exchange property to G's first i − 1 elements against H's first i elements produces
an element of H that greedy must have already considered and rejected — but it is heavier than
the element greedy actually accepted at that position, which is impossible, since greedy always
accepts the heaviest independent option available. That contradiction is the whole proof; nothing
in it refers to edges, coins, or any other specific ground set.

### Minimum, not just maximum

GREEDYBASIS as stated finds a *maximum*-weight basis, sorting by decreasing weight. Ordinary
Kruskal finds a *minimum* spanning tree by sorting ascending instead. This isn't a different
algorithm or a different matroid (there is no need to invoke a second, "cographic" matroid here):
negate every weight, and sorting ascending on the original weights is identical to sorting
descending on the negated ones. The independence test (acyclic) never looks at a weight's sign,
so GREEDYBASIS on the negated weights is the exact same run, and it returns the minimum-weight
basis of the original problem. `examples.py` runs the ascending-order version directly and checks
it against Kruskal's own result (chapter 19), rather than re-deriving this symmetry in code.

### Where the name comes from

Matroids were introduced by Hassler Whitney in 1935 as a combinatorial generalization of linear
independence — the name itself means "something sort of like a matrix." The *linear matroid*
(columns of a matrix, independent iff linearly independent in the usual sense) is the motivating
example: a basis of the linear matroid is a basis of the vector space those columns span, in
exactly the linear-algebra sense of the word. The graphic matroid this topic actually uses is a
different, purely combinatorial instance of the same three axioms.

</section>

<section data-section="lab">

## Build, break, measure

There is no runnable lab for this topic — it is a proof-and-counter-example topic, like Chapters
19 and 20's own cut-property and max-flow proofs. Instead, re-run `examples.py`'s own checks by
hand on one more coin system to build the habit of spotting a non-matroid before trusting a
greedy rule on it: take coins {1, 5, 10, 25} (ordinary US change) and convince yourself, by trying
a few targets, that greedy never loses here — then try {1, 5, 11} at target 15 (greedy: one
eleven, four ones, five coins; better: three fives, three coins) and watch it fail the same way
the reel's {1, 3, 4} did. The difference between the two coin systems is exactly the exchange
property holding for one and not the other, even though nothing about the two systems looks
different at a glance.

</section>

<section data-section="production">

## In production

The practical lesson is Theorem 2: a subset system that is missing the exchange property isn't
just "possibly" unsafe for greedy — an adversarial weight function that defeats it can *always*
be constructed, given any pair of independent sets that violates the exchange axiom. That means
there is no shortcut to checking: before trusting a greedy rule on a new optimization problem,
either prove the exchange property (and get the theorem for free, on every weight function at
once) or expect a concrete counter-example to exist, exactly as this topic built one for coins
and one for knapsack. Reaching for "greedy seems to work on my test cases" is exactly the trap:
greedy-by-ratio *does* beat the first (unverified) knapsack instance this topic's own planning
considered, and only a second, carefully checked instance actually demonstrates the failure
(`FACT-CHECK.md`).

</section>

<section data-section="frontier">

## The frontier

The general theorem — greedy is optimal on any matroid, for any weight function — was proved
independently by Richard Rado ("A Theorem on Independence Relations," *Quarterly Journal of
Mathematics* (Oxford) 13(1), 1942, pp. 83–89) and, in the algorithmic form used here, by Jack
Edmonds ("Matroids and the Greedy Algorithm," *Mathematical Programming* 1(1), 1971, pp. 127–136).
Beyond a single matroid, **matroid intersection** — the common independent sets of *two* matroids
at once, which is not itself a matroid in general — is the natural next question, with its own
polynomial-time algorithm; and **submodular optimization** generalizes the greedy-matroid idea
further, to functions (not just weights) with a diminishing-returns property. Neither is built
here.

</section>

<section data-section="next">

## Where this goes next

A matroid tells you, once and for all, that greedy will work on an entire family of problems, no
case-by-case proof required. Knapsack isn't a matroid, so you need another idea; and the single
most useful greedy proof outside graphs isn't about a set at all, it's about a tree built by
always merging the two smallest pieces. That greedy builds the shortest possible code, and it's
still running inside every zip file and inside zstd today. Huffman coding, next.

</section>
