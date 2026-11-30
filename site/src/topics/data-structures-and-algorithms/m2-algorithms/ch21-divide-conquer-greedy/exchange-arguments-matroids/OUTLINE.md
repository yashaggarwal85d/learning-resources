# Outline: Exchange arguments and matroids (`dsa.exchange-arguments-matroids`)

## Learning outcomes

1. State what an exchange argument must show, and give one on the graphic matroid for Kruskal's choice rule (reusing the already-proved cut property).
2. Define a matroid by its three axioms and check the exchange property on a concrete small example.
3. State the general greedy-matroid theorem and explain why it certifies Kruskal's correctness as one instance rather than a separate proof.
4. Produce, and explain, a coin system and a 0/1 knapsack instance where the greedy choice is not optimal, and say what structural property they are missing.

## Reel steps

### 1. Opening (hook)
- **title (verbatim for reel.tsx/coverage.json):** "The same greedy habit, two outcomes: the network flow stuck at seven units when nine were available, redrawn beside Kruskal's own spanning tree, which is always optimal."
- **fig:** `Opening`
- **On screen:** the Chapter 20 network's own flow, stuck at 7 (cherry, a route marked blocked), redrawn beside Chapter 19's own Kruskal tree on the same six vertices, every accepted edge caramel. Same shape of habit — "take the best option in front of you, right now, never revisit" — opposite outcomes: one is provably always optimal, one got stuck two short of the true maximum (9).
- **Moves:** the stuck flow's four routes draw in, the last one dead-ending in cherry; Kruskal's five safe edges draw in beside it, in caramel, closing into one tree.
- **Final frame:** both results sitting side by side with their numbers (7, stuck; 9, true max; Kruskal's tree, always optimal).
- **Caption point:** same greedy habit, opposite outcomes.

### 2. Predict (within first 4 steps)
- **title (verbatim):** "What makes Kruskal's greedy choice always safe, when the flow's greedy choice got stuck?"
- **fig:** `PredictSafety`
- **Question:** "What is it about Kruskal's rule that makes 'take the best option right now' always safe, when the same habit got the flow stuck?"
- **Options:**
  - "Any optimal solution can be reached from Kruskal's own choices by swapping pieces, one at a time, without ever losing value" (correct)
  - "Kruskal sorts the edges first, and the flow algorithm didn't sort anything"
  - "Kruskal's graph has no cycles to worry about"
  - "The flow network just needed bigger pipes"
- **Explain:** Kruskal's safety was already proved in Chapter 19: the cut property. Read the right way, that proof is a template — an exchange argument — that works on more than spanning trees.

### 3. ExchangeArgument
- **title (verbatim):** "Kruskal's own safety proof, the cut property, restated as a general technique: swap any optimal solution's edges for the greedy ones, one at a time, without ever losing value."
- **fig:** `ExchangeArgument`
- **On screen:** a dimmed "any other spanning tree" skeleton next to Kruskal's own caramel tree. One mismatched edge at a time, the skeleton's edge swaps for Kruskal's edge (cycle property: the swap can't raise the weight), until the skeleton is identical to Kruskal's tree.
- **Moves:** three swap beats, each one highlighting the pair of edges trading places and the cut property that licenses the trade; the skeleton converges onto the caramel tree.
- **Narrator's line of thought:** this is the cut property again, but said in a more general shape: take ANY optimal solution, and show it can be transformed into the greedy one, one swap at a time, without ever getting worse. If that is always possible, the greedy solution itself must be optimal too — by induction on the swaps.
- **Takeaway:** "An exchange argument earns optimality by swapping any optimal solution into the greedy one without ever losing value."

### 4. MatroidDefinition
- **title (verbatim):** "A matroid: a ground set, an independence family closed under taking subsets, and the exchange property between independent sets of different sizes."
- **fig:** `MatroidDefinition`
- **On screen:** a ground set of dots; a nested family of "independent" subsets drawn as outlined blobs growing from empty; three labelled checks drawn against the family: non-empty (the empty blob is inside), heredity (shrink a blob, still inside), exchange (a smaller blob can always borrow one dot from a bigger one and stay inside).
- **Moves:** each axiom draws its own check mark in turn; the exchange check is the one that gets a caramel highlight and a beat of its own, since it's the one the flow network's "independent" routes don't have.
- **Narrator's line of thought:** the first two axioms are easy for almost any "this choice doesn't break things" rule. The exchange axiom is the rare, demanding one — and it's exactly the property step 3's swapping argument needs to go through.

### 5. GraphicMatroid
- **title (verbatim):** "The graphic matroid: edge sets with no cycle are independent, a basis is a spanning tree — exactly Kruskal's own cycle test, relabelled."
- **fig:** `GraphicMatroid`
- **On screen:** Kruskal's own cycle test (an edge set is "independent" exactly when it has no cycle) relabelled as a matroid: the ground set is the edge list, independent sets are acyclic subgraphs, a basis is a spanning tree. Overlaid directly on Chapter 19's own graph.
- **Moves:** the acyclic-subgraph check lights up edge by edge as Kruskal's own union-find test is replayed, each accept/reject matching exactly what Chapter 19 already did.
- **Takeaway:** "Kruskal's own cycle test is the graphic matroid's independence check, edge for edge."

### 6. GreedyMatroidTheorem
- **title (verbatim):** "On any matroid, for any weight function, sorting by weight and keeping what stays independent returns an optimal basis — proved once, by the same exchange argument, never proved again per problem."
- **fig:** `GreedyMatroidTheorem`
- **On screen:** the generic rule — sort the ground set by weight, keep anything that stays independent — stated once, with Kruskal's own run shown as one instance of it (graphic matroid, sort by weight) rather than a separate algorithm.
- **Narrator's line of thought:** this is the payoff: once a problem's "choices so far are still fine" rule is proved to be a matroid — all three axioms — this exact exchange argument, with no changes, proves the greedy algorithm optimal on it. No case-by-case proof needed ever again.
- **Takeaway:** "On any matroid, for any weights, sort by weight and keep what stays independent — that's optimal, no new proof required."

### 7. Predict (second, before the counter-examples)
- **title (verbatim):** "A cashier who always hands over the largest coin that still fits — is 'take the biggest that fits' guaranteed optimal for every coin system?"
- **fig:** `PredictCoin`
- **Question:** "A cashier making change always hands over the largest coin that still fits. Coins {1, 3, 4}, 6 cents owed. Is 'always take the biggest coin that fits' guaranteed optimal here too?"
- **Options:**
  - "No — it can use more coins than necessary" (correct)
  - "Yes, the same exchange argument applies to any 'stays under budget' rule"
  - "Yes, but only because 6 is an even number"
  - "No, because coins can't be reused"
- **Explain:** "stays under budget" sounds exactly like a matroid's "stays independent" — but it isn't one, and the next two steps show exactly where it breaks.

### 8. CoinCounterexample
- **title (verbatim):** "Coins {1, 3, 4}, six cents owed: greedy takes four, one, one — three coins — where three plus three pays it in two."
- **fig:** `CoinCounterexample`
- **On screen:** two paths down a small choice tree for 6 cents with coins {1, 3, 4}: the greedy path (cinnamon) takes 4, then 1, then 1 — three coins; the optimal path (caramel) takes 3, then 3 — two coins.
- **Moves:** the greedy path draws first, landing on 3 coins; the optimal path draws beside it, landing on 2, with a direct count comparison.
- **Takeaway:** "Three coins against two, same six cents: the biggest-fits-first rule isn't safe here."
- **Narrator's line of thought:** why does the exchange argument not rescue this rule? Because the "stays under budget" sets here don't have the exchange property — a bigger under-budget set can't always lend a coin to a smaller one and keep both under budget. No matroid, no free theorem; each case has to be checked on its own (and this one fails).

### 9. KnapsackCounterexample
- **title (verbatim):** "A ten-unit knapsack and three items by value-per-weight: the best-ratio item alone is worth thirty; skipping it for the other two is worth forty-two."
- **fig:** `KnapsackCounterexample`
- **On screen:** a 10-unit knapsack, three items drawn as blocks: A (weight 6, value 30), B (weight 5, value 21), C (weight 5, value 21). Greedy-by-ratio sorts by value/weight and takes A, then has no room for B or C; the true optimum skips A and takes B and C together.
- **Moves:** the ratio ranking draws in (A → 5.0, B and C → 4.2 each), greedy fills the knapsack with only A (value 30, 4 units left over, neither B nor C fits in 4), then the true optimum draws beside it: B and C together, value 42, all 10 units used.
- **Final frame:** 30 against 42, both totals visible.
- **Takeaway:** "Greedy-by-ratio leaves 4 units of room unused and 12 units of value on the table."
- **Narrator's line of thought:** "take or leave" items for knapsack aren't a matroid's independent sets either — taking one item doesn't compose the way an edge set does, since the only thing that matters is the running total weight, not which specific items make it up. No exchange property, no safety net; the next chapter answers this one with dynamic programming instead.

### 10. Recap
- **title (verbatim):** "A matroid is a one-time check that certifies greedy forever; coins and knapsack fail that check, and need their own proof — or, next chapter, their own algorithm."
- **fig:** `Recap`
- **On screen:** the three cases side by side one last time: Kruskal (matroid, exchange argument, always safe), coins (no matroid, greedy fails), knapsack (no matroid, greedy fails). One sentence under each.
- **Narrator's line of thought:** a matroid is a one-time check — prove the three axioms once, and greedy is certified optimal on the whole family of problems, no case-by-case proof ever again. The handoff line, verbatim from CHAPTER.md, closes the step.
- **Body text / handoff (verbatim, CHAPTER.md topic 72 → 73):** "A matroid tells you, once and for all, that greedy will work on an entire family of problems, no case-by-case proof required. Knapsack isn't a matroid, so you need another idea; and the single most useful greedy proof outside graphs isn't about a set at all, it's about a tree built by always merging the two smallest pieces. That greedy builds the shortest possible code, and it's still running inside every zip file and inside zstd today. Huffman coding, next."

## Engagement arc

- **Hook (step 1):** the same greedy habit, opposite outcomes — stuck at 7 against always-optimal Kruskal.
- **Predictions:** step 2 (what makes Kruskal safe — within the first 4 steps) and step 7 (will the coin rule be safe too — before the reveal).
- **Surprising number:** step 9, 30 against 42 (12 units of value left on the table, more than a third of the true optimum).
- **Takeaways (≥3):** steps 3, 6, 8 (plus 9), none more than one per step.
- **Recap:** step 10, pulling the three cases together and handing off to Huffman.

## Narrator's line of thought (beyond the description)

Recorded per step above. The throughline: step 3 and step 6 are the *same* exchange-argument technique, first specialized to one graph, then generalized to any matroid — the narrator should say so explicitly, since that generalization is the whole point of the topic. Steps 8 and 9 both ask "why doesn't the free theorem apply here" before showing the failure, rather than just asserting greedy fails.

## Post-notes headings (layers 5–8; exact headings, matching topic 71's convention)

- `## After this topic you can` — the four learning outcomes above, restated as "what you can now do."
- `## Into the internals` — the full exchange-argument proof of Theorem 1 (general matroids, not just the graphic one, with the k=ℓ step and the smallest-mismatched-index argument from Erickson's notes); the precise relationship between "ordinary ascending-weight Kruskal" and GREEDYBASIS's own decreasing-weight statement (negate the weights — the same algorithm, run on reversed order, returns the minimum-weight basis); Whitney's 1935 motivation ("something sort of like a matrix," the linear matroid).
- `## Build, break, measure` — none planned as a runnable lab (this is a proof-and-counterexample topic, like Chapters 19/20); this heading instead walks through re-running `examples.py`'s own brute-force checks by hand on one more coin system, to build intuition for spotting a non-matroid.
- `## In production` — Theorem 2 (a subset system without the exchange property can always be made to fail by an adversarial weight function) as the practical lesson: before trusting a greedy rule on a new problem, check the exchange property first, or risk exactly the coin/knapsack failure mode on some input.
- `## The frontier` — matroid intersection (two matroids' common independent sets, not itself a matroid) and submodular optimization, named only, with Rado (1942) and Edmonds (1971) cited for the general theorem's origin.
- `## Where this goes next` — the handoff to Huffman coding, verbatim.

## Examples to execute (`examples.py`)

- A generic `greedy_basis(ground_set, weight, is_independent)` function (the pseudocode's literal translation).
- Run it on the graphic matroid of Chapter 19's own 6-vertex, 10-edge graph (reused, not re-derived) with ascending weight order (the ordinary min-spanning-tree reading): assert it returns the identical edge set and total weight (11) that Chapter 19's own `kruskal()` already computed.
- The coin-change counter-example: brute-force the true optimum over all representations of 6 using coins {1, 3, 4}; assert greedy's own count (3) and the brute-force optimum's count (2) are both exactly as claimed, and that the optimum uses 3+3.
- The knapsack counter-example: brute-force every subset of the three items for capacity 10; assert the ratio-greedy answer (value 30, item (6,30) only) and the true optimum (value 42, items (5,24)+(4,18)) match the plan's numbers exactly.
- A small, independent subset-system exchange-property check: verify directly (by enumeration) that the coin "stays under 6" family fails the exchange axiom on a concrete witness pair, so the counter-example is shown to be a structural failure, not a fluke of one target value.

## Claims list (claim → source)

1. Matroid's three axioms (non-emptiness, heredity, exchange) → Erickson, Lecture 8: Matroids.
2. Graphic matroid = acyclic edge subsets; basis = spanning tree → Erickson, same.
3. GREEDYBASIS is optimal on any matroid, any weight function (Theorem 1), proof by exchange argument → Erickson, same.
4. Without the exchange property, an adversarial weight function can defeat greedy (Theorem 2) → Erickson, same.
5. Coin system {1,3,4}, target 6: greedy gives 4+1+1 (3 coins) → Klappenecker, "Giving Change"; optimal (3+3, 2 coins) → computed in `examples.py` by brute force.
6. Greedy fails "in general" on this coin system, not just at one target → Klappenecker, same.
7. Knapsack capacity 10, items A=(6,30)/B=(5,21)/C=(5,21): ratio-greedy picks only A for 30; true optimum is B+C for 42 → computed in `examples.py` by brute force; the plan's original (6,30)/(5,24)/(4,18) was checked and does not fail greedy (see `FACT-CHECK.md`).
8. The general theorem's origin: Rado, "A Theorem on Independence Relations," Q. J. Math. (Oxford) 13(1) (1942), 83–89; Edmonds, "Matroids and the Greedy Algorithm," Math. Programming 1(1) (1971), 127–136 → verified by direct bibliographic search (Crossref-listed DOIs 10.1093/qmath/os-13.1.83 and 10.1007/BF01584082); named only in post-notes "The frontier," not quoted (their text was not fetched).

## Bridge and handoff

- **Bridge** (verbatim, from topic 71's handoff / CHAPTER.md): "Divide and conquer is a template for turning a hard problem into cheaper copies of itself. The other habit this chapter names doesn't shrink the problem at all: it makes one choice, right now, and never looks back. Sometimes that is exactly optimal, and sometimes — you've already seen it fail, pushing flow down a network and getting stuck below the maximum — it is not. What tells the two cases apart? Exchange arguments and matroids, next."
- **Handoff** (verbatim, CHAPTER.md → topic 73): "A matroid tells you, once and for all, that greedy will work on an entire family of problems, no case-by-case proof required. Knapsack isn't a matroid, so you need another idea; and the single most useful greedy proof outside graphs isn't about a set at all, it's about a tree built by always merging the two smallest pieces. That greedy builds the shortest possible code, and it's still running inside every zip file and inside zstd today. Huffman coding, next."

## Concept ledger (unchanged from CHAPTER.md; verified against registry.ts)

- **Introduces:** `exchange-argument`, `matroid`, `matroid-independence-exchange-property`, `graphic-matroid`, `greedy-matroid-optimality`, `greedy-failure-coin-change`, `greedy-failure-knapsack-ratio`.
- **Uses:** `cut-property`, `safe-edge`, `kruskal-algorithm` (all three from `dsa.cut-property-kruskal-s`'s own `introduces`), `flow-network`, `ford-fulkerson` (both from `dsa.max-flow-min-cut`'s own `introduces`), `pseudo-polynomial` (from the Chapter 1 cost-models topic's own `introduces`), `divide-and-conquer-paradigm` (from topic 71's own `introduces`, contrast only).
- **Declared:** none.

## Pre-notes terms (from CHAPTER.md, 4 bullets, all genuinely assumed)

- A set and a subset.
- Independence, in the everyday sense (no element forced by the others).
- Induction as a proof technique.
- A weight function.

## Progress

Research done (section 3): sources fetched and quote-checked (`SOURCES.md`, 2 primary sources, 10/10 quotes verified); Rado/Edmonds citation details verified by direct bibliographic search. Content plan and storyboard (section 4) done, this file. Next: section 5 (fact-check / red team), then section 6 (coverage.json), then section 7 (build every file).
