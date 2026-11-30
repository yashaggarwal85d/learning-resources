<section data-section="outcomes">

## After this topic you can

- Redraw a DP edit-distance table as its edit graph, and name why diagonal edges are free.
- Trace Myers' D-path frontier by hand, and explain why stopping at the first D that reaches the
  far corner is what makes the cost O(ND).
- State that `git diff`'s actual default is this greedy algorithm, not patience or histogram.
- Explain what patience diff anchors on, why that avoids the curly-brace mismatch, and name
  histogram diff as patience's extension to lines that are merely rare, not just unique.

</section>

<section data-section="internals">

## Into the internals

### Why a D-path's diagonal parity is forced, not assumed

A diagonal is the value k = x − y. A diagonal (match) edge leaves k unchanged; a horizontal
(delete) or vertical (insert) edge shifts k by exactly one. Starting at (0,0), where k = 0, after
exactly D non-diagonal edges, k's parity must match D's — this falls straight out of the edge
definitions, not out of anything specific to this pair of strings. It's why the algorithm only
ever checks every other diagonal at each round, halving the work it would otherwise do.

### Furthest-reaching, not "any" D-path

The algorithm doesn't track every D-path — only the single furthest-reaching one per diagonal.
That's enough, because Myers proves any furthest-reaching (D+1)-path decomposes into a
furthest-reaching D-path on an adjacent diagonal, one move, and a free snake. A non-furthest-
reaching D-path could never be part of an optimal extension, so there's no reason to track it.

</section>

<section data-section="lab">

## In the lab

Run `examples.py`. It builds the edit graph for Myers' own worked example, confirms the frontier
algorithm's D against an independent LCS-based calculation, and reconstructs an actual path with
exactly that many non-diagonal edges. It then builds a synthetic six-hundred-character pair
differing in six positions and shows the frontier algorithm touches a small fraction of the cells
a full Wagner–Fischer table would need — the O(ND) advantage, made concrete rather than asserted.
Finally, it builds the `foo`/`bar`/`extra` snippet (`bar` moved ahead of `foo`, `extra` added) and
shows a plain LCS backtrack really does cross-match `foo`'s closing brace onto `extra`'s, while
patience's once-only-line anchors — which exclude every brace, since each one repeats — never can.

</section>

<section data-section="production">

## In production

Git's `--diff-algorithm` flag exposes all three: `myers` (the default, fastest, most "minimal"),
`patience`, and `histogram`. Some teams set `diff.algorithm = histogram` repository-wide, trading
a little speed for hunks that read more like what a human actually changed — a real, common
production choice, not a theoretical alternative. Cohen's own point about patience diff is that
its simplicity is itself a production advantage distinct from readability: a short, recursive
four-step recipe is easier to extend and debug than an LCS implementation's lower-level machinery.

</section>

<section data-section="frontier">

## At the frontier

Histogram diff, Git's own newest default candidate for many projects, extends patience diff's
"exactly once" anchor rule to lines that are merely low-occurrence — a handful of times, not
strictly one — which matters for files with repeated but not-unique structural lines (a recurring
log format, a table of near-duplicate rows). It keeps patience's core idea — anchor on what's rare
enough to be trustworthy — while widening which lines qualify as anchors.

</section>

<section data-section="next">

## Where this goes next

Patience diff's anchor step searches for the longest increasing subsequence of matched-line
positions. The next topic gives that exact search its own O(n log n) algorithm, built on patience
piles — the same "patience" idea, one level down, now as the main character instead of a step
inside a bigger algorithm.

</section>
