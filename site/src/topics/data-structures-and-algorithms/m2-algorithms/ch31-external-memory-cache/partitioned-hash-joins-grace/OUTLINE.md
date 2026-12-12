# Outline: dsa.partitioned-hash-joins-grace (Partitioned hash joins: Grace and hybrid)

Chapter 31, §31.1, topic 104 of 104 (chapter's only topic). ~15 minutes, full topic. Folder: `partitioned-hash-joins-grace`.

## Learning outcomes

1. Derive Grace hash join's worst-case I/O bound from the same block-transfer counting argument Chapter 1 used for external sorting, and compute it for a stated N, B, M.
2. Explain hybrid hash join's saving over plain Grace in both I/O operations and wall-clock terms, for a stated memory budget.
3. Recognize when recursive re-partitioning handles skew and when it provably cannot (a single key's rows alone exceeding memory), and name the real fallback (subset-replicate).

## Engagement arc

- **Hook (step 1):** a build relation far larger than memory, joined the plain way (one big in-memory hash table attempted, or nested loop), thrashes — every probe may cost a disk read. Predict: is there any way to make a join whose build side doesn't fit in memory cost only a bounded number of passes over the data, however large it grows? (Early predict, step 1.)
- **Predict 2 (step 4):** does doubling the memory budget M roughly halve the number of partitioning passes Grace needs, or change it some other way? (Connects to Chapter 1's own external-sort bound — same log_{M/B} shape.)
- **Predict 3 (step 7):** can recursive re-partitioning always eventually fix a skewed partition, given enough recursion? (Tempting wrong answer: yes, just keep splitting. Correct: no — a single dominant join-key value's rows all hash to the same place no matter how many times you split.)
- **Surprising number:** a concrete (N, B, M) worked example showing Grace's actual pass count is small (e.g. 2-3 passes) even at a stream far too large to fit in memory — the same "a derived bound is small in practice" lesson as topic 102's GK sketch.
- **Takeaways (≥3):** step 3 (Grace's I/O bound is the same shape as external sort's), step 5 (hybrid's saving is a real, measured one-pass reduction), step 6 (recursive re-partitioning is the first-line, free-when-unneeded fix), step 8 (subset-replicate is the real answer when re-partitioning provably can't help).
- **Recap (step 9):** this topic keeps exactness and spends disk I/O instead of Chapter 30's "trade exactness for space" — the chapter's own stated throughline — then hands off to Chapter 32's work–span model.

## Steps

### Step 1 — Hook + predict: a build side too big for memory
- `fig`: "thrash"
- On screen: a build relation drawn as a strip of rows scrolling into a "memory" box that is visibly smaller than the strip; the box fills and starts evicting/re-fetching (a repeated disk icon flashing) as more rows arrive.
- Moves: the strip scrolls continuously; once the memory box fills, each new row triggers a visible disk-round-trip icon; **predict** appears: "Is there a way to bound this join to a fixed number of passes over the data, however large the build side grows?"
- Final frame: the thrashing box, held, with the predict choices.
- Caption: a hash join whose build side doesn't fit in memory, done the plain way, pays a disk read for probes that miss the resident part of the table — the cost grows with the data, not with a stated bound.
- Narrator's line of thought: she doesn't answer yet — she names the shape of the question (a bounded number of passes, like external sorting already promised) before showing the mechanism.

### Step 2 — GRACE phase 1: partition both relations by hash
- `fig`: "partition pass"
- On screen: both relations (R the build side, S the probe side) drawn as two strips; a hash function splits each into k boxes (partitions) on disk, each roughly equal size for R.
- Moves: rows of R scroll through a hash gate, landing in one of k partition boxes, each filling and flushing to disk; then rows of S do the same with the same hash function.
- Final frame: k matched pairs of partition boxes (R_i, S_i) sitting on disk.
- Caption: one hash function splits both relations into corresponding partitions — any two rows that could ever match end up in the same numbered partition, so the join can now be done one partition at a time.

### Step 3 — GRACE phase 2: join each partition pair + takeaway
- `fig`: "per-partition join"
- On screen: one partition pair (R_i, S_i) read back from disk into memory; a hash table built from R_i; S_i streamed against it, matches emitted.
- Moves: R_i's rows load and build a small in-memory hash table; S_i's rows stream through, each probing and either matching (lights up) or not.
- Final frame: the completed match set for this partition, with a counter showing all k partitions done.
- Caption: every partition is read back and joined independently — both relations are written to disk once and read back once, a full extra pass over the data, regardless of how much memory is available.
- Takeaway: "GRACE writes both relations to disk once and reads them back once — one full extra pass, no matter the memory available."

### Step 4 — Predict + the I/O bound
- `fig`: "passes vs M"
- On screen: a worked example at stated N, B, M — a bar or stepped diagram showing how many times a partition must itself be split (recursively) before every resulting hash table fits in memory.
- Moves: **predict** appears first — "does doubling M roughly halve the number of passes, or change it some other way?"; then the actual computed pass count at M and at 2M are shown side by side (measured from `examples.py`), revealing the log_{M/B} shape, not a halving.
- Final frame: both pass counts, with the formula O(log_{M/B}(N/B)) labeled beside them.
- Caption: the same block-transfer counting argument Chapter 1 used for external sorting applies here — the number of passes is logarithmic in the data-to-memory ratio, not linear, and doubling memory shrinks the log's base, not the count by half.

### Step 5 — Hybrid hash join + takeaway
- `fig`: "one partition stays resident"
- On screen: the same partitioning pass, but one partition (partition 0) is built directly into a resident in-memory hash table instead of being written to disk at all; the rest still cycle through disk as before.
- Moves: partition 0's rows flow straight into a hash table that stays lit the whole step; the other partitions' boxes dim and cycle out to a "disk" band and back, as in step 2-3.
- Final frame: a measured I/O comparison — GRACE's total block transfers vs. hybrid's, at the same N, B, M (the saved pass's size visibly subtracted).
- Caption: hybrid hash join does the partitioning and the first partition's hash-table build on the very same pass — whatever fraction of the build relation that resident partition covers never touches disk at all.
- Takeaway: "Hybrid hash join saves one full disk pass for whatever share of the build relation its resident partition covers."

### Step 6 — Partition overflow: recursive re-partitioning
- `fig`: "split again"
- On screen: one partition's hash table overflowing memory (box visibly over-filling); it gets scanned and split again into two smaller partitions, each now fitting.
- Moves: the overflowing box pulses red/`cherryText` briefly, then splits into two smaller boxes that settle inside the memory band.
- Final frame: the two smaller partitions, each fitting, with the original oversized one crossed out.
- Caption: if a partition's hash table doesn't fit after the first split, it is scanned and partitioned again, recursively, only that partition — not the whole relation. This costs nothing when it never triggers.
- Takeaway: "Recursive re-partitioning fixes an oversized partition for free when there's no skew, since it simply never triggers."

### Step 7 — Predict: can recursive re-partitioning always fix skew?
- `fig`: "same key, same bucket"
- On screen: a partition dominated by one repeated join-key value's rows; splitting it again by the same kind of hash shown landing every copy of that value in the same resulting sub-partition.
- Moves: **predict** appears first: "given enough recursive splitting, can this partition always eventually be made to fit?"; then the split is shown failing — the dominant key's rows all land together again, unchanged in size.
- Final frame: the still-oversized sub-partition, holding all of the dominant key's rows, crossed-out recursion arrow.
- Caption: a single join-key value repeated enough times cannot be shrunk by re-partitioning at all — every one of its rows hashes to the same place no matter how many times the partition is split.

### Step 8 — Subset-replicate + takeaway
- `fig`: "replicate the smaller side"
- On screen: the dominant key's rows from the build (larger) side split across several sub-partitions as before (unavoidable); the matching rows from the probe (smaller) side instead copied to every one of those sub-partitions.
- Moves: the build side's dominant-key rows fan out into several boxes (as they must); the probe side's matching rows are duplicated into each of those same boxes (a visible copy/fan-out move).
- Final frame: every sub-partition now holds a full copy of the probe side's matching rows plus its own share of the build side's — joinable without any single box growing further.
- Caption: when a partition can't be shrunk, replicate the smaller side's matching rows across however many pieces the larger side's copies were split into instead — the real technique production systems use for the case recursive partitioning provably cannot fix.
- Takeaway: "When a key can't be split smaller, replicate the smaller side's matching rows instead — subset-replicate, the real fallback."

### Step 9 — Recap + handoff
- `fig`: "exact, by spending disk"
- On screen: a compact recap strip — GRACE's two phases, hybrid's resident partition, recursive re-partitioning, subset-replicate — each a small icon in order.
- Moves: the four icons arrive in sequence, each locking into a short label; a closing line contrasting this chapter with Chapter 30's throughline.
- Final frame: all four icons, the closing sentence underneath.
- Caption/takeaway: every sketch in Chapter 30 traded exactness for space; this topic keeps exactness and spends disk I/O instead, when the data provably cannot fit in memory at all.
- Narrator's line of thought: closes with the handoff, in her own words, to Chapter 32's work–span model (the same partition independence that let this join avoid re-scanning everything is exactly what would let separate cores work on separate partitions at once).

## Post-notes headings (layers 5-8 + "Where this goes next")

- **internals**: GRACE's history as a machine name (Kitsuregawa et al. 1983's Japanese fifth-generation database machine), and that the textbook "Grace hash join" taught today is Shapiro's own hash-based re-description of that machine's partitioning strategy, not the original hardware-sorter design; the distinction between "partition overflow" (Shapiro's term) and the parallel/multi-machine skew problem DeWitt et al. address.
- **lab**: a worked (N, B, M) table showing Grace's actual measured pass count at a few memory sizes, and the measured I/O saved by hybrid hash join at the same sizes; a worked subset-replicate example on a small synthetic skewed join.
- **production**: a verifiable production source on hash-join memory budgeting and spilling (Data Engineering's own `de.memory-budgets-spilling-grace` topic is the systems-level companion; cited, not duplicated) — and/or a real database's documented skew-handling behavior, found and cited at build time if a verifiable primary source exists, dropped otherwise.
- **frontier**: radix-partitioned in-memory joins (Boncz, Manegold & Kersten, VLDB 1999), named as the natural next refinement (multi-pass radix clustering sized to TLB and cache) — not built, per the syllabus's own `*(skipped)*` marking.
- **next** ("Where this goes next"): Chapter 32's work-span model and work stealing, per the handoff above (word for word, already fixed by `dsa.work-span-model-work`'s own bridge field).

## Examples to execute (`examples.py`)

- `io_passes_grace(N, B, M)`: the number of block transfers and recursive-partitioning passes Grace needs for a stated relation size N (in blocks), block size B, memory M, following the block-transfer counting argument; compute at two different M values to show the log_{M/B} shape (step 4).
- `io_cost_grace(N_R, N_S, B)` vs `io_cost_hybrid(N_R, N_S, B, M)`: total block transfers for Grace vs. hybrid at the same sizes, showing hybrid's measured saving (step 5).
- A worked partition-overflow simulation: hash a skewed key distribution into k partitions, detect an overflowing partition, recursively re-partition it, measure that it now fits (step 6).
- A worked "recursive re-partitioning fails" simulation: a single dominant key repeated enough times that re-partitioning it (at any recursion depth) still produces an oversized sub-partition containing all of that key's rows (step 7) — demonstrated by direct computation, not asserted.
- `subset_replicate(...)`: a small synthetic join demonstrating the subset-replicate technique correctly producing all and only the correct result tuples for a dominant-key join, compared against a brute-force join on the same tiny data (step 8).
- Every number shown on screen (the worked N/B/M pass counts, the I/O comparison, the overflow/recursion depth, the subset-replicate result count) pinned as a literal assert.

## Claims list (source for each)

1. GRACE hash join's two-phase structure (partition, then join partition pairs) — Kitsuregawa et al. 1983, as described and cited by Shapiro 1986.
2. Hybrid hash join does partitioning and the first partition's hash-table build on the same pass — Shapiro 1986.
3. Partition overflow is fixed by recursively re-partitioning only the overflowing partition — Shapiro 1986, section 4.
4. The I/O-cost shape (O(log_{M/B}(N/B)) passes) is the same block-transfer counting argument as external sorting — Chapter 1's own established bound, applied here, not re-derived from a new source.
5. A single dominant join-key value cannot be made smaller by re-partitioning, however many times it is split — DeWitt, Naughton, Schneider & Seshadri 1992.
6. Subset-replicate is the named real technique for this case — DeWitt, Naughton, Schneider & Seshadri 1992.
7. A skew-handling mechanism should not penalize the non-skewed common case — DeWitt, Naughton, Schneider & Seshadri 1992's own stated design principle.

## Bridge / handoff / concept ledger

- **Bridge** (word for word, topic 103's handoff): "Banding turned a hopeless O(n²) comparison into a near-linear one by accepting a stated, tunable chance of a false candidate or a missed one — the same trade this whole chapter has made six times, each time over a different question: how many, how often, which rank, how similar. What every one of these sketches shares is that none of them is itself the final answer a system gives; each is a component another structure places into a bigger pipeline, built and shipped on real hardware, with real failure modes. That is exactly where Chapter 37 (`dsa.sketches-inside-approximate-aggregation`) already left off waiting: it names this chapter's sketches by id and plugs them into a partitioned aggregation system. The next structures turn from in-memory summaries to the external-memory algorithms that handle data too large for memory at all, starting with the join that could not fit in one pass. Partitioned hash joins: Grace and hybrid, next."
- **Handoff** (word for word, already fixed by `dsa.work-span-model-work`'s own bridge field): "A join can be cut into partitions that are independent of each other, so that each one is small enough to fit in memory. That independence is exactly what you would need to give the pieces to different cores, and it raises the question this chapter asks first: when pieces are independent, how much faster can p cores actually go, and what in the algorithm decides it? The work–span model, and the scheduler that meets it, next."
- **Introduces:** `partitioned-hash-join`, `hybrid-hash-join`, `grace-partitioning-recursion`, `join-io-bound`, `partition-skew-recursion-limit`.
- **Uses:** `io-model`, `hash-function`, `pairwise-independent-hashing`, `hash-join-build-probe`, `hash-join-batch-spill`, `streaming-model`.
- **Declared:** none.
- **Registry:** `chapter: { number: 31, title: 'External-Memory and Cache-Oblivious Algorithms', section: '31.1' }`, `minutes: 15`, `status: 'held'` (chapter 32 is already `held`, ahead of the live cursor; this chapter ships held like chapter 30's topics this session).

## Final step titles (locked by coverage.json; reel.tsx must use these exactly)

1. "A build relation too large for memory, joined the plain way, pays a disk read for every probe that misses — is there a way to bound this to a fixed number of passes, however large it grows?"
2. "One hash function splits both relations into corresponding partitions on disk — any two rows that could ever match end up in the same numbered partition."
3. "Every partition is read back and joined independently — both relations are written to disk once and read back once, a full extra pass, no matter the memory available."
4. "Doubling the memory budget — does it roughly halve the number of partitioning passes, or change the count some other way?"
5. "Hybrid hash join builds the first partition's hash table on the very same pass it partitions on — whatever share of the build relation that resident partition covers never touches disk at all."
6. "If a partition's hash table doesn't fit after the first split, it is scanned and partitioned again, recursively — only that partition, and it costs nothing when it never triggers."
7. "Given enough recursive splitting, can an oversized partition always eventually be made to fit in memory?"
8. "When a key can't be split smaller, replicate the smaller side's matching rows across however many pieces the larger side's copies were split into instead."
9. "Every sketch in the last chapter traded exactness for space. This topic keeps exactness and spends disk I/O instead, when the data provably cannot fit in memory at all."

## Progress

- [x] Research (SOURCES.md, expert list in coverage.json) — committed `98695308`.
- [x] Content plan / storyboard (this file).
- [ ] Fact-check / red team (FACT-CHECK.md).
- [ ] Coverage map (full coverage.json).
- [ ] Build every file (examples.py, reel.tsx/scenes.tsx, notes, registry).
- [ ] Content + looks review (REVIEW.md).
- [ ] Checks (check-all.mjs).
- [ ] Ship held.
