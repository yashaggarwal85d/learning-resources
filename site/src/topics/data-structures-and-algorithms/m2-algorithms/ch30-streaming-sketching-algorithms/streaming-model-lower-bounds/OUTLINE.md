# Outline: The streaming model and its lower bounds (`dsa.streaming-model-lower-bounds`)

## Outcomes
1. Classify a streaming problem as cash-register or turnstile, and explain why the distinction changes what is computable.
2. Reproduce the communication-complexity reduction that turns a streaming algorithm into a one-way protocol for the Disjointness function.
3. State, and derive by the same technique, why exact distinct counting and exact heavy-hitter detection need Ω(n) memory bits.

## Engagement arc
- Hook: step 1, predict.
- Predicts: step 1 (within first four — yes), step 4, step 8. Three predicts, full topic.
- Surprising number: the 20-bit worked reduction (step 7) makes an asymptotic Ω(n) claim into one concrete, checkable number.
- Takeaways: steps 2, 5, 6, 8, 10 (five).
- Recap: step 10.

## Steps

### 1. The exact-count promise that can't be kept (hook, predict)
- **fig:** `ExactCountHook`
- **Visual:** a log strip scrolling past a small box (the chapter's recurring "stream through a sketch" visual, here literally empty — no sketch has been introduced yet). A counter ticking up beside it, labelled "exact distinct visitors". A second, much smaller box drawn beside it labelled "memory budget: a few hundred bits" for a stream of a million events.
- **Beat:** the log strip scrolls (`Draw`); the exact counter ticks (`Plot`, one point per new distinct ID); then a `Reticle` lands on the gap between the counter's needs and the small box.
- **Predict:** "Can any algorithm report the exact number of distinct visitors today, using memory far smaller than the number of visitors — for *any* input, not just lucky ones?" Options: yes, with a clever hash; yes, but only probabilistically; no, provably, for any algorithm. **Answer:** no, provably — proven in step 8, generalizing the Ω(n) argument this reel builds from step 4.
- **Narrator's line of thought:** she doesn't reveal the answer; she states the stakes (billions of events, kilobytes of memory) and promises a proof, not a trick, by the end of the reel.
- **Caption point:** "An exact answer and a small memory budget: can both hold at once?"

### 2. Two shapes a stream takes
- **fig:** `CashRegisterVsTurnstile`
- **Visual:** two side-by-side scrolling strips of items, one all `+` icons (cash-register — page views), one with `+`/`−` icons (turnstile — a shopping cart's contents). `cinnamon` on the turnstile strip (the "harder" alternative, per the chapter's grammar).
- **Beat:** each strip draws its icons one at a time (`Draw`); a running counter under each strip shows the signal A[j] rising only (left) or rising and falling (right).
- **Takeaway:** "A turnstile stream can both add and remove; a cash-register stream can only add — and that difference decides which structures even apply." (18 words)
- **Narrator's line of thought:** names the real examples (distinct visitors — cash register; items currently in a cart — turnstile) before naming the terms, so the terms land on something concrete.
- **Sources:** Muthukrishnan survey §4.1 (Cash Register Model / Turnstile Model quotes).

### 3. Space is the resource, measured in bits
- **fig:** `SpaceAsResource`
- **Visual:** the memory box from step 1, now with a bit-ruler along its edge (0 to a few hundred bits), and a second, much taller ghost box (`taupe`) showing what "store every ID" would cost.
- **Beat:** the ghost box fades in, dwarfing the real box (`Draw`); a label counts the real box's bits.
- **Narrator's line of thought:** this chapter will measure every structure in bits from here on — not "a counter" or "a table", but how many bits that counter or table actually costs, because the whole point is staying far below the ghost box.

### 4. A question two people can't answer cheaply (predict)
- **fig:** `DisjointnessSetup`
- **Visual:** two labelled boxes, Alice and Bob, each holding a hashed set of items (drawn as lit cells in a small grid — their respective x and y bit-vectors). A dotted line between them for "messages".
- **Beat:** Alice's grid lights up first (`Draw`), then Bob's; a question mark appears over the line: "do these sets share anything?"
- **Predict:** "To answer 'do Alice's and Bob's sets intersect', for sets drawn from n possible items, how many bits must they exchange in the worst case, if they must be right most of the time?" Options: O(log n); O(√n); Θ(n). **Answer:** Θ(n) — Kalyanasundaram–Schnitger's theorem, named and cited, not proved from scratch (the topic states it as an imported result).
- **Caption point:** "Two parties, no shortcuts: telling 'disjoint' from 'not disjoint' costs close to naming every item."
- **Sources:** Alon–Matias–Szegedy §3 (the DISn definition and the cited Kalyanasundaram–Schnitger theorem).

### 5. Turning an algorithm into a conversation
- **fig:** `AlgorithmToProtocol`
- **Visual:** the memory box from step 3, now relabelled as a "baton" passed from Alice's grid to Bob's (`Draw`, the baton sliding across the dotted line from step 4).
- **Beat:** Alice's items feed into the box one at a time (as if it were a stream), the box's final bits become the baton, Bob's items then feed into the *same* box starting from the baton's state.
- **Takeaway:** "Any streaming algorithm using s bits gives Alice and Bob an s-bit way to answer disjointness — so s can't be smaller than disjointness itself needs." (23 words — check against 20-word limit at build time, trim if over)
- **Narrator's line of thought:** this is the whole trick of the chapter's first lower bound, named plainly before the formal statement: a memory-bounded algorithm is secretly a short conversation.
- **Sources:** Alon–Matias–Szegedy §3.1 proof ("Given an algorithm as above...").

### 6. The lower bound this buys: Ω(n) for max frequency
- **fig:** `PropositionWorked`
- **Visual:** the baton-passing picture from step 5, now with the final output (the streaming algorithm's reported answer) feeding a yes/no decision ("disjoint" / "not disjoint"), checked against the true answer.
- **Beat:** the reported number lands (`Plot`, a single point); a `Reticle` on the threshold (4/3) that separates the two decisions; a `cherry` flash if that threshold line were moved past where the Θ(n) bound makes it impossible to place reliably with fewer than Ω(n) bits.
- **Takeaway:** "Approximating the single largest item's frequency within a constant factor needs Ω(n) memory bits — the same Ω(n) disjointness forces on any protocol." (22 words — trim at build)
- **Narrator's line of thought:** names exactly what this buys (approximating the *maximum* frequency, not the full heavy-hitters list) and defers the honest gap to the handoff.
- **Sources:** Alon–Matias–Szegedy, Proposition 3.1 and its proof.

### 7. Made concrete: twenty bits, a million subsets apart
- **fig:** `TwentyBitWorked`
- **Visual:** a small, fully drawn example at n = 20: all 2²⁰ possible subsets as a filling grid (`Plot`, counting up), landing on 1,048,576, next to a 20-bit memory box.
- **Beat:** the subset count climbs; the 20-bit box is shown as exactly log₂(1,048,576) = 20 bits — the pigeonhole floor made visible, not asserted.
- **Narrator's line of thought:** "the asymptotic Ω(n) becomes one number you can check": 2²⁰ really is 1,048,576, and 20 bits really is its log.
- **Examples.py asserts:** 2**20 == 1048576; log2(1048576) == 20.

### 8. The same trick, aimed at an exact count (predict, surprising number)
- **fig:** `ExactF0Reduction`
- **Visual:** the Alice/Bob picture from step 4 again, but now the question under the dotted line is "how many distinct items total?" instead of "do they intersect?" — drawn as the same two grids, with the *exact* union size computed two ways (disjoint: |x|+|y|; overlapping by one: |x|+|y|−1).
- **Beat:** the two cases play side by side (`cinnamon` for the overlapping case), the exact counts differing by exactly 1, and a `Reticle` landing on that single-count gap as the entire thing Alice and Bob would need to resolve.
- **Predict:** "If Alice and Bob could exchange only a handful of bits, could they ever tell these two cases apart just from an *exact* distinct-count answer?" Options: yes, since the counts differ; no, because telling them apart this way still needs Ω(n) bits, by the same reduction. **Answer:** no — this is the step 1 hook resolved, by directly reusing step 5's reduction with "exact distinct count" standing in for "approximate max frequency".
- **Takeaway:** "Exact distinct counting needs Ω(n) memory too, by the identical argument — a provably exact answer and a small budget cannot both hold." (21 words — trim at build)
- **Narrator's line of thought:** flags explicitly, in her own words, that this step is *her* derivation using the same tool the paper just demonstrated, not a line lifted from the paper — modelling the honest "I derived this, here's how" the fact-check stage requires.
- **Examples.py asserts:** the worked small-n case (e.g. n=6 universe) where disjoint vs. one-overlap give exact distinct counts differing by exactly 1, and that distinguishing them is exactly an instance of a disjointness-style decision.

### 9. Why one pass is already the hard case
- **fig:** `OneWaySuffices`
- **Visual:** the baton picture from step 5, with an arrow showing the baton could in principle travel back and forth (multiple passes) — then faded to `taupe`, since the bound holds even with only the one forward pass the reduction actually used.
- **Takeaway:** "The reduction only ever sends the baton one way, so the bound holds even for algorithms that reread the stream a few times." (21 words — trim at build)
- **Narrator's line of thought:** heads off the natural escape hatch ("what if I get two passes?") before it's asked.
- **Sources:** Alon–Matias–Szegedy §3.1 remark.

### 10. What every sketch in this chapter does instead (recap)
- **fig:** `ChapterPreview`
- **Visual:** the memory box, ghost box and Ω(n) wall from steps 1/3/6 redrawn together, with a small, clearly-labelled "ε" gap opened up between the wall and a new, tiny box — the shape every later topic in the chapter will fill.
- **Takeaway:** "Exactness is provably too expensive here — so every structure from here on trades it, on purpose, for a stated, bounded error." (20 words)
- **Narrator's line of thought:** closes on the handoff line verbatim, read as the chapter's thesis statement.
- **Caption point:** recap of cash-register/turnstile, the reduction technique, and the two Ω(n) results (approximate max frequency, exact distinct count).

## Post-notes headings
- **Outcomes:** restate the three outcomes above.
- **Internals:** the formal Yao communication-complexity framework (ε-error Cε(f), distributional Dε(f|µ)), named once with the citation chain (Yao → Babai-Frankl-Simon → Kalyanasundaram-Schnitger/Razborov) from the AMS paper's own §3 introduction, not re-derived.
- **Lab:** nothing executable beyond `examples.py`'s combinatorial checks (this topic has no running system to fail-inject; its "lab" is the worked reductions themselves, stated honestly as such).
- **Production:** why real systems (search engines, databases) all ship *approximate* distinct-count and heavy-hitter structures rather than exact ones — this lower bound is the reason, named with one real example found at research time (e.g. a database's `COUNT(DISTINCT ...)` approximate mode).
- **Frontier:** communication complexity continues to produce new streaming lower bounds (e.g. for graph streaming, sparsification); named once, not built.
- **Where this goes next:** the six topics' worth of sketches this chapter is about to build, each a different trade of the Ω(n) wall for a stated ε.

## Examples to execute
- `examples.py`: compute 2**20 and log2(1048576), assert equal to 20; build the small disjoint-vs-overlap distinct-count example (n=6 universe, two specific subsets) and assert the exact counts differ by exactly 1; a short docstring-level note (not a running system) stating the reduction's structure in code comments for the fact-check to re-derive against.

## Bridge
Word for word, topic 97's handoff (`dsa.random-shuffling`, already in the registry): "A shuffle that fits in memory is one swap per item; one that does not has to settle for a buffer, because the algorithm gets to look at each item once and can keep only so much. That is no accident of shuffling. It is the situation a whole family of problems lives in: one pass, memory far below the input, and an answer that must still be provably close. What can be computed in that model at all, and what cannot, is the subject of the next chapter. The streaming model and its lower bounds, next."

## Handoff
"Exact is provably too expensive here — that is what the lower bound just showed, not a lament. So every structure from here on makes the same trade on purpose: it gives up exactness for a stated, bounded error, in exchange for staying far below that Ω(n) wall. The simplest version of that trade needs no hashing and no randomness at all: a small, fixed table of counters, updated by one rule, that is provably never off by more than a stated amount. Heavy hitters: Misra–Gries and SpaceSaving, next."

## Concept ledger
- **Introduces:** `streaming-model`, `cash-register-model`, `turnstile-model`, `space-as-resource`, `streaming-lower-bound`, `communication-complexity-reduction`, `pairwise-independent-hashing` (named here as the chapter's shared hash-independence assumption, used starting topic 100).
- **Uses:** `big-o-theta-omega`, `with-high-probability`, `information-theoretic-bound`, `bloom-filter`, `bloom-false-positive-rate`.
- **Declared:** none.

## Claims list
1. Cash-register model = increments only. Source: Muthukrishnan survey §4.1.
2. Turnstile model = increments and decrements; strict turnstile = never negative. Source: Muthukrishnan survey §4.1.
3. Turnstile ⊇ Cash Register ⊇ Time Series in generality. Source: Muthukrishnan survey §4.1.
4. Two-party probabilistic communication complexity and the Disjointness function DISn are defined as in Yao's framework. Source: Alon–Matias–Szegedy §3.
5. Kalyanasundaram–Schnitger: Cε(DISn) = Ω(n). Source: Alon–Matias–Szegedy §3 (citing [13]).
6. A streaming algorithm using s bits gives a one-way s-bit communication protocol for DISn. Source: Alon–Matias–Szegedy §3.1 proof.
7. Approximating F∞ (max frequency) within a constant factor needs Ω(n) memory bits. Source: Alon–Matias–Szegedy, Proposition 3.1.
8. The bound only needs one-way communication, so it holds for constant-pass algorithms too. Source: Alon–Matias–Szegedy §3.1 remark.
9. Exact distinct counting needs Ω(n) memory bits, by the same reduction technique applied to exact F0 instead of approximate F∞. Source: builder's own derivation by direct analogy to claim 6/7 (flagged as self-derived, re-checked in FACT-CHECK.md).
10. 2²⁰ = 1,048,576 and log₂(1,048,576) = 20. Source: `examples.py`, computed and asserted.

## Changes from the chapter plan
None yet.
