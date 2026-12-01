# Outline: dsa.two-pointers

## Learning outcomes
1. State and prove the invariant that makes an opposite-end two-pointer scan correct on sorted
   data: the pointer that moves is always the one whose every remaining pair with the far side was
   already provably no better than one already measured.
2. Apply the same opposite-end shape to a container-style optimization problem, where the goal is
   a maximum rather than an exact match, and state the matching invariant for that version.
3. Write a same-direction (read/write) partition or dedup pass and state its own, different
   invariant: what makes it correct is the input's sortedness, not a running sum.

## Running examples
- **Opposite-ends hook/trace instance:** a small sorted array with a known target-sum pair,
  `arr = [-3, -1, 0, 1, 2]`, `target = -2` — GeeksforGeeks' own worked instance, reused exactly so
  the reel's trace is independently checkable against the source.
- **Container-with-most-water instance:** Lei Mao's and LeetCode's own canonical instance,
  `height = [1, 8, 6, 2, 5, 4, 8, 3, 7]` → max area 49, reused exactly for the same reason.
- **Same-direction dedup instance:** algo.monster's own worked instance,
  `nums = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]` → first 5 slots `[0, 1, 2, 3, 4]`, returns 5.
- **Generalization instance (3Sum):** a small sorted array with a known zero-sum triple, used only
  to ground the "fix one index, two-pointer the rest" claim in a real, brute-force-checked number,
  not built out as its own full worked problem.

## Reel steps (storyboard)

### Step 1 — OpeningProblem (hook)
- `fig`: a sorted array of five boxes (`-3, -1, 0, 1, 2`) with a target value `-2` shown above; a
  naive nested-loop overlay (every pair `(i, j)` with `i < j`) ticking through pairs one at a time,
  counting up to 10 checks for 5 elements.
- Visual idea: picks up topic 80's own handoff verbatim — arrays where the obvious program tries
  every pair, now made concrete with a real target-sum search, before any pointer appears.
- On screen: the nested-loop overlay counts through all 10 pairs; then it fades and two markers
  drop onto the array's two ends.
- Final frame: the two end markers sitting at index 0 and index 4, the nested-loop count (10)
  struck through beside them.
- Caption point: checking every pair of a 5-element array took 10 checks; two markers, moving
  toward each other under the right rule, will find the same answer in at most 4.

### Step 2 — PredictPointerMove (prediction, within first 4 steps)
- `fig`: the same five boxes with markers at index 0 (`-3`) and index 4 (`2`); their sum (`-1`) and
  the target (`-2`) both shown.
- Question: the current sum is `-1`, which is greater than the target `-2`. Which marker should
  move?
- Options: the right marker, moving left (correct — only decreasing the sum can reach a smaller
  target); the left marker, moving right (wrong — tempts by "move the pointer holding the smaller
  number," but that would increase, not decrease, the sum); both markers at once (wrong — loses
  track of which pair was just ruled out); neither — rescan every pair from here (wrong — the point
  of the invariant is that no rescan is needed).
- Beat: the two markers sit still, their sum and the target both highlighted, inviting a guess
  before either moves.
- Takeaway: *none yet — answered in step 3's reveal.*

### Step 3 — TwoPointerScan
- `fig`: the same five boxes; the two markers walk inward step by step, each step showing the
  current sum, the comparison to the target, and which marker moves next.
- Visual idea: the full trace of GeeksforGeeks' own worked proof, turned into motion — every step
  is the case-split argument (move left when the sum is too small, move right when it's too large)
  made visible one decision at a time.
- On screen: step by step, the sum ticks: `-3+2=-1` (too big, right moves) → `-3+1=-2` (match,
  found) — the pair `(-3, 1)` highlights and locks.
- Final frame: the matched pair `(-3, 1)` highlighted in caramel, the rejected candidates it ruled
  out (every pair the moved pointer would have formed with the far side) shown faded in cinnamon.
- Caption point: the pair matched after only 2 comparisons, not 10 — because moving a pointer
  doesn't just reject one pair, it rejects every pair that pointer could still have formed.
- Takeaway: Moving the pointer on the wrong side of the target rules out every remaining pair it
  could form, not just the one just checked.

### Step 4 — ContainerWithWater
- `fig`: nine vertical bars at heights `1, 8, 6, 2, 5, 4, 8, 3, 7`, drawn to scale; two markers at
  the first and last bar; the shaded rectangle between the two shorter-capped heights.
- Visual idea: the same opposite-ends shape, now optimizing a maximum instead of matching a target
  — the invariant has to be re-derived, not assumed to carry over for free.
- On screen: the markers start at bar 1 and bar 9 (area `1 x 8 = 8`); the shorter wall (height 1)
  moves inward each step, the shaded rectangle's area recomputing and the running maximum ticking
  up each time a larger one is found.
- Final frame: the winning pair (bar 2, height 8; bar 7, height 7) shaded in caramel, area `49`
  labeled, every other pair's rectangle faded in the background.
- Caption point: nine bars, 36 possible pairs, and the two pointers found the best one — area 49 —
  after checking only 8.
- Takeaway: *none yet — the rule behind "which wall moves" is answered in step 5.*

### Step 5 — PredictContainerMove (prediction, second, before the midpoint)
- `fig`: the same nine bars with markers at a shorter-left, taller-right configuration (e.g.
  bar 4, height 2, and bar 7, height 7); current area shown.
- Question: the left wall is shorter than the right. Which pointer should move, to possibly find a
  bigger container?
- Options: the left pointer, moving right (correct — the left wall is capping the area, and moving
  the right pointer inward can only shrink the width without ever raising the cap); the right
  pointer, moving left (wrong — tempts by "move the taller one closer," but the area is still
  capped by the shorter wall while the width shrinks, so it can never improve); move whichever
  pointer is closer to the array's middle (wrong — ignores height entirely, the actual constraint);
  move both (wrong — same problem as the opposite-ends case: loses track of which comparison
  justified the move).
- Beat: the two markers and their heights sit highlighted, inviting a guess before either moves.
- Takeaway: *none yet — answered in step 5's own reveal continuation (narration resolves it
  immediately after the question, as this chapter's predict steps do).*

### Step 6 — SameDirectionPartition
- `fig`: ten boxes in a row, values `0, 0, 1, 1, 1, 2, 2, 3, 3, 4`; a read marker scanning left to
  right; a write marker trailing behind, only advancing when the read marker finds a new value.
- Visual idea: a second kind of two-pointer shape entirely — not opposite ends converging, but one
  pointer reading ahead of a slower one writing, a different invariant for a different problem
  (compacting duplicates, not finding a pair).
- On screen: the read marker advances across every box; the write marker only jumps forward (and
  copies the value behind it) the five times the read marker's value differs from the slot the
  write marker last filled.
- Final frame: the first five boxes highlighted in caramel showing `0, 1, 2, 3, 4`, the remaining
  five boxes faded (their contents no longer meaningful), `k = 5` labeled.
- Caption point: the write marker only moved 5 times out of 10 reads — exactly once per unique
  value, because the array being sorted is what makes every duplicate sit right next to the value
  it duplicates.
- Takeaway: This pointer pair's invariant is about what's already written, not a running sum — a
  different invariant from the opposite-ends shape, for a different kind of problem.

### Step 7 — Reconstruction (trace)
- `fig`: the same ten boxes; a compact side-by-side replay of the read/write marker positions at
  each of the 10 steps, as a small table (step, read index, write index, action).
- Visual idea: makes the "each unique value triggers exactly one write" claim fully checkable step
  by step, the same way topic 79's reconstruction step replayed a DP table's recorded splits.
- On screen: the ten-row trace draws in one row at a time, each row's action (copy / skip)
  highlighted as it happens.
- Final frame: all 10 rows settled, the 5 "copy" rows highlighted against the 5 "skip" rows.
- Caption point: every "skip" row is a value the read pointer has already seen immediately before
  — which is only guaranteed because the array is sorted.
- Takeaway: *folded into step 6's takeaway; this step is the proof-by-trace, not a new claim.*

### Step 8 — SpeedUp (generalization, declared forward)
- `fig`: a small sorted array with a zero-sum triple; one index fixed (drawn as a pinned marker),
  the remaining sub-array scanned by an inner opposite-ends pair exactly like step 3's.
- Visual idea: shows the technique nesting one level deeper (3Sum: fix one index, two-pointer the
  rest) as a real, checked instance, then names the chapter's two other variants of the same
  two-position idea without building them — the next two topics move the pointers at different
  speeds, or let them bound a window, instead of converging from opposite ends.
- On screen: the pinned marker holds at one index; the inner two markers converge exactly as in
  step 3, finding the triple that sums to zero with the pinned value.
- Final frame: the found triple highlighted, with a small side note listing "same idea, different
  speed — next" and "same idea, a growing window — after that" as named, unbuilt pointers forward.
- Caption point: fixing one index and two-pointering the rest turns 3Sum into the exact same
  opposite-ends scan, nested one level deeper.
- Takeaway: The opposite-ends invariant doesn't need exactly two pointers moving — it nests inside
  an outer loop just as well.

### Step 9 — Recap
- `fig`: a 2x2 card grid: "Opposite ends: converge, discard a range per step", "Container: same
  shape, a max instead of a match", "Same direction: read/write, correct because sorted",
  "Nests: fix an index, two-pointer the rest".
- Visual idea: pulls the chapter's founding idea together in the four-card format this site uses
  for recaps, each card naming one of the shapes just built.
- On screen: the four cards draw in one at a time, each with its own one-line label.
- Final frame: all four cards settled, side by side.
- Caption point: three different invariants, all built from the same two moving positions on an
  array — and the next topic changes only one thing: how fast each position moves.
- Takeaway: *the recap names the chapter's opening idea; no new numeric claim.*

## The narrator's line of thought, step by step
1. **OpeningProblem.** Don't just show the count — ask why checking every pair is wasteful: most
   of those 10 checks involve a pair we could have ruled out the moment we saw one side was way
   off. That's the seed of the whole technique.
2. **PredictPointerMove.** Before revealing, voice the wrong intuition directly: "you might think
   move the smaller number's pointer, since it looks 'behind' — but behind in value isn't behind
   in what the sum needs."
3. **TwoPointerScan.** Narrate the case-split as a chain of eliminations, not a lucky walk: each
   move is a provable statement about every pair that pointer could still have formed, not just the
   one just checked.
4. **ContainerWithWater.** Stress that this is not "the same algorithm reused" by luck — the
   invariant has to be re-proven for a maximum objective, and the proof (Lei Mao's elimination
   argument) is a different shape of argument from the target-sum case, even though the code looks
   almost identical.
5. **PredictContainerMove.** Resolve the predict by naming the trap precisely: moving the taller
   wall can only shrink the width while the shorter wall still caps the height — it is a move that
   provably cannot help, not merely one that happens not to help here.
6. **SameDirectionPartition.** Name the shift explicitly: we have left the "two ends converging"
   world. This is a different invariant on the same primitive (two array indices), and conflating
   the two is the single most common mistake with this topic.
7. **Reconstruction.** Point at the table and ask: which rows were forced, and which were a choice?
   Every "skip" was forced by sortedness; there was never a choice to make differently.
8. **SpeedUp.** Frame this as "the same idea, used twice" rather than a new technique: an outer
   loop providing one fixed point, an inner opposite-ends scan doing the rest — then name, without
   building, the two directions the chapter takes this primitive next.
9. **Recap.** Land on the single sentence that ties all three (four, counting the nesting) shapes
   together: an invariant on one or two moving positions that lets you throw away a whole range of
   candidates at once.

## Post-notes headings
- **Outcomes:** the three learning outcomes above, restated as "after this topic you can" bullets.
- **Internals** — "Why the opposite-ends proof doesn't transfer to the container problem for free":
  the target-sum proof and the max-area proof are structurally different arguments (one shows a
  pair can't match; the other shows a pair can't beat one already found) that happen to produce the
  same-looking code.
- **In the lab** — what `examples.py` runs and cross-checks (see below).
- **In production** — "Where this shows up outside interview problems": merge-style two-pointer
  scans in database query execution (sorted merge joins) and in diffing/merging sorted logs or
  version-control line lists, where the exact same opposite-ends-vs-same-direction distinction
  decides which shape applies.
- **At the frontier** — the 3Sum/4Sum nesting generalization (built in step 8), plus a named
  pointer to k-sum problems in general and to the fact that unsorted-input variants (using a hash
  map instead of sorting first) trade the O(n log n) sort for O(n) time at the cost of O(n) space —
  named, not built.
- **Where this goes next** — two pointers moving toward each other, or compacting in the same
  direction, both moved at a fixed relative rate. The next topic asks what happens when one pointer
  moves twice as fast as the other, on purpose.

## Examples to execute (and what each must assert)
1. **Opposite-ends pair sum:** `two_sum_two_pointers(arr, target)` on `[-3, -1, 0, 1, 2]`,
   `target=-2` → finds `(-3, 1)`; cross-checked against brute force on 30 random sorted arrays
   (same found-pair-or-none result on every instance).
2. **Container with most water:** `max_area_two_pointers(height)` on
   `[1, 8, 6, 2, 5, 4, 8, 3, 7]` → `49`, with the winning indices; cross-checked against brute
   force (`O(n^2)` over all pairs) on the same instance and 30 random instances.
2a. A step-count instrumented variant of both of the above, recording how many pair-comparisons
    each algorithm makes, to assert the two-pointer version makes at most `n-1` comparisons where
    brute force makes `n(n-1)/2`.
3. **Same-direction dedup:** `dedup_two_pointers(nums)` on `[0, 0, 1, 1, 1, 2, 2, 3, 3, 4]` →
    `k=5`, first 5 slots `[0, 1, 2, 3, 4]`; cross-checked against a brute-force dedup (build a new
    list, deduplicate, compare) on 30 random sorted arrays with engineered duplicate runs.
4. **3Sum generalization:** `three_sum_zero(arr)` fixing one index and running the opposite-ends
   scan on the rest, on a small sorted array containing a known zero-sum triple; cross-checked
   against brute-force triple enumeration on the same instance and 20 random instances.

All assertions run via `python3 examples.py`.

## Bridge and handoff
- **Bridge (from topic 80, verbatim):** "Backtracking never made the problem polynomial. It made
  the tree small by refusing doomed branches early, choosing the branch that fails fastest and
  deducing before guessing, and on a bad day the tree is still enormous. The next chapter takes the
  opposite road for a different family of problems: arrays where the obvious program tries every
  pair or every subarray, and a single invariant lets you do it in one linear pass with no tree at
  all. Two pointers, next."
- **Handoff (to topic 82, verbatim from CHAPTER.md):** "Opposite ends and same-direction pointers
  both moved at the same speed; the next topic's two pointers move at different speeds on purpose."

## Concept ledger
- **Introduces:** `two-pointers-opposite-ends`, `two-pointers-same-direction`,
  `in-place-partition`.
- **Uses:** `dynamic-arrays-growth-policy`, `big-o-theta-omega`.
- **Declared forward (not built here):** `pollard-rho`-adjacent slow/fast pointers (topic 82),
  sliding windows (topic 83), k-sum nesting beyond 3Sum, unsorted-input hash-map variants.

## Claims list (every factual claim, with its source)
1. "Two pointers reduces the pair-sum search from O(n^2) to O(n) time, O(1) space." — GeeksforGeeks
   (Source 1), stated directly and proven by the case-split argument quoted.
2. "The opposite-ends case-split (move left when the sum is too small, move right when too large)
   never misses a valid pair." — GeeksforGeeks (Source 1), "How does this work?" section, quoted.
3. "Container-with-most-water's optimal pair is found by always moving the shorter wall inward,
   and this never discards the true optimum." — Lei Mao (Source 2), the full elimination proof.
4. "height = [1,8,6,2,5,4,8,3,7] → max area 49." — Lei Mao (Source 2) and doocs/leetcode
   (Source 3), the shared canonical example.
5. "Same-direction dedup works because the input being sorted guarantees duplicates are adjacent."
   — algo.monster (Source 4), quoted directly.
6. "nums = [0,0,1,1,1,2,2,3,3,4] → k=5, first 5 slots [0,1,2,3,4]." — algo.monster (Source 4),
   quoted example.
7. "The technique generalizes to 3Sum/4Sum by fixing outer indices and nesting an opposite-ends
   scan." — general technique knowledge, grounded here by this topic's own brute-force-checked
   `examples.py` instance (no single quoted primary source makes this specific claim; verified by
   direct computation instead).

## Progress
- [x] Research done (Source 1-4 fetched and checked; expert list committed).
- [x] Content plan and storyboard written (this file).
- [ ] Fact-check and red team.
- [ ] Coverage map completed.
- [ ] Every file built.
- [ ] Content review.
- [ ] Checks and looks review.
- [ ] Narrate (or queue for later narration).
- [ ] Ship (status: held, per the ch23-held-blocks-live-status constraint).
