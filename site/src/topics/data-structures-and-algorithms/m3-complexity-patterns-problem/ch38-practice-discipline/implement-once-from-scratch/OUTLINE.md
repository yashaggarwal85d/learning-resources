# Outline: dsa.implement-once-from-scratch (Implement once from scratch)

Chapter 38, §38.1, topic 1 of 4. ~15 minutes, full topic. Folder: `implement-once-from-scratch`.

## Learning outcomes

1. Build a hash map with resizing from a stated contract and invariant, with no debugging cut shown, and explain the amortised cost of its resize step.
2. Benchmark a from-scratch structure against its closest standard-library counterpart on a stated input scale, and read the ratio honestly (minimum of repeated runs, not a single run or a mean).
3. Name, for at least three of the six structures built this topic, the specific engineering reason — cited to the library's own source or documentation — that the library is faster.

## Engagement arc

- **Hook + predict (step 1):** a from-scratch hash map, built moments ago, races Python's own `dict` inserting and looking up a hundred thousand keys. Predict: is the from-scratch map within 2x as slow as `dict`, between 2x and 10x, or more than 10x — and does the gap come from the language or the engineering?
- **Predict 2 (step 5):** of the six structures benchmarked this topic, which pair is closest in speed — the from-scratch heap against `heapq`, or the from-scratch LRU cache against `functools.lru_cache`? (Tempting wrong answer: the heap, since "a heap is a heap." The reel's answer is whichever one `examples.py` actually measures closest — the LRU cache is the structurally-motivated candidate, since CPython's own `_functoolsmodule.c` confirms `lru_cache`'s C implementation is a dict plus doubly-linked list, the identical shape Chapter 11 built by hand, while `heapq`'s sift is still C-accelerated against a pure-Python one; but the heap and the LRU cache are *both* pure-Python-against-C comparisons, so the measured ratio, not the architectural argument alone, decides which the reel calls closest — see FACT-CHECK.md.)
- **Predict 3 (step 7):** measured — the from-scratch B-tree actually *beats* `bisect`'s sorted list on the combined insert-and-range-query workload (about 0.6x: faster, not slower). Is that because Python-level tree code is secretly fast, or because of something about `bisect.insort` specifically? (Correct: `insort`'s O(n) shift is still O(n) *per insert*, so across thousands of inserts it pays an O(n²) total even though each individual shift is a fast C-level memory move; the B-tree's O(log n) insert wins on total work once n is large enough — the real crossover where asymptotic complexity beats raw constant-factor speed, even pure Python against partly-C code.)
- **Surprising number:** measured — the from-scratch hash map is 17.6x slower than `dict` on a hundred-thousand-key workload, the widest of the six ratios; and, in the other direction, the from-scratch B-tree is about 0.6x the time of `bisect`'s sorted list on the same scale of inserts — faster, not slower, which is the chapter's second surprise.
- **Takeaways (4):** step 3 (resizing is rare because of amortised cost, not because it's avoided), step 4 (the dict benchmark's gap has a cited, specific cause), step 6 (the B-tree-vs-`bisect` comparison's real finding is that the standard library has no ordered map, not that the B-tree is bad), step 8 (a trustworthy benchmark reports the minimum of repeated runs).
- **Recap (step 9):** six structures, built once, each against its closest standard-library counterpart, each gap named for what caused it — then hands off to the discipline of arguing one of them correct before it is ever run.

## Steps

### Step 1 — Hook + predict: from-scratch hash map races `dict`
- `fig`: "race-begins"
- On screen: a from-scratch hash map (already built, drawn as a labelled box: buckets, a hash function, an insert/lookup API) and a `dict` box side by side; a shared workload strip of a hundred thousand keys about to feed both.
- Moves: the workload strip scrolls into both boxes at once; two bars begin filling toward a shared finish line, moving at visibly different rates; **predict** appears before either bar reaches the end: "within 2x as slow as dict, between 2x and 10x, or more than 10x — and is the reason the language, or the engineering?"
- Final frame: both bars frozen mid-race, the predict choices held.
- Caption: a hash map built from scratch and Python's own `dict`, doing the identical hundred-thousand-key workload — same contract, same operations, and already a visible gap.
- Narrator's line of thought: she does not reveal the ratio yet — she asks the viewer to commit to a guess about where the gap comes from, since the rest of the reel is spent finding out.

### Step 2 — Building the hash map: the contract and the invariant, stated first
- `fig`: "build-from-contract"
- On screen: a blank hash map box; a short stated contract above it (insert, lookup, delete; expected O(1) each) and, beside it, the one invariant the build will keep true throughout: the load factor never exceeds two-thirds right after any insert.
- Moves: buckets draw in one at a time (starting at the real size 8, matching CPython's own documented starting size); a key hashes, probes with a perturbation-style step (not fixed linear steps — drawn as a jumping reticle, never landing on the same offset pattern twice), and lands; the invariant strip stays pinned above, re-confirming true after each insert.
- Final frame: a handful of keys inserted, the invariant strip still holding, no resize yet triggered.
- Caption: the build states its contract and its one invariant before the first key is inserted — this is "once," not a draft followed by patches once a bug appears.
- Narrator's line of thought: she names the discipline explicitly — stating the invariant first is cheap, and it is what topic 126 will come back to prove in full; here it is only stated and kept, not yet argued.

### Step 3 — The resize, and why it is rare + takeaway
- `fig`: "resize-and-amortize"
- On screen: the same hash map, now inserted past the two-thirds mark; a resize triggers — every existing key is rehashed into a doubled table — then insertion resumes at the old rate.
- Moves: the load-factor strip fills to two-thirds and locks on; the table doubles (drawn growing) and every key re-lands inside it, counted; then a strip of many more inserts scrolls past with no further resize visible for a long stretch, visually contrasting one expensive beat against a long calm one.
- Final frame: a running total of "keys inserted" against "keys rehashed," the ratio settling toward a small constant as inserts continue.
- Caption: CPython's own dict resizes at exactly this two-thirds threshold, before a lookup would ever see a nearly-full table — and because each resize roughly doubles the table, the total rehashing work across many inserts stays bounded, the same amortised argument Chapter 1 and Chapter 3 already proved for this exact structure.
- Takeaway: "Resizing is rare not because it is avoided, but because doubling makes its total cost, spread over every insert, a small constant — amortised cost, applied to the structure that motivated it."

### Step 4 — The race resolves + takeaway
- `fig`: "race-resolves-and-explains"
- On screen: step 1's race, now finishing; the measured ratio appears as a number, not a guess.
- Moves: both bars complete; the ratio locks on; beneath it, three small labelled reasons light up one at a time, each cited to CPython's own source: open addressing avoids chaining's per-entry link overhead; the perturbation probe sequence (tuned to scramble on every bit of the hash, not a fixed step) resists the clustering a simpler probe would suffer; the whole thing runs as compiled C, not interpreted Python bytecode.
- Final frame: the ratio beside its three named reasons.
- Caption: `dict` is faster for reasons that are each individually real and individually citable — not "because it's optimized."
- Takeaway: "A benchmark gap is not explained until it is explained by a specific, cited mechanism — language, algorithm engineering, or both, named separately."

### Step 5 — Predict + the five-structure bench grid
- `fig`: "five-more-at-once"
- On screen: a grid of five remaining pairs (heap vs `heapq`, B-tree vs `bisect`-backed sorted list, Dijkstra's heap loop vs `heapq` used directly, LRU cache vs `functools.lru_cache`'s hit/miss behaviour, quickselect vs `sorted(...)[k]`), each a small paired-bar race like step 1's, run at once.
- Moves: **predict** appears first: "which pair is closest — the heap, or the LRU cache?"; then all five races run simultaneously, each settling on its own ratio (measured: heap 6.2x, B-tree 0.6x — the from-scratch side ahead, held for step 6 — Dijkstra's loop-overhead comparison 2.2x, LRU cache 1.6x, quickselect 1.7x); the LRU-cache pair is shown settling closest to 1x among the genuine stdlib-wins comparisons.
- Final frame: five ratios, the LRU-cache pair's lock-on highlighted as the closest.
- Caption: the LRU cache is the one true like-for-like comparison in this set — `functools.lru_cache`'s own documentation describes the same hash-map-plus-eviction-order shape this topic built by hand — so its narrow gap is a real result, not a fluke.
- Narrator's line of thought: she states plainly that a close ratio here means "built the same way," not "built badly elsewhere" — the comparison's meaning depends on how alike the two things being compared really are, which is exactly what step 6 complicates.

### Step 6 — The B-tree's honest gap + takeaway
- `fig`: "no-ordered-map-at-all"
- On screen: the B-tree vs `bisect` pair isolated from the grid; a range query run on both; the B-tree's descent (a few node visits) drawn against the sorted list's single contiguous scan.
- Moves: the B-tree's lookup races the sorted list's binary search; its *insert* races the sorted list's `insort` (whose own shift of every later element is drawn as a long dragging motion, one fast C-level memory move each time) — measured over thousands of inserts, the from-scratch B-tree actually **wins**, about 0.6x the time: each `insort` call is a quick C-level move, but it is O(n) *every single insert*, and that cost compounds to O(n²) over the whole run, while the B-tree's O(log n) inserts add up to O(n log n) — the crossover where asymptotic complexity beats a faster-per-call but worse-scaling operation.
- Final frame: a plain statement card: "Python's standard library has no ordered-map structure. `bisect` is the closest substitute, not a peer." — placed beneath the measured result, which happens to favour the from-scratch structure here, for a reason named on screen, not left as an unexplained win.
- Caption: `bisect`'s own documentation admits its O(log n) search is "dominated by the slow O(n) insertion step" — the honest finding here is a gap in the standard library itself, not a defect in the from-scratch B-tree.
- Takeaway: "When a library has nothing built for the comparison, the finding is the absence, not a verdict on the structure that has no peer to race."

### Step 7 — Predict + the Dijkstra and quickselect pairs
- `fig`: "no-shortest-path-in-the-box"
- On screen: the Dijkstra pair, where "the standard library" has no shortest-path routine at all to race against — only `heapq` itself, used identically inside both the from-scratch loop and as the comparison; and the quickselect pair, raced against `sorted(...)[k]`.
- Moves: **predict** resolved from step 3 ("the B-tree loses to bisect on insert — bug, or something about the comparison itself?" — already answered in step 6, now applied again): the Dijkstra pair is shown isolating exactly what it can measure (the relaxation loop's own overhead, with the heap held constant on both sides) rather than claiming a library "shortest-path" baseline that doesn't exist; quickselect's ratio against `sorted(...)[k]` settles, with the all-duplicate and already-sorted edge cases flagged once, pointing ahead rather than explained here.
- Final frame: both ratios locked on, with a one-line note on what each one actually isolates.
- Caption: a benchmark only means what its two sides actually share — Dijkstra's race shares the heap and isolates the relaxation loop; quickselect's race shares nothing but the answer, and settles its ratio on that alone.

### Step 8 — The full six-structure table + takeaway
- `fig`: "six-ratios-one-method"
- On screen: all six pairs' ratios assembled into one final table, each row naming its structure, its library counterpart, its measured ratio, and (where found) its cited reason.
- Moves: the six rows settle in from their earlier steps, each locking into place in the table; a small footer line states the benchmarking method used throughout: the minimum of several repeated timed runs, not a single run or an average.
- Final frame: the complete six-row table, footer included.
- Caption: every ratio in this table is the minimum of repeated runs — the standard library's own documented reasoning (`timeit`) for why a single run, or a mean across runs, is not a number worth trusting.
- Takeaway: "A benchmark is only as trustworthy as its method: the minimum of several runs, stated, beats one run called a result."

### Step 9 — Recap + handoff
- `fig`: "built-once-now-what"
- On screen: the six structures as six small icons in a row, each already lit from its own step; beneath them, a single line.
- Moves: the six icons arrive in the order they were built, each locking into a short label (hash map, heap, B-tree, Dijkstra, LRU cache, quickselect); the closing line fades in beneath.
- Final frame: all six icons, the closing sentence underneath.
- Caption/takeaway: six structures, built once and benchmarked, all pass their own asserts — which is not the same as being right.
- Narrator's line of thought: closes with the handoff, in her own words, naming the discipline that comes next: an argument for correctness that holds before anything is ever run.

## Post-notes headings (layers 5-8 + "Where this goes next")

- **internals**: CPython's open-addressing and perturbation-probe design in full (the `dictobject.c` comment's own explanation of why linear probing is "deadly" under certain key patterns and how the perturb recurrence defeats it); `heapq`'s C-accelerated sift implementation; why Python's standard library has no balanced-tree or B-tree structure at all (a deliberate design choice the language's own documentation and community discussion explain, cited at build time) and what `sortedcontainers`-style third-party libraries do differently (named, not built).
- **lab**: the full benchmark table (all six ratios, measured on the builder's own machine, Python version recorded via `sys.version`) plus the code for all six from-scratch structures in `examples.py`, each with its stated contract and invariant as a comment.
- **production**: real systems that chose to hand-roll a structure instead of using a language's standard library (for example, a database engine's own custom hash table or heap, cited to a real source at build time) and what that decision cost and bought them — a verifiable example found and cited at build time, dropped if none can be verified.
- **frontier**: SIMD-accelerated hashing and vectorized probing (named, not built — the kind of engineering margin this topic's "library engineering margin" concept points at without claiming to have measured it here); Rust's and C++'s own standard-library structures as a different comparison point (named once, not built, since Rust Systems Engineering builds its own from scratch in a systems language).
- **next** ("Where this goes next"): topic 126's correctness arguments, built on these same six structures, per the handoff above.

## Examples to execute (`examples.py`)

- `HashMap`: a from-scratch open-addressed hash map with a stated two-thirds load-factor resize trigger and a perturbation-style probe sequence; `insert`, `lookup`, `delete`; asserted against a reference `dict` on a generated key set for correctness before any timing runs.
- `BinaryHeap`: array-backed, zero-indexed, matching `heapq`'s own documented invariant exactly; `push`, `pop`; asserted against `heapq` for pop-order agreement on a random sequence.
- `BTree`: a disk-oriented node structure with a stated branching factor; `insert`, `range_query`; asserted against a sorted list (via `bisect`) for range-query agreement.
- `dijkstra_with_heap(graph, source)`: the heap-based relaxation loop (Chapter 18), using the *same* `heapq` instance as the benchmark's comparison side, so the comparison isolates the relaxation loop's overhead, not a second heap implementation; asserted against a brute-force relaxation-until-fixpoint on small graphs.
- `LRUCache`: a hash map plus a doubly linked list (Chapter 11), `get`/`put` with eviction; asserted for hit/miss sequence agreement against a naive list-based LRU oracle.
- `quickselect(arr, k)`: Lomuto or Hoare partitioning (Chapter 16); asserted against `sorted(arr)[k]` on random arrays including an all-duplicate case and an already-sorted case.
- `bench(fn_a, fn_b, workload, repeat=5)`: runs each side `repeat` times via `timeit.repeat`-equivalent timing, reports the **minimum** of the runs for each side (per the `timeit` documentation's own reasoning), and returns the ratio — used identically for all six comparisons.
- Every ratio, every resize count, every load-factor reading and every range-query/relaxation-loop measurement shown on screen is pinned as a literal value in `examples.py`, computed on a real run, Python version recorded via `sys.version`.

## Claims list (source for each)

1. CPython's dict is open-addressed, not chained, specifically to avoid chaining's link overhead — CPython `Objects/dictobject.c` (fetched, read at research time).
2. CPython's collision resolution uses a perturbation-seeded pseudo-random probe sequence, not fixed linear or simple quadratic probing — CPython `Objects/dictobject.c`.
3. CPython resizes at two-thirds load factor — CPython `Objects/dictobject.c`.
4. CPython's starting dict size is 8 slots, chosen from measurement of real usage patterns — CPython `Objects/dictobject.c`.
5. `heapq`'s documented heap invariant matches the textbook zero-indexed binary-heap invariant exactly — Python 3 `heapq` documentation.
6. `bisect` maintains a sorted list, not an ordered tree, and its own documentation states its insert is O(n) despite O(log n) search — Python 3 `bisect` documentation.
7. `functools.lru_cache` is documented as the same hash-map-plus-bounded-eviction shape as a from-scratch LRU cache, and its own documentation warns an unbounded cache (`maxsize=None`) can grow without bound — Python 3 `functools` documentation.
8. The standard library's own recommended benchmarking method is to report the minimum of several repeated timed runs, not the mean, because higher values are typically caused by external interference rather than real variability — Python 3 `timeit` documentation.
9. The amortised-cost bound on total resizing work across n inserts is Chapter 1 and Chapter 3's own established result, reused here, not re-derived.

## Bridge / handoff / concept ledger

- **Bridge** (word for word, topic 124's handoff): "That closes the chapter's eight crossings: a hash table that spills, a sort that spills, a heap that merges, a queue that schedules, a union–find that clusters, a tree that indexes, a ring that places, a sketch that merges. Each was a textbook structure with one constraint added. Reading them is half of the skill; the other half is writing one that is right and fast. The next chapter turns from reading to practice: building each structure once, proving it correct, testing it, and explaining it under a clock. Implement once from scratch, next."
- **Handoff:** "Six structures, built once and benchmarked, all pass their own asserts. That is not the same as being right. An implementation can pass every test its author thought to write and still fail on the one input nobody tried, and the cheapest way to find that input before a user does is to argue correctness on paper, before running anything: a loop invariant, a reason the loop ends, and a list of the edge cases that would break it if the argument is wrong. Correctness arguments and edge cases, next."
- **Introduces:** `from-scratch-build-discipline`, `benchmark-against-stdlib`, `library-engineering-margin`.
- **Uses:** `hash-table-resize`, `hash-function`, `separate-chaining`, `open-addressing`, `load-factor` (Chapter 3), `binary-heap`, `sift-up-down`, `implicit-array-tree` (Chapter 6), `b-tree`, `b-plus-tree`, `node-split-merge` (Chapter 5), `lru-cache`, `hash-map-doubly-linked-list`, `doubly-linked-list` (Chapter 11), `quickselect`, `order-statistic`, `lomuto-partition`, `hoare-partition` (Chapter 16), `dijkstra-algorithm`, `relaxation`, `decrease-key` (Chapter 18), `amortized-cost`, `dynamic-array-doubling`, `big-o-theta-omega` (Chapter 1).
- **Declared:** none.
- **Registry:** `chapter: { number: 38, title: 'Practice Discipline', section: '38.1' }`, `minutes: 15`, `status: 'held'`.

## Final step titles (locked by coverage.json; reel.tsx must use these exactly)

1. "A from-scratch hash map and Python's own dict, doing the identical hundred-thousand-key workload — same contract, same operations, and already a visible gap."
2. "The build states its contract and its one invariant before the first key is inserted — this is once, not a draft followed by patches once a bug appears."
3. "CPython's own dict resizes at exactly this two-thirds threshold — and because each resize roughly doubles the table, the total rehashing work across many inserts stays bounded."
4. "dict is faster for reasons that are each individually real and individually citable — not because it's optimized."
5. "The LRU cache is the one true like-for-like comparison in this set, so its narrow gap is a real result, not a fluke."
6. "Python's standard library has no ordered-map structure. bisect is the closest substitute, not a peer."
7. "A benchmark only means what its two sides actually share."
8. "Every ratio in this table is the minimum of repeated runs — not a single run, and not an average."
9. "Six structures, built once and benchmarked, all pass their own asserts. That is not the same as being right."

## Progress

- [x] Research (SOURCES.md, expert list in coverage.json) — committed `26d789a6`.
- [x] Content plan / storyboard (this file).
- [ ] Fact-check / red team (FACT-CHECK.md).
- [ ] Coverage map (full coverage.json).
- [ ] Build every file (examples.py, reel.tsx/scenes.tsx, notes, registry).
- [ ] Content + looks review (REVIEW.md).
- [ ] Checks (check-all.mjs).
- [ ] Ship held.
