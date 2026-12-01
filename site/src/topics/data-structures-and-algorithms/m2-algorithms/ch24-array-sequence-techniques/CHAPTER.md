# Chapter 24 plan: Array and Sequence Techniques (Data Structures & Algorithms, Milestone 2)

This is the contract for this chapter's six topics. The builder keeps to this entry. If a topic
really can't keep to it, record why under `OUTLINE.md` → "Changes from the chapter plan" and say
so in the report.

- **Planned:** 1 December 2026, from `syllabus/data-structures-and-algorithms.md` (Chapter 24) and
  Chapter 23's published handoff (topic 80, `dsa.backtracking-pruning`, names "Two pointers, next"
  as this chapter's first bridge).
- **Registry fields shared by every topic:** `domain: 'data-structures-and-algorithms'`,
  `milestone: { number: 2, title: 'Algorithms' }`, `chapter: { number: 24, title: 'Array and
  Sequence Techniques', section: '24.1' }`. The registry `title` and `syllabusTitle` are both the
  syllabus title word for word.
- **Folders:** all six topics live in `…/m2-algorithms/ch24-array-sequence-techniques/<folder>`,
  next to this file.
- **Status:** `dsa.backtracking-pruning` (Chapter 23, immediately before this chapter) exists and
  is fully built, but is still `status: 'held'` (outside this session's scope to finish and flip).
  `checkFlow` only enforces sequential gaps among `status: 'live'` topics, so every topic in this
  chapter ships as `status: 'held'` — fully built and reviewed to the same standard as a live
  topic, just not yet flipped live, until Chapter 23 is and the live cursor reaches here.
- **Inherits from earlier chapters** (used directly, not re-taught): `monotonic-deque` and
  `sliding-window-maximum` (Chapter 2, `dsa.monotonic-stacks-queues` — topic 83's own syllabus
  line names this directly: "window maxima via the monotonic deque (Ch.2)"); `hash-function`
  (Chapter 3, `dsa.practical-hash-functions-hashdos` — topic 84's subarray-sum-equals-k leans on a
  hash map for O(1) average lookup); `dynamic-arrays-growth-policy` (Chapter 2, the array itself);
  `big-o-theta-omega`; `dp-state-transition` (Chapter 22, topic 85's Kadane's-as-DP framing).
- **Forward references (declared, not taught early):** topic 82 (fast/slow pointers) names
  Pollard's rho (Chapter 26) and Chapter 2's cycle-detection use case as later payoffs, not built
  here; topic 85 (Kadane's) names the segment-tree generalization (Chapter 8, already live) as a
  pointer for dynamic arrays, not rebuilt.

---

## The chapter

### The problem it solves

Chapter 23 closed on the opposite of dynamic programming's own opening: a state space the size of
the output itself, where no table could help, and pruning became the only lever. This chapter
returns to a much smaller, friendlier world — a single array or sequence — and asks a narrower
question: when can an obvious O(n²) or worse scan (every pair, every subarray, every window) be
replaced by a single linear pass, using nothing but a disciplined invariant on one or two moving
indices? The six topics are six different invariants on the same two or three moving positions,
applied to a running set of small, concrete array problems the reader can hold in their head.

### Order of ideas, and why

1. **Two pointers (81, full).** The chapter's founding idea in its plainest form: on sorted data,
   one pointer from each end, moving toward each other under an invariant that rules out whole
   ranges of candidates at once (pair-sum search, container-with-most-water); same-direction
   partitioning and in-place deduplication as the other shape the same two-pointer idea takes.
   First, because every later topic in the chapter is "two (or three) positions and an invariant,"
   and this is where that invariant is simplest to state and prove.
2. **Fast and slow pointers (82, full).** The two pointers move at different speeds instead of
   from different ends: Floyd's tortoise-and-hare for cycle detection and finding the cycle's
   start, Brent's variant, finding a linked list's middle in one pass. Second, because it's the
   same two-position idea with the invariant now about relative speed rather than relative
   position, and because it sets up Pollard's rho (Chapter 26) and duplicate-number detection as
   named, not yet built, payoffs.
3. **Sliding windows (83, full).** A window of two pointers that only ever grows or shrinks from
   one end, maintaining an incremental invariant (a running count, a set of distinct elements) so
   the window's cost is paid once per element, not once per window; window maxima via the already-
   live monotonic deque as the harder variant where the invariant is on a whole window's worth of
   candidates, not just a running scalar. Third, because it's two pointers again, now with a
   maintained aggregate riding along between them.
4. **Prefix sums and difference arrays (84, full).** A different trick entirely — precompute once,
   answer many range queries in O(1) — introduced here because it's the natural partner to a
   window-based pass: 1D and 2D prefix sums, prefix XOR, subarray-sum-equals-k solved with a hash
   map in one pass (the window idea's limit when the target isn't monotmade, making a hash map the
   right tool instead of a second pointer), and difference arrays as prefix sums run in reverse for
   batched range updates. Fourth, because it's the chapter's one non-pointer technique, placed
   after the pointer techniques so the contrast is visible: a window adapts one pass; a prefix sum
   answers many queries from one precomputed pass.
5. **Kadane's maximum subarray (85, full).** A single running invariant (the best subarray ending
   exactly here) that is secretly a one-dimensional DP, now that Chapter 22 has taught the
   discipline by name; circular and 2D variants; the segment-tree generalization named for when the
   array itself changes. Fifth, because it closes the loop explicitly back to Chapter 22's DP
   framing, reusing vocabulary the reader already has rather than presenting Kadane's as a bare
   trick.
6. **Cyclic sort and in-place index tricks (86, full).** The chapter's last invariant: for an input
   known to be a permutation (or near-permutation) of `1..n`, placing value `v` at index `v` finds
   missing and duplicate numbers in one pass and O(1) extra space; sign-marking and modular
   encoding as the same idea without a swap. Sixth and last, because it's the chapter's most
   specialized invariant (it needs the input's value range to match its length), a natural closing
   note after five topics of progressively more specific array invariants.
7. **Handoff to Chapter 25.** Topic 86 ends on a question these array-shape invariants don't touch
   at all: what can be done with a single machine word's own bits, below the level of an array
   entirely. Bit manipulation, next.

### Concepts across topics (forward references, declared not taught early)

Topic 82 (fast/slow pointers) names Pollard's rho (Chapter 26) and Chapter 2's duplicate-number
use case as later or earlier payoffs of the same tortoise-and-hare idea, declared not taught here.
Topic 85 (Kadane's) names the segment-tree generalization (Chapter 8, `dsa.segment-trees-lazy-
propagation`, already live) as a pointer for when the array itself is mutated between queries, not
rebuilt in this topic.

### One running example thread, reused where the problem repeats

| Piece | Planning values (the builder computes and asserts its own) | Used by |
|---|---|---|
| A small sorted array | 8-12 sorted integers, with at least one pair summing to a chosen target and a container-style instance with a non-trivial optimum | 81 |
| A small linked list with an engineered cycle | a short list whose tail points back into an earlier node at a chosen offset, so cycle start and length are known and checkable | 82 |
| A short string/array with a non-trivial window answer | a small instance where the longest substring without repeats, or a fixed-size max-sum window, has a known, brute-force-checkable answer | 83 |
| A small 1D/2D array and update batch | small enough to brute-force both the prefix-sum queries and the difference-array batched updates against a naive O(n) per-update baseline | 84 |
| A small array with a known maximum subarray | includes negative numbers, a known circular-wrap case, and a small 2D grid, each brute-force-checked | 85 |
| A small permutation-of-1..n array with an engineered duplicate and a missing value | small enough to trace the cyclic-sort swaps by hand and brute-force-check the answer | 86 |

### Shared notation and terms

- **Invariant:** a property the builder keeps provably true at every step of a loop, used to argue
  correctness of a single linear pass rather than brute-force enumeration (the thread running
  through every topic in this chapter). **Two pointers:** indices that move toward each other (or
  together, or at different speeds) under such an invariant. **Amortized O(1) per element:** the
  argument that a window or pointer's total movement across the whole pass is bounded by the
  array's length, even though a single step can look like it does more work.
- **Spoken numbers:** narration has no digits, symbols or code names (automatic check); numbers in
  words; the names Floyd, Brent, Kadane and Pollard go in the lexicon the first time each appears.

### One visual language for the chapter's reels

Built from `site/src/reels/kit.tsx` and `DESIGN.md`'s briefing theme: black and white carry
everything, colour is rare and means something.

- **Colour:** `crema`/`latte` default array values; `caramel` the pointer(s) or window currently
  being read; `cinnamon` (rare) a second, distinct pointer role (e.g. the slow pointer, or a
  rejected candidate) when two roles must be told apart at once; `cherry`/`cherryText` a wrong
  answer being corrected (an off-by-one window bound, a naive O(n²) cost being replaced).
- **Fig names:** `OpeningProblem` for each topic's hook, `TwoPointerScan`/`WindowSlide` for the
  core pass, `Reconstruction` or `Trace` for recovering an answer from the pass, `SpeedUp` for any
  topic naming a further generalization (84's 2D case, 85's segment-tree pointer).

---

## Topic 81 — Two pointers

- **id:** `dsa.two-pointers` · **folder:** `two-pointers` · **kind:** full
- **Scope (syllabus, clause by clause):**
  - "opposite-end scans on sorted data (pair sums, container problems)" — two pointers starting
    at each end of a sorted array, moving inward under an invariant that discards a whole range of
    candidates per step; the container-with-most-water framing as a second instance of the same
    invariant with a different objective.
  - "same-direction partitioning and in-place deduplication" — two pointers moving the same
    direction at different rates (a "write" pointer and a "read" pointer), partitioning or
    deduplicating a sorted or value-tagged array in one pass with O(1) extra space.
  - "the invariant each pointer maintains" — stated explicitly and proven for each of the above,
    not just demonstrated.
- **Outcomes:** state and prove the invariant that makes an opposite-end two-pointer scan correct
  on sorted data; apply the same two-pointer shape to a container-style optimization problem;
  write a same-direction partition/dedup pass and state its own, different invariant.
- **Concepts:** `introduces`: `two-pointers-opposite-ends`, `two-pointers-same-direction`,
  `in-place-partition`. `uses`: `dynamic-arrays-growth-policy`, `big-o-theta-omega`.
- **Bridge:** from topic 80's handoff, verbatim (`dsa.backtracking-pruning`'s own `handoff` field).
- **Handoff:** to topic 82 — opposite ends and same-direction pointers both moved at the same
  speed; the next topic's two pointers move at different speeds on purpose.
- **Prerequisites / pre-notes terms:** a sorted array (assumed known); pre-notes: what "in-place"
  and "O(1) extra space" mean before the reel leans on the distinction.
- **Hook / visual idea:** a sorted array with a target sum; a naive nested-loop check-every-pair
  overlay (as topic 78's own hook did for pairs), collapsing into two pointers walking inward.
- **Primary sources to start from:** a current, checkable reference (e.g. cp-algorithms.com or an
  equivalent current exposition of the two-pointers technique) fetched and quoted for the exact
  invariant statement; a well-known worked instance (e.g. LeetCode's "Two Sum II" or "Container
  With Most Water" problem statements, used only to confirm the problem framing, not as the sole
  source for any complexity claim).

## Topic 82 — Fast and slow pointers

- **id:** `dsa.fast-slow-pointers` · **folder:** `fast-slow-pointers` · **kind:** full
- **Scope (syllabus, clause by clause):**
  - "Floyd's tortoise-and-hare cycle detection and cycle start" — the classic algorithm: a slow
    pointer advancing one step and a fast pointer advancing two, guaranteed to meet inside a cycle
    if one exists; the second-phase pointer trick that finds the cycle's actual start node.
  - "Brent's variant" — a different, often faster-in-practice cycle-detection algorithm using
    power-of-two-bounded phases instead of a fixed 2x speed ratio.
  - "middle-of-list" — the same fast/slow shape used for a different, simpler end: finding a
    linked list's middle node in one pass.
  - "the same idea in Pollard's rho (Ch.26) and duplicate-number detection" — both named and
    declared forward (Pollard's rho genuinely in Chapter 26; duplicate-number detection as a
    classic application solved in this topic's own examples, reusing the identical cycle-detection
    machinery on an implicit "linked list" built from array values).
- **Outcomes:** state why a fast pointer moving twice as fast as a slow one must meet it inside a
  cycle, and derive the cycle-start-finding trick from that fact; contrast Floyd's fixed-ratio
  approach with Brent's phased approach; apply the identical machinery to find an array's duplicate
  number by treating it as an implicit linked list.
- **Concepts:** `introduces`: `floyd-cycle-detection`, `brent-cycle-detection`,
  `implicit-linked-list-cycle`. `uses`: `two-pointers-same-direction`. `declared`:
  `pollard-rho` (Chapter 26, named as a later payoff of the identical idea).
- **Bridge:** from topic 81's handoff, verbatim.
- **Handoff:** to topic 83 — two pointers moving at different fixed speeds found a cycle; the next
  topic's two pointers bound a window that grows and shrinks instead.
- **Prerequisites / pre-notes terms:** a singly linked list and what following `.next` means
  (already live, Chapter 2); pre-notes: what a "cycle" in a sequence of pointers means before the
  reel leans on it.
- **Hook / visual idea:** a linked list drawn as boxes with arrows, one arrow looping back into an
  earlier box; a slow and a fast marker walking until they collide, revealing the loop.
- **Primary sources to start from:** Donald Knuth's attribution of the tortoise-and-hare algorithm
  to Robert Floyd (cited bibliographically, as with other pre-web-era attributions in this course);
  Richard P. Brent, "An improved Monte Carlo factorization algorithm" (1980), for Brent's variant,
  cited for the algorithm's structure; a current reference exposition (e.g. cp-algorithms.com's
  cycle-detection article) fetched and checked for the exact pointer-movement invariant used.

## Topic 83 — Sliding windows

- **id:** `dsa.sliding-windows` · **folder:** `sliding-windows` · **kind:** full
- **Scope (syllabus, clause by clause):**
  - "fixed and variable windows with an incremental invariant (counts, distinct elements)" — a
    window of fixed size maintaining a running aggregate (e.g. a sum) in O(1) per slide; a variable
    window that grows and shrinks to maintain a different invariant (e.g. at most k distinct
    elements), each update touching only what entered or left the window.
  - "window maxima via the monotonic deque (Ch.2)" — the harder case, where the aggregate itself
    (the window's maximum) can't be updated incrementally from a scalar, reusing the already-live
    monotonic deque technique rather than re-deriving it.
- **Outcomes:** maintain a fixed-window running aggregate in amortized O(1) per slide; grow and
  shrink a variable window to maintain an invariant, arguing why the total pointer movement across
  the whole pass is bounded by the array's length; explain why window maxima needs the monotonic
  deque rather than a simple running value, by name, reusing Chapter 2's own result.
- **Concepts:** `introduces`: `fixed-sliding-window`, `variable-sliding-window`. `uses`:
  `two-pointers-same-direction`, `monotonic-deque`, `sliding-window-maximum`.
- **Bridge:** from topic 82's handoff, verbatim.
- **Handoff:** to topic 84 — a window adapts one pass to one query; the next topic answers many
  range queries at once by precomputing a single pass up front.
- **Prerequisites / pre-notes terms:** the monotonic deque itself (already live, Chapter 2, not
  re-explained, linked); pre-notes: what a "window" over an array means before the reel leans on
  the term.
- **Hook / visual idea:** a fixed-size window sliding across an array, its sum updating by one
  addition and one subtraction per slide instead of a full re-sum.
- **Primary sources to start from:** a current reference exposition of the sliding-window
  technique (e.g. cp-algorithms.com or an equivalent current source) fetched and quoted for the
  exact amortized-cost argument; Chapter 2's own `dsa.monotonic-stacks-queues` topic, reused
  directly (not re-fetched) for the window-maximum claim already sourced and verified there.

## Topic 84 — Prefix sums and difference arrays

- **id:** `dsa.prefix-sums-difference-arrays` · **folder:** `prefix-sums-difference-arrays` ·
  **kind:** full
- **Scope (syllabus, clause by clause):**
  - "1D and 2D prefix sums" — precomputing a running sum once so any range sum query answers in
    O(1); the 2D generalization (a 2D prefix-sum table) for rectangle-sum queries.
  - "prefix XOR" — the identical precomputation idea with XOR in place of addition, usable because
    XOR is its own inverse.
  - "subarray-sum-equals-k with a hash map" — a one-pass technique that finds the count of
    subarrays summing to a target by tracking how many times each prefix-sum value has been seen,
    the case where a sliding window doesn't apply because the array can contain negative numbers.
  - "difference arrays for batched range updates" — the reverse trick: encode a batch of range
    "add v to every element in [l, r]" updates in O(1) each, then recover the final array with one
    prefix-sum pass.
- **Outcomes:** build and query a 1D and 2D prefix-sum table in O(1) per query after an O(n) (or
  O(nm)) precomputation; explain why XOR admits the identical trick; solve subarray-sum-equals-k
  with a hash map and state why a sliding window can't solve it when negative numbers are allowed;
  apply a difference array to answer a batch of range updates faster than updating each range
  directly.
- **Concepts:** `introduces`: `prefix-sum-1d`, `prefix-sum-2d`, `prefix-xor`,
  `subarray-sum-equals-k`, `difference-array`. `uses`: `hash-function`, `big-o-theta-omega`.
- **Bridge:** from topic 83's handoff, verbatim.
- **Handoff:** to topic 85 — a prefix sum answers a range query; the next topic asks a harder
  question about a range: not its sum, but the best sum any subarray inside it can reach.
- **Prerequisites / pre-notes terms:** a hash map's O(1) average lookup (already live, Chapter 3);
  pre-notes: what XOR's self-inverse property means before the reel leans on it for prefix XOR.
- **Hook / visual idea:** a row of range-sum queries answered one at a time by re-summing (slow),
  then instantly from a single precomputed prefix array.
- **Primary sources to start from:** a current reference exposition of prefix sums and the
  subarray-sum-equals-k technique (e.g. cp-algorithms.com or an equivalent current source) fetched
  and quoted for the exact hash-map invariant used; a standard reference for difference arrays
  (the same class of source), fetched and checked for the batched-update formula.

## Topic 85 — Kadane's maximum subarray

- **id:** `dsa.kadane-s-maximum-subarray` · **folder:** `kadane-s-maximum-subarray` · **kind:**
  full
- **Scope (syllabus, clause by clause):**
  - "the DP view" — Kadane's algorithm reframed explicitly as a 1D DP: the best subarray sum
    ending exactly at position i is either the current element alone or the current element plus
    the best ending at i-1, using Chapter 22's own state/transition vocabulary by name.
  - "circular and 2D variants" — the maximum subarray sum allowing wraparound (solved via total
    sum minus the minimum subarray sum); the 2D generalization (best sub-rectangle) built from
    repeated 1D Kadane's passes over collapsed row ranges.
  - "segment-tree generalization for dynamic arrays" — named and declared: when the array itself
    is updated between queries, a segment tree (already live, Chapter 8) storing each node's best
    subarray/prefix/suffix sum answers the same question after updates, not rebuilt here.
- **Outcomes:** derive Kadane's algorithm as a 1D DP in the state-design vocabulary from Chapter
  22; solve the circular variant by reducing it to two ordinary Kadane's-style computations; build
  the 2D variant from repeated 1D passes; state in one sentence what a segment tree would need to
  store at each node to answer the same query after updates.
- **Concepts:** `introduces`: `kadanes-algorithm`, `circular-maximum-subarray`,
  `2d-maximum-subarray`. `uses`: `dp-state-transition` (Chapter 22), `prefix-sum-1d`. `declared`:
  `segment-trees-lazy-propagation` (Chapter 8, named as the dynamic-array generalization, not
  rebuilt).
- **Bridge:** from topic 84's handoff, verbatim.
- **Handoff:** to topic 86 — Kadane's invariant assumed nothing about the array's values beyond
  being numbers; the chapter's last topic assumes something very specific about them.
- **Prerequisites / pre-notes terms:** `dp-state-transition` (already live, Chapter 22, not
  re-taught, linked); pre-notes: none beyond what's already live — this topic leans entirely on
  vocabulary the reader already has.
- **Hook / visual idea:** an array with negative numbers; a naive check-every-subarray overlay
  (reusing the chapter's running tangle motif) collapsing into Kadane's single running value.
- **Primary sources to start from:** Jay Kadane's algorithm is standard and well-attributed in
  Jon Bentley's *Programming Pearls* (1984 column, "Algorithm Design Techniques") — cited for the
  attribution; a current reference exposition (e.g. cp-algorithms.com or an equivalent current
  source) fetched and quoted for the exact DP recurrence and the circular-variant reduction.

## Topic 86 — Cyclic sort and in-place index tricks

- **id:** `dsa.cyclic-sort-place-index` · **folder:** `cyclic-sort-place-index` · **kind:** full
- **Scope (syllabus, clause by clause):**
  - "placing value v at index v for 1..n inputs" — the cyclic-sort invariant: repeatedly swap the
    element at the current index into its "home" index (value v belongs at index v-1, for a 1..n
    range), until every element that can be home is; a single O(n) pass despite looking like
    nested swaps, because each swap places at least one element permanently.
  - "sign marking and modular encoding to find missing and duplicate numbers in O(1) extra space"
    — two alternative in-place tricks for the same class of problem (input values bounded by the
    array's own length) that avoid even the swap: negate the value at the index a seen value
    points to; encode two numbers into one slot via modular arithmetic, for problems needing both
    the original and a marker.
- **Outcomes:** state and prove the cyclic-sort invariant (each swap places at least one element in
  its final home, bounding total swaps by n); use it to find a missing or duplicate number in
  O(n) time and O(1) extra space; use sign-marking as a swap-free alternative for the same class of
  problem, and state when modular encoding is needed instead (recovering two values from one slot).
- **Concepts:** `introduces`: `cyclic-sort-invariant`, `sign-marking-in-place`,
  `modular-encoding-in-place`. `uses`: `in-place-partition` (topic 81), `big-o-theta-omega`.
- **Bridge:** from topic 85's handoff, verbatim.
- **Handoff:** to Chapter 25's first topic, verbatim, per that chapter's own opening (a single
  machine word's bits, below the level of an array entirely).
- **Prerequisites / pre-notes terms:** `in-place-partition` (this chapter, topic 81, not
  re-taught); pre-notes: what "a permutation of 1..n" means, and why the value range matching the
  array's length is what makes this chapter's last trick possible, before the reel leans on it.
- **Hook / visual idea:** a shuffled array of 1..n values with one missing and one duplicated;
  cyclic-sort swaps visibly walking each value toward its home index, the gap and the repeat
  revealing themselves once the pass settles.
- **Primary sources to start from:** a current reference exposition of the cyclic-sort technique
  and its sign-marking/modular-encoding variants (e.g. a well-regarded competitive-programming or
  interview-prep reference, fetched and checked), used to confirm the exact invariant and the
  modular-encoding formula, not as the sole source for any complexity claim.
