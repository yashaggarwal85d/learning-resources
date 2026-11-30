# Outline: dsa.edit-distance-lcs

## Changes from the chapter plan

None. Scope, concepts, bridge and handoff follow `CHAPTER.md`'s topic-76 entry exactly.

## Learning outcomes

1. Build and fill a Wagner–Fischer table over a prefix pair, and read the edit sequence off its traceback.
2. Explain why Hirschberg's split costs nothing in asymptotic time to cut space from O(nm) to O(n).
3. Decide when a banded table is sound (a known distance bound) and recognize that an unjustified band gives a wrong, too-large answer, not a crash or a warning.
4. State what Myers' bit-vector algorithm actually packs into a machine word, and why it's an engineering win, not an asymptotic one, in the general case.

## Running example

Two short strings differing by a handful of edits, used throughout: **SATURDAY** (8 characters) and **SUNDAY** (6 characters) — the classic pair (edit distance **3**: delete A, delete T, substitute R→N, matching Jurafsky & Martin's own textbook figure, independently reverified here by brute force). Small enough to draw the full 9×7 table (base row/column included) and its traceback.

For the banded step, a second, longer pair makes the band's savings real rather than nominal: two 20-character strings, **THEQUICKBROWNFOXJUMP** and **THEQUICKBRWNFOXJUMPS** (one deleted "O", one inserted "S" at the end — edit distance **2**). Full table: 441 cells. Band of width 2 around the diagonal: 99 cells — band still finds the true distance 2; band of width 0 (diagonal only, forcing substitute/match only) returns **10**, a wrong, too-large answer, demonstrating the failure mode directly.

## Reel steps

1. **Hook — `OpeningProblem`.** SATURDAY and SUNDAY laid out one above the other, naively lined up left-to-right: most letters don't match their vertical neighbor at all, because the strings slip out of alignment the moment one is shorter. Caption poses the problem: counting mismatched *positions* is meaningless once lengths differ — what's the right way to compare two sequences that can slip?
   - What moves: the two strings draw in, held at fixed left edges; a few connecting lines from position i in one string to position i in the other animate in and most of them highlight red (mismatched by position) even where a human eye would obviously align S-A-T-U-R-D-A-Y against S-U-N-D-A-Y by sliding letters, not just stacking them.
   - Narrator's line of thought: she doesn't read the caption; she poses the actual question underneath it — position-by-position comparison assumes the strings never slip relative to each other, and these two strings do slip (an insertion or deletion shifts everything after it). The chapter's single-array table tracked one sequence against a budget; this one needs to track two sequences against each other.

2. **Predict — `PredictEditCount`.** "How many single edits — insert, delete, substitute — turn SATURDAY into SUNDAY?" Options: two / **three (correct)** / four / five. Explain: three works — delete the A, delete the T, change the R to an N, leaving URDAY → UNDAY → SUNDAY's tail; any fewer provably can't realign all seven remaining mismatched letters, any more is not minimal once you find the three-edit script.
   - Visual: the two strings with candidate edit counts shown as dimmed ghost numbers, locking onto 3 once answered.
   - Narrator: frames the guess as "how much of SATURDAY can you keep," not "how many letters differ" — the whole point of the next step is that the table finds this number by trying every alignment, not by guessing.

3. **`StateAndTable`.** State: how far through each string (a pair of indices i, j, into SATURDAY and SUNDAY). Transition: at each state, the four options are match/substitute the next pair of letters (move diagonally), insert a letter of the second string (move right), or delete a letter of the first (move down) — three.candidate costs, take the minimum.
   - Takeaway: *"Edit distance's state is two indices, into two different strings — not two numbers from the same array."*
   - Narrator: ties this explicitly back to topic 74's "state is the thing your subproblem needs to know" and topic 75's single-array table — this is the same discipline, now with two independent positions instead of one.

4. **`TableFilled`.** The full 9×7 table fills to completion; final cell reads 3, matching the prediction; the traceback path is drawn backward from the final cell as a `caramel` line through the three diagonal/substitute cells.
   - Takeaway: *"Filled all the way, the bottom-right cell is the answer, and walking its arrows backward is the edit script itself."*
   - Narrator: calls out that the traceback isn't a separate algorithm — it's just remembering, at each cell, which of the three options actually won, then re-walking that chain once from the end.

5. **Predict — `PredictHirschbergCost`.** "Hirschberg's trick cuts the table's space from the whole grid down to two strings' worth. What does that cost in time?" Options: **roughly nothing — still the same O(nm) (correct)**; it roughly doubles; it squares the time; it adds a log factor. Explain: the trick runs the same O(mn)-time scan twice (forward and backward) on each half, then recurses — the total work still solves a problem of size mn exactly once, just split into two half-sized problems whose costs add back up to the original, not a classic time/space trade at all.
   - Visual: a balance-scale motif — "space" pan drops from full grid to a sliver, "time" pan stays level.
   - Narrator: this is the step that corrects the most common wrong intuition about linear-space tricks — most of them do cost something; this one, Hirschberg showed, doesn't, and that's exactly why it's still the standard technique fifty years later.

6. **`Reconstruction`.** The table is never built in full. Instead: a forward half-table from SATURDAY's first half ("SATU") against all of SUNDAY, and a backward half-table from SATURDAY's second half ("RDAY", read in reverse) against all of SUNDAY in reverse, drawn as two thin strips meeting; the column where their sums are smallest (real computed value: column 2, "SU" | "NDAY") is marked, and the problem splits there into two quarter-size subproblems, recursing until trivial.
   - Takeaway: *"Hirschberg's split needs only two live rows at a time, forward from one end and backward from the other, meeting where their costs add to the whole answer."*
   - Narrator: emphasizes this is the chapter's own divide-and-conquer callback (topic 71) landing inside DP — split in half, solve each half, combine — except the "combine" step is a single column lookup, not real merge work.

7. **`Banded`.** Switches to the longer pair (the two 20-character strings) to make the savings real: the full 441-cell table fades to background; a stripe of width k=2 around the diagonal is highlighted and filled, reaching the true distance 2; then k=0 (diagonal only) is tried and returns 10 — visibly wrong, with the caption naming it a silent, too-large answer, not a crash.
   - Takeaway: *"A band is sound exactly when the true distance is already known to be at most k — too narrow, and it returns a wrong answer without saying so."*
   - Narrator: this is the one place in the chapter where a speed-up can be actively dangerous rather than merely incomplete — contrasts it with topic 74's rolling array, which never changes the answer, only what's kept in memory.

8. **`BitParallel`.** Myers' bit-vector packing: the SATURDAY/SUNDAY column of vertical deltas (whether each cell is one more, one less, or the same as the cell above) is packed into two 8-bit patterns (Pv, Mv) side by side; a single column update is shown as a handful of bitwise operations (AND, OR, XOR, shift) producing the next column's bits directly, verified against the same row the full table computed in step 4.
   - Takeaway: *"Myers' trick doesn't change the recurrence or the worst-case time — it packs one whole column into machine words so the move costs a handful of bit operations instead of one-by-one comparisons."*
   - Narrator: names it explicitly as the "engineering answer" the syllabus promises — same O(nm)-shape cost as Wagner–Fischer in the worst case, just divided by the machine's word width, and unlike the O(kn) family that came before it, its speed doesn't depend on the answer being small.

9. **`Recap`.** Four techniques on one two-index table: Wagner–Fischer (fill it), Hirschberg (never build it in full), banded (fill only a stripe, when sound), Myers (pack a column into a word). Handoff line to topic 77: the same table, redrawn as a graph of moves, is exactly the structure Myers' diff algorithm searches as a shortest path.

## Engagement arc

- Hook: step 1 (the naive position-by-position comparison visibly fails before any table appears).
- Early prediction: step 2 (within the first four steps), the exact edit count.
- Second prediction: step 5, the Hirschberg time-cost intuition (a wrong-intuition trap, not a reach question).
- Surprising number: step 7's k=0 band returning 10 instead of 2 — a concretely wrong answer from a plausible-looking shortcut.
- Takeaways: steps 3, 4, 6, 7, 8 — five, above the three-minimum.
- Recap: step 9, naming all four techniques and handing off.

## Post-notes headings

- **After this topic you can** — outcomes restated as skills.
- **Into the internals** — three subsections: how real libraries compute edit distance at scale (bioinformatics aligners' banded/checkpointed variants), what word size actually buys Myers' algorithm on real hardware, and why LCS and edit-distance-without-substitution are the same problem read two ways.
- **Build, break, measure** — band-too-narrow failure reproduced and measured; Myers vs. naive table wall-clock comparison on longer strings.
- **In production** — `diff`/`git diff`, spell-checkers, DNA alignment (BLAST-style seed-and-extend uses banded alignment around seeds), fuzzy search libraries using Myers' bit-vector algorithm (e.g. the `editdistance` / `myers` family of libraries).
- **The frontier** — Four Russians/Masek–Paterson table-block speed-ups (named, out of scope); sub-quadratic exact algorithms' recent lower-bound results (edit distance likely has no truly subquadratic exact algorithm under SETH — named as a pointer forward, not built).
- **Where this goes next** — topic 77: the same table redrawn as a graph, searched as a shortest path.

## Examples to execute (examples.py)

- `wagner_fischer_table(a, b)` — full O(nm) table + traceback; asserted against a brute-force recursive edit distance with memo disabled (pure recursion) on SATURDAY/SUNDAY, distance 3, and the recovered edit script actually transforms one string into the other.
- `hirschberg_distance(a, b)` and `hirschberg_align(a, b)` — the two-row scan and the recursive split; asserted equal to the full table's distance and that the found split column matches the one the full table's row-pair sums give directly.
- `banded_distance(a, b, k)` — asserted equal to the true distance for k ≥ true distance on both string pairs, and asserted to return a provably wrong (too large) value for k = 0 on the long pair.
- `myers_bitvector_row(pattern, text)` — the bit-vector algorithm (Pv/Mv/Eq per Myers §3.5–3.6), asserted to reproduce the exact same row the full Wagner–Fischer table computes, on both string-pair directions.
- A brute-force reference (`brute_edit_distance`, plain recursion with `functools.lru_cache`) all of the above are checked against.

## Claims and sources

| Claim | Source |
|---|---|
| Wagner–Fischer recurrence (min of delete/insert/substitute-or-match) | Wikipedia, Levenshtein distance — the `LevenshteinDistance` pseudocode |
| Full table Θ(mn) time/space; two-row reduction loses the script | Wikipedia, Levenshtein distance |
| Hirschberg's split theorem (forward+backward half-tables meet at an optimal column) | Hirschberg 1975, the theorem and Algorithm C |
| Hirschberg costs no asymptotic time, only O(m+n) space | Hirschberg 1975, Algorithm B/C time-and-space analysis |
| Hirschberg's own extension of the LCS trick to edit distance (min instead of max) | Hirschberg 1975, closing paragraph |
| Banded DP: O(s·min(m,n)) time when distance s is known in advance | Wikipedia, Edit distance / Levenshtein distance (Ukkonen 1985) |
| Myers' bit-vector packing: Pv/Mv column encoding, explicit C bitwise formulas | Myers 1999, §3.5–3.6 |
| Myers' headline complexity O(nm/w), independent of k | Myers 1999, abstract |
| Wagner–Fischer attribution and "multiple invention" history | Wikipedia, Edit distance |

## Bridge / handoff

- **Bridge** (from topic 75's handoff, verbatim): "The table was one sequence against a capacity. The next table is two sequences against each other."
- **Handoff:** "The same table, redrawn as a graph of moves, is exactly the structure Myers' diff algorithm searches as a shortest path."

## Concept ledger

- `introduces`: `edit-distance-dp`, `hirschberg-linear-space`, `banded-dp`, `bit-parallel-edit-distance`.
- `uses`: `dp-state-transition`, `argmax-reconstruction`, `divide-and-conquer-paradigm`, `word-ram`.
- `declared`: none.

## Pre-notes terms (draft)

- **Edit operations** (insert, delete, substitute): the only moves this topic's table counts; *where you meet it*: every transition in the table is exactly one of these three, or doing nothing when characters already match.
- **Word-RAM / machine word**: already-live concept (Chapter 1) — a fixed-width register a CPU operates on in one step, with bitwise AND/OR/XOR/shift as single operations; *where you meet it*: Myers' algorithm packs a whole table column into one of these.
- **Divide-and-conquer** (topic 71, already live): solve by splitting into independent halves and combining; *where you meet it*: Hirschberg's trick is this exact template applied inside a DP table.
- **Argmax reconstruction** (topic 74, already live): recording which choice won at each state so the answer's actual path can be walked back afterward; *where you meet it*: the traceback arrows in step 4.

(4 terms, all genuinely assumed, none re-taught here, under the word limit.)

## Progress

Research done; expert coverage list (10 items) written before planning. This OUTLINE.md is the full storyboard for all 9 steps, engagement arc, post-notes headings, examples list, claims table, and concept ledger. Next: fact-check/red-team pass (section 5), then coverage.json's syllabus/sources maps (section 6), then build every file (section 7).
