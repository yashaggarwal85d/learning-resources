# Outline: Huffman coding (`dsa.huffman-coding`)

## Running example (used throughout; verified in `examples.py`)

Eight symbols, A–H, with frequencies A=50, B=20, C=10, D=8, E=5, F=4, G=2, H=1 (sum 100). A fixed code needs ⌈log₂8⌉ = 3 bits per symbol, 300 bits total. Building the Huffman tree by repeatedly merging the two lightest nodes gives code lengths A=1, B=2, C=4, D=4, E=4, F=5, G=6, H=6, codewords A=0, B=10, C=1111, D=1110, E=1100, F=11011, G=110101, H=110100 (the merge order: H+G→3, (H,G)+F→7, E+(…)→12, D+C→18, (E,…)+(D,C)→30, B+(…)→50, A+(…)→100), total 220 bits — 80 bits (26.7%) under the fixed code, with no single codeword longer than 6 bits.

The same length sequence, in symbol order (1, 2, 4, 4, 4, 5, 6, 6), reassigned as a DEFLATE-style canonical code (RFC 1951 §3.2.2's algorithm) gives A=0, B=10, C=1100, D=1101, E=1110, F=11110, G=111110, H=111111 — different bit patterns, same lengths, same total cost, but now reconstructible from the eight numbers (1,2,4,4,4,5,6,6) alone, with no tree to transmit.

## Learning outcomes

1. Build a Huffman tree by hand from a frequency table (repeatedly merge the two lightest nodes) and read off codeword lengths and bits from it.
2. State and prove, by an exchange argument, that an optimal prefix-free tree is full and that the two least-frequent symbols have some optimal tree where they are siblings — and explain why this is a different proof from last topic's matroid theorem, not an instance of it.
3. Explain why Huffman's greedy merge order builds a globally optimal tree, by induction on collapsing the two least-frequent symbols into one.
4. Reconstruct a canonical Huffman code (as DEFLATE and zstd actually transmit it) from code lengths alone, with no explicit tree.

## Reel steps

### 1. Opening (hook)
- **title (verbatim for reel.tsx/coverage.json):** "Eight symbols, a fixed three-bit code costing 300 bits — and a greedy rule that always merges the two lightest pieces first, costing 220."
- **fig:** `Opening`
- **On screen:** the eight frequency bars (A tallest at 50, down to H at 1) beside a "3 bits each, always" fixed-code meter reading 300; a second meter, dimmed, reads 220 with a question mark over how it's reached.
- **Moves:** the eight bars draw in by frequency, tallest first; the fixed-code meter fills to 300; the second meter's needle swings to 220 and holds, unexplained.
- **Final frame:** 300 against 220, both visible, the gap (80 bits, over a quarter of the message) called out.
- **Caption point:** the same eight symbols, two costs — what rule gets to 220?

### 2. Predict (within first 4 steps)
- **title (verbatim):** "Last topic, one theorem certified every matroid-shaped greedy rule at once. Does merging the two lightest pieces first fit that same theorem?"
- **fig:** `PredictMatroid`
- **Question:** "Merging the two lightest pieces, over and over, is a greedy rule. Does last topic's matroid theorem — prove the three axioms once, greedy is certified forever — cover this one too?"
- **Options:**
  - "No — the things being merged are trees, not a growing independent subset, so there's no matroid here to check" (correct)
  - "Yes — any 'always take the two smallest' rule is a matroid by definition"
  - "No — because trees can have cycles"
  - "Yes — the exchange property clearly holds between two frequency values"
- **Explain:** a matroid's exchange property is about growing *one* independent set element by element. Here, the whole structure — a forest of partial trees — collapses by one merge at a time toward a single tree; there is no family of "independent" subsets to check axioms against. This greedy rule needs its own proof, from scratch, by exchange argument on trees, not from last topic's theorem.

### 3. BuildTree
- **title (verbatim):** "Merge the two lightest trees, feed the merged weight back in, and repeat until one tree remains — seven merges for eight symbols."
- **fig:** `BuildTree`
- **On screen:** the eight frequency bars from step 1, now as leaves in a pool; each merge beat pulls the two lightest nodes (bars or already-merged sub-trees) together under a new node labelled with their summed weight, and drops the result back into the pool.
- **Moves:** seven merge beats in order — (H:1, G:2 → 3), (that 3, F:4 → 7), (E:5, that 7 → 12), (D:8, C:10 → 18), (that 12, that 18 → 30), (B:20, that 30 → 50), (A:50, that 50 → 100) — each one highlighting the two lightest weights in the pool at that moment.
- **Final frame:** the complete tree, eight leaves, root weight 100, with left edges read as 0 and right edges as 1.
- **Takeaway:** "Infrequent symbols get merged early and end up deep; frequent symbols get merged last and end up shallow."

### 4. ReadCodewords
- **title (verbatim):** "Reading the tree back out: A's one merge away from the root gets a 1-bit code; H, buried in six merges, gets 6 bits — 220 bits total, 80 under the fixed code."
- **fig:** `ReadCodewords`
- **On screen:** the same tree from step 3, now walked root-to-leaf for each symbol, writing out its 0/1 path as its codeword; a running total accumulates frequency times codeword length.
- **Moves:** eight walk-downs, A first (one edge, code "0") down to G and H last (six edges each); the running-total meter climbs beat by beat to 220.
- **Final frame:** the codeword table (A=0 … H=110100) beside the 220-vs-300 comparison from step 1, now explained.
- **Takeaway:** "220 bits against 300 — the greedy merge rule beat the fixed code by over a quarter, symbol for symbol."

### 5. FullTreeLemma
- **title (verbatim):** "Any optimal prefix-free tree is full — every node has zero or two children — which forces two leaves to share the deepest level."
- **fig:** `FullTreeLemma`
- **On screen:** a candidate tree with one internal node that has a single child, dimmed; the single child gets pulled up a level, shortcutting the one-child node away, and every leaf's depth either drops or stays the same.
- **Moves:** the one-child node fades out, the lone child's edge redraws one level shallower, and a cost meter ticks down, never up.
- **Narrator's line of thought:** a one-child node is pure waste — it costs a bit on every path through it and buys nothing, since removing it can only shorten paths. So an optimal tree never has one — every node has 0 or 2 children, full binary — which means on the deepest level, leaves pair up as siblings.
- **Takeaway:** "A one-child node always costs a bit for nothing: an optimal tree is always full."

### 6. ExchangeIntoSiblings
- **title (verbatim):** "The two least-frequent symbols have some optimal tree where they're siblings: swap one into a deepest slot, and the swap can only help."
- **fig:** `ExchangeIntoSiblings`
- **On screen:** an optimal tree with H and G not yet siblings; some other pair α, β sit at the tree's deepest, sibling slots instead. H swaps into α's slot (α moves to H's old, shallower slot); the depth change is marked on both.
- **Moves:** the swap beat redraws the two edges trading places; a cost-delta readout shows `(f[α] − f[H]) × Δdepth`, which can't be negative since H is one of the two least-frequent symbols and α isn't, so f[α] ≥ f[H].
- **Narrator's line of thought:** this is exactly last topic's exchange-argument *shape* — take an optimal solution, swap a piece in, show the cost can't get worse — but on a tree, not a matroid's independent sets. Since the swap can't raise cost and the tree was already optimal, it can't lower cost either, so the swapped tree is optimal too, and now the two least-frequent symbols are both at the deepest, sibling level.
- **Takeaway:** "Swapping a least-frequent symbol into the deepest slot never raises cost — so an optimal tree with it there always exists."

### 7. Predict (second, before the optimality proof lands)
- **title (verbatim):** "If the two least-frequent symbols are always optimal as siblings, does repeating that trick — merge them, treat the pair as one new symbol, repeat — build an optimal tree overall?"
- **fig:** `PredictInduction`
- **Question:** "Step 6 showed the two least-frequent symbols can always be made siblings in some optimal tree. If you merge them into one combined symbol and solve the smaller problem the same way, do you get an optimal tree for the *whole* original problem?"
- **Options:**
  - "Yes — and that's exactly Huffman's algorithm, proved correct by induction on the smaller problem" (correct)
  - "No — merging changes the problem too much to say anything about the original"
  - "Yes, but only if the two symbols have equal frequency"
  - "No — the proof would need to check every possible tree shape directly"
- **Explain:** this is the one step left: show that an optimal tree for the smaller, merged problem converts directly into an optimal tree for the original one, with a cost that differs by exactly the combined symbol's frequency. Induction on the number of symbols finishes the job.

### 8. InductiveOptimality
- **title (verbatim):** "Collapsing the two least-frequent symbols into one combined symbol and solving that smaller problem gives a tree whose cost is exactly the original optimum, minus their combined frequency."
- **fig:** `InductiveOptimality`
- **On screen:** H and G (the two least-frequent, from the running example) shown merging into a single combined leaf weighted 3; the smaller 7-symbol problem (A..F, plus the combined "GH" leaf) solves the same way; expanding "GH" back into H and G at the end adds exactly one bit to each of their depths.
- **Moves:** H and G's leaves slide together into one combined node; the smaller tree builds (reusing step 3's own merge animation, compressed); the combined leaf then splits back open into H and G, each one level deeper than the combined leaf was.
- **Narrator's line of thought:** cost of the big tree equals cost of the small tree plus the combined symbol's own frequency — algebra, not assumption, since every other leaf's depth is unchanged and H and G are each exactly one level deeper than "GH" was. By induction, the small tree is optimal (fewer symbols), so the big tree built this way is optimal too. That's the whole proof: Huffman's greedy merge order, run to completion, builds a globally optimal tree, not just a locally safe first choice.
- **Takeaway:** "Merge, solve smaller, expand back: each step's optimality carries over exactly, so the whole greedy algorithm is optimal, by induction."

### 9. CanonicalCodes
- **title (verbatim):** "DEFLATE doesn't transmit the tree: the eight lengths 1, 2, 4, 4, 4, 5, 6, 6 are enough to rebuild the whole code, assigned shortest-length-first, consecutively, in symbol order."
- **fig:** `CanonicalCodes`
- **On screen:** the running example's eight code lengths, sorted by length then symbol order (A, B, then C/D/E tied, then F, then G/H tied); DEFLATE's own three-step algorithm (count codes per length, compute each length's starting code, assign consecutively) runs on them, producing A=0, B=10, C=1100, D=1101, E=1110, F=11110, G=111110, H=111111 — different bit patterns than step 4's tree-built codewords, same lengths, same total cost.
- **Moves:** the length list sorts into place; a running "next code" counter climbs through each length tier, stamping out consecutive codewords one symbol at a time.
- **Final frame:** the eight canonical codewords beside the eight lengths that generated them, with the original tree-built codewords from step 4 shown crossed out underneath — same cost, no tree needed.
- **Takeaway:** "Eight numbers, 1 through 6, are enough to rebuild the whole code — no tree ever has to be sent."

### 10. Recap
- **title (verbatim):** "Merge the two lightest, prove it optimal by exchange and induction, then ship only the lengths — Huffman's 1952 algorithm, still running inside every zip file and inside zstd today."
- **fig:** `Recap`
- **On screen:** the three beats side by side one last time: the 220-vs-300 build (steps 3–4), the exchange-and-induction proof (steps 5–8), the canonical lengths-only code (step 9). One sentence under each.
- **Narrator's line of thought:** three different kinds of result from one simple rule — a concrete number (220 against 300), a proof that it's never just "pretty good" but truly optimal, and a practical trick (lengths alone) that's why this 1952 algorithm is still what DEFLATE and zstd ship today. The handoff line, verbatim from CHAPTER.md, closes the step.
- **Body text / handoff (verbatim, CHAPTER.md topic 73 → next chapter):** "Huffman's exchange argument answers one specific question about one specific shape of problem: given fixed frequencies, what's the cheapest fixed assignment of codewords? Real compressors still need to choose what to feed it, and real greedy choices still need their own proof, not a borrowed one. The next chapter's algorithms don't choose once and move on at all — they build a solution up from an exponential number of overlapping subproblems, and the hard part is naming the state so there are only polynomially many of them. DP state design, next."

## Engagement arc

- **Hook (step 1):** 300 bits against 220 bits, same eight symbols, unexplained gap.
- **Predictions:** step 2 (does last topic's matroid theorem cover this greedy rule too? — within the first 4 steps) and step 7 (does the sibling-exchange trick generalize by induction? — before the optimality proof's payoff).
- **Surprising number:** step 9 — eight small integers (1,2,4,4,4,5,6,6) are the entire transmitted code; no tree, no codewords, travel at all.
- **Takeaways (≥3):** steps 3, 4, 5, 6, 8, 9 (six total, none more than one per step).
- **Recap:** step 10, pulling the build, the proof, and the canonical trick together, handing off to DP.

## Narrator's line of thought (beyond the description)

Recorded per step above. The throughline: step 2 explicitly closes off the tempting shortcut ("is this just last topic again?") before building anything, so the viewer knows from the start that a new proof is coming, not a corollary. Steps 5–8 are one continuous argument (full tree → sibling exchange → induction) and the narrator should say so explicitly between them, the way topic 72's steps 3 and 6 were flagged as "the same technique, twice." Step 9 is deliberately framed as a payoff of the proof, not a separate fact: because Huffman's tree is *provably* optimal, its shape (the length sequence) alone is worth shipping.

## Post-notes headings (layers 5–8; exact headings, matching topic 72's convention)

- `## After this topic you can` — the four learning outcomes above, restated as "what you can now do."
- `## Into the internals` — the full proofs of Lemma 22.2.1 (full binary tree), Lemma 22.2.2 (sibling exchange, both swap directions spelled out including the symmetric argument for the *second* least-frequent symbol, which the reel's step 6 only shows once), and Theorem 22.2.3 (full inductive argument with the algebraic cost identity spelled out); the zstd/RFC 8878 variant of canonical codes (a per-symbol Weight standing in for a length, with the last symbol's weight implied by completing to the next power of two), worked on this topic's own length sequence (1,2,4,4,4,5,6,6 → Max_Number_of_Bits 6 → weights A=6,B=5,C=3,D=3,E=3,F=2,G=1, with H's weight 1 derivable from completing the sum of 2^(weight−1) to the next power of two).
- `## Build, break, measure` — re-run `examples.py`'s own Huffman builder on a different, more skewed 8-symbol frequency table by hand (or by editing the script), and check that the more skewed the frequencies, the bigger the gap against the fixed-length code gets, and the deeper the rarest symbol's codeword goes.
- `## In production` — the real "A Tale of Two Cities" numbers from Har-Peled's notes: 779,940 raw bytes, 439,688 bytes under a straight per-character Huffman code (tree storage excluded), against gzip's 301,295 and bzip2's 220,156 — a per-character Huffman code is provably optimal for the fixed code shape it's given, but that shape (one codeword per character, no context) is nowhere near the true redundancy of English text; that gap is exactly why gzip and zstd use Huffman only as their last, entropy-coding stage, after a separate pass (LZ77-style matching) already exploits the context Huffman alone can't see.
- `## The frontier` — adaptive and canonical Huffman variants used in real formats (DEFLATE's length-limited codes, capped at 15 bits, and zstd's 11-bit cap per RFC 8878), and arithmetic/range coding as the asymptotically better alternative when symbol probabilities aren't themselves powers of two (named only, not proved).
- `## Where this goes next` — the handoff to the chapter's DP state-design topic, verbatim.

## Examples to execute (`examples.py`)

- A generic `build_huffman_tree(freqs)` function (the merge-the-two-lightest construction, using a real binary heap via `heapq`) and a `code_lengths_and_words(tree)` walker.
- Run it on the running example's 8-symbol frequency table; assert the exact code lengths (A=1,B=2,C=4,D=4,E=4,F=5,G=6,H=6), the exact total bit cost (220), and the exact merge order (the seven pairs and their combined weights, as listed in the running example above).
- Assert the fixed-length cost for 8 symbols is 300 bits, and that 300 − 220 = 80 (26.7% smaller, computed and asserted, not just stated).
- A canonical-code builder implementing RFC 1951 §3.2.2's three-step algorithm exactly (`bl_count`, `next_code`, consecutive assignment); run it on the running example's own length sequence (1,2,4,4,4,5,6,6) in symbol order; assert the exact canonical codewords (A=0,B=10,C=1100,D=1101,E=1110,F=11110,G=111110,H=111111) and that they are prefix-free (no codeword is a prefix of any other, checked by direct pairwise comparison) and have exactly the same total bit cost (220) as the original tree-built code.
- A zstd-weight converter (RFC 8878 §4.2.1's formula) applied to the same length sequence; assert the weights (A=6,B=5,C=3,D=3,E=3,F=2,G=1) and that completing the sum of 2^(weight−1) over the known weights to the next power of two yields exactly H's own weight (1) and Max_Number_of_Bits (6), matching the tree's own depth.
- A brute-force check, over all binary trees on a small (4–5 symbol) frequency table, that the merge-the-two-lightest tree really is the minimum-cost tree among every possible full binary tree shape — a direct, independent check of optimality beyond the proof, on an instance small enough to enumerate.

## Claims list (claim → source)

1. Prefix-free code definition; Morse code is prefix but not prefix-free → Har-Peled, CS 573 Fall 2014 notes, §22.2.
2. Construction algorithm (merge two least-frequent, feed weight back, repeat), due to David Huffman (1952) → Har-Peled, same, §22.2.3; bibliographic citation of the original paper verified directly (Proc. IRE 40(9):1098–1101, Sept. 1952).
3. Lemma 22.2.1 (optimal tree is full; two deepest leaves are siblings), with proof → Har-Peled, same, §22.2.4.1–2.
4. Lemma 22.2.2 (two least-frequent symbols have an optimal tree where they're siblings), with full exchange-argument proof → Har-Peled, same, §22.2.4.3–5.
5. Theorem 22.2.3 (Huffman's greedy merge order builds a globally optimal tree), with full inductive proof → Har-Peled, same, §22.2.4.6–9.
6. Real "A Tale of Two Cities" compression numbers (779,940 / 439,688 / gzip 301,295 / bzip2 220,156) → Har-Peled, same, §22.2.5.
7. Entropy connection (Lemma 22.2.4): when every p_i is an exact power of 1/2, Huffman code length equals l_i exactly → Har-Peled, same, §22.2.7.
8. DEFLATE's canonical-code rules and three-step algorithm → RFC 1951 §3.2.1–2 (fetched via the HTML rendering, since the plain-text rendering silently drops this section).
9. Zstandard's weight-based canonical code and the implied-last-symbol-weight rule → RFC 8878 §4.2.1 and §4.2.1.3.
10. This topic's own 8-symbol frequency table, its Huffman tree, canonical code, and zstd weights, and the "A Tale of Two Cities" comparison numbers, are all independently computed/verified in `examples.py`, not taken from any source on faith.

## Bridge and handoff

- **Bridge** (verbatim, from topic 72's handoff / CHAPTER.md): "A matroid tells you, once and for all, that greedy will work on an entire family of problems, no case-by-case proof required. Knapsack isn't a matroid, so you need another idea; and the single most useful greedy proof outside graphs isn't about a set at all, it's about a tree built by always merging the two smallest pieces. That greedy builds the shortest possible code, and it's still running inside every zip file and inside zstd today. Huffman coding, next."
- **Handoff** (verbatim, CHAPTER.md → next chapter's DP state-design topic): "Huffman's exchange argument answers one specific question about one specific shape of problem: given fixed frequencies, what's the cheapest fixed assignment of codewords? Real compressors still need to choose what to feed it, and real greedy choices still need their own proof, not a borrowed one. The next chapter's algorithms don't choose once and move on at all — they build a solution up from an exponential number of overlapping subproblems, and the hard part is naming the state so there are only polynomially many of them. DP state design, next."

## Concept ledger (unchanged from CHAPTER.md; verified against registry.ts)

- **Introduces:** `huffman-coding`, `prefix-code`, `huffman-optimality-exchange`, `canonical-huffman-code`.
- **Uses:** `exchange-argument`, `matroid` (both from `dsa.exchange-arguments-matroids`'s own `introduces`, contrast only — step 2 explicitly says this topic's greedy rule is not a matroid instance), `big-o-theta-omega` (from the Chapter 1 cost-models topic's own `introduces`, for the O(n log n) heap-based construction cost named in post-notes), `binary-heap` (prerequisite topic, for the construction's own priority queue).
- **Declared:** none.

## Pre-notes terms (from CHAPTER.md, 4 bullets, all genuinely assumed)

- A binary tree.
- A leaf.
- Expected value.
- A bit string.

## Progress

Research done (section 3): sources fetched and quote-checked (`SOURCES.md`, 3 primary sources, 32/32 quotes verified — RFC 1951's plain-text rendering silently drops its own canonical-code algorithm section, worked around by fetching the HTML rendering instead; Huffman's 1952 original paper is not independently fetchable in this environment, cited bibliographically only, replaced for quotation by Har-Peled's UIUC CS 573 lecture notes, same authorial lineage as topic 72's own matroid source); expert list committed to `coverage.json` → `expert` (13 items). Running example (8-symbol frequency table, Huffman tree, canonical code, zstd weights) independently derived and verified by hand/script before writing this file. Content plan and storyboard (section 4) done, this file. Next: section 5 (fact-check / red team), then section 6 (coverage map), then section 7 (build every file).
