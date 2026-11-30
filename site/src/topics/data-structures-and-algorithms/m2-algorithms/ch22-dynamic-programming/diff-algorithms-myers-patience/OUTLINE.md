# Outline: dsa.diff-algorithms-myers-patience

## Learning outcomes
1. Redraw the edit-distance table from `dsa.edit-distance-lcs` as its edit graph (a DAG with free
   diagonal "match" edges) and explain why a shortest path in that graph is the same problem as a
   shortest edit script.
2. Trace Myers' D-path / furthest-reaching-diagonal frontier by hand on a small example, and state
   why trying D = 0, 1, 2, ... and stopping at the first hit makes the algorithm O(ND) instead of
   O(NM) — fast exactly when the real difference is small, which is the common case for diffing
   files.
3. State, from Git's own documentation, that this greedy Myers-style algorithm is `git diff`'s
   actual default.
4. Explain what patience diff anchors on (lines occurring exactly once on both sides) and why that
   tends to avoid the "matched the wrong curly brace" failure mode of a plain minimum-edit diff —
   and name histogram diff as patience diff's extension to lines occurring a few times, not just
   once.

## Running examples
- **Edit graph / Myers frontier:** the paper's own A = abcabba, B = cbabac (Figure 1) — small
  enough to draw every vertex and diagonal edge on screen, reused exactly as the paper presents it.
- **Patience diff's motivating failure:** a two-function code snippet (`foo`/`bar`) where `bar` is
  moved ahead of `foo` and a new function `extra` is added, built in `examples.py`. A plain
  LCS backtrack crosses `foo`'s closing brace onto `extra`'s closing brace; patience's once-only-
  line anchors exclude every brace by construction and so never can.

## Reel steps (storyboard)

### Step 1 — OpeningProblem (hook)
- `fig`: two short code snippets, "before" and "after" (one function moved down, one new function
  added above it), stacked with a naive line-by-line diff overlay showing crossed, confusing
  connector lines between unrelated closing braces.
- Visual idea: a positional / purely-minimal diff can be *technically* a shortest edit script and
  still be humanly unreadable — the viewer sees tangled lines before any algorithm is named.
- On screen: the two snippets side by side; thin connector lines are drawn one at a time (kit
  `Draw`) between matched lines, crossing each other visibly by the third connection.
- Beat: lines draw in sequence, each new connector overlapping the last, ending on a visibly
  knotted picture.
- Final frame: the tangled connectors sit next to the caption naming the problem — same two files,
  two very different ideas of what counts as "the diff."
- Caption point: a correct diff and a *readable* diff are not automatically the same thing.

### Step 2 — PredictFrontier (prediction, within first 4 steps)
- `fig`: the two example strings A = abcabba (7 chars) and B = cbabac (6 chars) laid out as two
  rows, with the question: how many non-diagonal "moves" (inserts/deletes) does the shortest edit
  between them take?
- Options: 3, 4, 5 (correct: 5 — this is the paper's own D for this pair, confirmed in
  `examples.py`); wrong options tempt by assuming every mismatched character costs a move (far
  too high) or by eyeballing a rough character overlap (too low).
- Beat: the two strings slide into alignment under each other, mismatches flash once.
- Takeaway: *none yet — this step is pure prediction, answered in step 4.*

### Step 3 — EditGraph
- `fig`: the edit graph for A/B — a 7×6 grid of vertices, horizontal and vertical edges drawn
  faint, diagonal edges drawn bold wherever a_x = b_y (reusing the paper's own Figure 1 layout).
- Visual idea: this is the same DP table from `dsa.edit-distance-lcs`, just redrawn as a graph —
  the "state, transition" table *is* a DAG, and the diagonal "free" edges are exactly the matched
  positions.
- On screen: grid drawn first (kit `Draw` for the lattice), then each diagonal edge lights up one
  at a time as its match point is named (reusing the paper's own match-point language).
- Beat: lattice draws, then diagonals light up left-to-right, top-to-bottom.
- Final frame: full edit graph with every diagonal edge lit, caption naming it as a shortest-path
  problem from (0,0) to (7,6).
- Takeaway: "The DP table is a graph. Every free diagonal step is a place the two strings already
  agree."

### Step 4 — FurthestReaching
- `fig`: the same edit graph; D-path frontiers for D = 0, 1, 2, 3, 4, 5 drawn in turn, each frontier
  as a dot on its furthest-reaching point per diagonal, snapping to (7,6) at D = 5.
- Visual idea: the algorithm doesn't fill the grid — it only ever touches one dot per diagonal per
  round, and each round's dot is built from extending last round's dot by one move plus a free
  diagonal "snake."
- On screen: diagonals k = -5..5 as faint vertical guide lines; one highlighted dot per diagonal
  per D-round; a round's dots appear together, then the next round's dots are drawn extending from
  them.
- Beat: D = 0's single dot at the free snake's end, then D = 1's two dots, growing outward, ending
  at D = 5 with a dot landing exactly on (7,6).
- Final frame: the whole frontier history overlaid, with the D = 5 path from (0,0) to (7,6) traced
  in `caramel`, answering step 2's prediction.
- Surprising number: the algorithm only ever computed O(ND) = O(13 × 5) = 65 dot-updates total to
  solve this, far fewer than the 7×6 = 42... (note: for this tiny example full-table and frontier
  cost are close; the real surprise, stated explicitly in narration, is the *shape* of the
  trade-off: O(ND) wins by orders of magnitude once N is large and D stays small, which
  `examples.py` demonstrates on a bigger synthetic pair, not this illustrative one).
- Takeaway: "Each round only extends last round's furthest points — it's a frontier, not a table."

### Step 5 — PredictGitDefault (second prediction)
- `fig`: three algorithm name cards — "Myers (greedy)", "patience", "histogram" — beside a terminal
  prompt reading `git diff`.
- Question: which of these three does `git diff` actually run when you type it with no flags?
- Options: Myers/greedy (correct — confirmed directly from git-scm.com's own docs), patience,
  histogram; wrong options tempt because patience and histogram are the ones usually praised for
  *readability*, so it's natural to assume one of them must be the default.
- Beat: the three cards sit still; the terminal prompt's cursor blinks once before the reveal.
- Takeaway: "Readable isn't always the default. Git's default optimizes for speed and a minimal
  script, not for human-friendly hunks."

### Step 6 — WhyGreedy
- `fig`: the outer-loop pseudocode from the paper (`For D ← 0 to M+N; For k ← -D to D step 2; ...`)
  typed out line by line (kit `Decode`), beside the same edit graph from step 4 now shown fully
  solved.
- Visual idea: naming explicitly *why* this loop structure is what makes the algorithm
  output-sensitive: it stops at the very first D that reaches (N,M), so the work done is
  proportional to the true edit distance, not to N or M alone.
- On screen: pseudocode lines decode top to bottom; each line's corresponding action highlights on
  the graph (the D-loop highlights a full frontier round, the k-loop highlights one diagonal).
- Final frame: full pseudocode with the graph's solved frontier beside it, caption stating the
  O(ND) bound.
- Takeaway: "Stop at the first D that works — that's the whole trick behind O(ND)."

### Step 7 — PatienceMotivation
- `fig`: return to step 1's two code snippets; this time it's annotated with *why* the tangled
  diff happened — curly braces and blank lines recur in both files, so a plain LCS/Myers match can
  legally pair up the wrong ones.
- Visual idea: show the specific wrong match (two unrelated closing braces linked) beside what a
  sensible human match would be, side by side.
- On screen: the step-1 tangle redrawn with the single worst connector highlighted in `cherryText`;
  beside it, a second, untangled version with the same two files matched on their unique lines
  only.
- Beat: the bad connector flashes, then fades as the clean version draws in.
- Takeaway: "A diff can be mathematically minimal and still wrong about which lines moved."

### Step 8 — PatienceAlgorithm
- `fig`: the four-step patience diff recipe laid out as a numbered strip: (1) match from the
  start, (2) match from the end, (3) find once-only lines on both sides and order-match them, (4)
  recurse between anchors.
- Visual idea: steps 1–2 trim the easy matching ends; step 3 is the real engine, and it is framed
  explicitly as a longest-increasing-subsequence problem on the positions of the once-only lines —
  the exact bridge to next topic.
- On screen: the two files' lines as two columns of boxes; steps 1–2 grey out matched prefix/suffix
  boxes; step 3 highlights the once-only lines and draws the increasing-position chain between
  them in `caramel`; step 4 shows one recursive call opening on the remaining gap.
- Final frame: full four-step recipe with the LIS chain highlighted, caption naming next topic by
  name (longest increasing subsequence).
- Takeaway: "Patience diff's hard step is a longest-increasing-subsequence problem in disguise."

### Step 9 — Recap
- `fig`: a four-card recap strip: edit graph, Myers' frontier (git's default), patience's anchor
  step, histogram's extension.
- On screen: each card flips in with a one-line label matching its takeaway.
- Final frame: all four cards, with an arrow from the patience card toward an "LIS" card bridging
  to next topic.
- Caption point: one grid, one frontier, two different ideas of what a "good" diff means.

## Narrator's line of thought (beyond the caption, per step)
1. Names the specific failure before any algorithm — "minimal" and "readable" are different goals,
   and the rest of the reel is about that gap.
2. Asks the viewer to commit to a guess before showing any machinery — primes the "edit distance"
   intuition from the previous topic, this time on a diff-shaped example.
3. Draws the line from the previous topic's table straight into this one: "you've already built
   this grid; today it is a graph, not a table, and it has a name — the edit graph."
4. Narrates the frontier's *shape* of growth, not just its final answer — emphasizes "last round's
   dot, plus one move, plus everything free after it" as the entire mechanism, and flags explicitly
   that O(ND) wins big when N is large and D stays small, which is the common real-world case.
5. Calls out the common misconception directly before revealing: readability and minimality are not
   the same optimization target, so assuming the "nicer" algorithm is the default is a trap.
6. Connects the loop structure's literal stopping condition to the complexity bound, so the bound
   isn't just stated but shown to follow from the code.
7. Returns to the hook and explains, in plain language, why a technically-correct diff can mislead
   a human reviewer — "the algorithm doesn't know what a function is, only what a line is."
8. States explicitly that the patience recipe's step 3 is a search for an increasing subsequence —
   naming the next topic as where that search gets its own efficient algorithm.
9. Closes the loop: this reel started from "what makes a diff good," and showed two valid, very
   different answers, both still in daily use.

## Post-notes headings
- **outcomes**: restate the four learning outcomes.
- **internals**: Myers' D-path formalism in more depth — the snake/greedy-extension step written
  out algebraically, and why D-paths must end on diagonal k ≡ D (mod 2).
- **lab**: run `examples.py`'s synthetic large-N/small-D pair and show the O(ND) win numerically;
  run the curly-brace example through Python's real difflib and a hand-built patience matcher side
  by side.
- **production**: Git's actual algorithm choices in practice — `--diff-algorithm` flag, and why
  some teams default repos to `patience` or `histogram` for review readability despite the speed
  cost.
- **frontier**: histogram diff's refinement over patience (low-occurrence, not just unique, lines)
  and where xdiff/libxdiff sit relative to this family.
- **next**: hands off to `dsa.longest-increasing-subsequence`.

## Examples to execute (`examples.py`)
- `edit_graph_diagonals(a, b)`: returns the set of match points for A = abcabba, B = cbabac;
  asserted against the paper's own Figure 1.
- `myers_d(a, b)`: a direct implementation of the D-path/furthest-reaching algorithm (not the
  bit-vector one from last topic); asserted to return D = 5 for A/B, and to agree with a brute-force
  edit distance on several random pairs.
- `myers_frontier_trace(a, b)`: returns the furthest-reaching point per diagonal per round, for the
  step-4 animation's exact numbers.
- A synthetic "two 2,000-character strings differing in 6 positions" pair: assert `myers_d` work
  (dots touched) is far smaller than N×M, to numerically back the O(ND) claim without relying on
  wall-clock timing.
- `patience_anchor_pairs(lines_a, lines_b)`: the once-only-line LIS anchor matcher, asserted
  against the hand-built `foo`/`bar`/`extra` snippet to show its anchors can never include a
  closing-brace line (braces repeat 3× and are excluded by the once-only filter), while
  `naive_lcs_crosses_braces` confirms a plain textbook LCS backtrack on the same snippet *does*
  cross-match `foo`'s closing brace onto an unrelated function's closing brace.

## Bridge and handoff
- **Bridge** (from `dsa.edit-distance-lcs`): topic 76 built the DP table and traced one path
  through it by hand; this topic redraws that exact table as a graph and asks a sharper question —
  not just "what's the shortest path" but "what's the *fastest way* to find it, and is the shortest
  path always the most useful one?"
- **Handoff** (to `dsa.longest-increasing-subsequence`): patience diff's anchor step is a longest
  increasing subsequence problem on matched-line positions; next topic gives that problem its own
  O(n log n) algorithm via patience piles — the same "patience" idea, one level down.

## Concept ledger
- `introduces`: `edit-graph-dag`, `myers-furthest-reaching-frontier`, `patience-diff-anchoring`
- `uses`: `dp-state-transition` (dsa.dp-state-design), `shortest-path-dag` (if introduced earlier;
  else treated as a new primitive here and cited back to the DAG framing in this topic itself),
  `greedy-design-paradigm` (dsa.greedy-paradigm, ch21)
- `declared`: `longest-increasing-subsequence` (forward-declared, built next topic)

## Claims list (source for each)
1. The edit graph is a DAG with horizontal/vertical/diagonal edges, diagonal exactly at match
   points — Myers 1986, SOURCES.md quote 2.
2. LCS and shortest edit script are dual, both reduce to a shortest path in the edit graph — Myers
   1986, SOURCES.md quote 1/4.
3. A D-path has exactly D non-diagonal edges and ends on diagonal k ≡ D (mod 2) — Myers 1986,
   SOURCES.md quote 5 (D-path/furthest-reaching definitions).
4. Furthest-reaching D-paths are built by greedily extending furthest-reaching (D-1)-paths — Myers
   1986, SOURCES.md quote 6.
5. The outer loop tries D = 0..M+N and stops at the first D reaching (N,M) — Myers 1986, SOURCES.md
   quote 7 (pseudocode).
6. `git diff`'s actual current default is the basic greedy (Myers-style) algorithm — git-scm.com
   docs, SOURCES.md.
7. Patience diff's four-step recipe (match start, match end, LCS on once-only lines, recurse) —
   Bram Cohen 2010, SOURCES.md.
8. Patience diff's motivation: plain LCS-based diffs can match incidental repeated tokens across
   unrelated functions — Bram Cohen 2010, SOURCES.md.
9. Histogram diff extends patience diff to support low-occurrence (not just unique) common elements
   — git-scm.com docs, SOURCES.md.

## Progress
- Research done (SOURCES.md, coverage.json → expert, committed as "WIP ...: research done").
- Content plan (this file) written next.
- Shipped live.

## Changes from the chapter plan
- `introduces`/`uses` were built with different concept-id spellings than `CHAPTER.md`'s own entry
  for this topic (`edit-graph-dag`/`myers-furthest-reaching-frontier`/`patience-diff-anchoring`
  instead of the plan's `edit-graph-shortest-path`/`myers-diff`/`patience-diff`, and
  `histogram-diff` was not introduced as its own concept id at all — it's covered as content on the
  Recap step and in post-notes' "At the frontier" section, but not registered as a concept). This
  topic is already live and its registry entry is locked; editing a live registry entry needs the
  owner's `Unlock:` line, which this session can't write on its own behalf. Flagging it here rather
  than self-approving the change. Topic 78 (`dsa.longest-increasing-subsequence`) should declare
  `uses: ['patience-diff-anchoring']` (this topic's actual id) rather than the chapter plan's
  `patience-diff`, and should `introduce` `longest-increasing-subsequence` itself as planned — the
  `declared` forward-reference on this topic's own entry already uses that exact id, so that part
  lines up correctly. The owner can rename this topic's concept ids to match `CHAPTER.md` exactly
  with an `Unlock: dsa.diff-algorithms-myers-patience` commit whenever convenient; it's a pure
  rename with no content change.
