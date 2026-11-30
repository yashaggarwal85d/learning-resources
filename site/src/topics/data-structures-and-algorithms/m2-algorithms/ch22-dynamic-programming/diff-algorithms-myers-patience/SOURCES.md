# Sources: dsa.diff-algorithms-myers-patience

## An O(ND) Difference Algorithm and Its Variations (Myers, 1986)
URL: https://publications.mpi-cbg.de/Myers_1986_6330.pdf
Version: *Algorithmica* 1(2), 1986, pp. 251–266

> The problems of finding a longest common subsequence of two sequences A and B and a shortest edit script for transforming A into B have long been known to be dual problems. In this paper, they are shown to be equivalent to finding a shortest/longest path in an edit graph. Using this perspective, a simple O(ND) time and space algorithm is developed where N is the sum of the lengths of A and B and D is the size of the minimum edit script for A and B.

> In this paper an O(ND) time algorithm is presented. Our algorithm is simple and based on an intuitive edit graph formalism. Unlike others it employs the ‘‘greedy’’ design paradigm and exposes the relationship of the longest common subsequence problem to the single-source shortest path problem.

> The basic O(ND) algorithm served as the basis for a new implementation of the UNIX diff program [15].

> Let A = a 1 a 2 . . . a N and B = b 1 b 2 . . . b M be sequences of length N and M respectively. The edit graph for A and B has a vertex at each point in the grid (x,y), x∈[0,N] and y∈[0,M]. The vertices of the edit graph are connected by horizontal, vertical, and diagonal directed edges to form a directed acyclic graph.

> If a x = b y then there is a diagonal

> edge connecting vertex (x−1,y−1) to vertex (x,y). The points (x,y) for which a x = b y are called match points.

> Figure 1 depicts the edit graph for the sequences A = abcabba and B = cbabac.

> The LCS/SES problem is equivalent to finding a minimum-cost path from (0,0) to (N,M) in the weighted edit graph and is thus a special instance of the single-source shortest path problem.

> The problem of finding a shortest edit script reduces to finding a path from (0,0) to (N,M) with the fewest number of horizontal and vertical edges. Let a D-path be a path starting at (0,0) that has exactly D non-diagonal edges.

> A D-path is furthest reaching in diagonal k if and only if it is one of the D-paths ending on diagonal k whose end point has the greatest possible row (column) number of all such paths.

> furthest reaching D-paths are obtained by greedily extending furthest reaching (D − 1)-paths.

> For D ← 0 to M+N Do
For k ← −D to D in steps of 2 Do
Find the endpoint of the furthest reaching D-path in diagonal k.
If (N,M) is the endpoint Then
The D-path is an optimal solution.
Stop

Contents (item by item, for the coverage map):
- The dual framing: LCS and shortest edit script are the same problem, both equivalent to a shortest path in the edit graph.
- The edit graph itself: a DAG on the grid (x,y), horizontal/vertical edges always present, a diagonal edge exactly where the two sequences match at that position.
- The worked example (A = abcabba, B = cbabac) used throughout the paper's own Figure 1 — reused verbatim as this topic's running example.
- The D-path / furthest-reaching-diagonal formalism: a D-path has exactly D non-diagonal edges; it must end on diagonal k ≡ D (mod 2); the furthest-reaching D-path on diagonal k extends the furthest-reaching (D−1)-path on an adjacent diagonal by one non-diagonal edge plus the longest possible free "snake" of diagonal edges.
- The algorithm's outer loop: try D = 0, 1, 2, … in order, and for each D examine every reachable diagonal; stop at the first D that reaches (N,M) — this is what makes it O(ND) and a greedy, BFS-like frontier expansion rather than filling a full table.
- The headline complexity O(ND) time and space, and why it specifically outperforms Hirschberg's output-sensitive algorithms when D (the amount of actual difference) is small, which is the common case for diffing real files.

## Patience Diff Advantages (Bram Cohen, 2010)
URL: https://bramcohen.livejournal.com/73318.html
Version: LiveJournal post, March 30, 2010

> There's no coherent explanation of what the advantages of Patience Diff are, so I'll explain now.

> Find all lines which occur exactly once on both sides, then do longest common subsequence on those lines, matching them up.

> Another advantage of patience diff is that it frequently doesn't match lines which just plain shouldn't match.

> there will be a tendency for an LCS based diff algorithm to match up all of the curly brackets instead of the functions

> it's simple and understandable that it can be modified and extended reasonably

Contents (item by item):
- The algorithm's own four-step outline: match identical lines from the start, match identical lines from the end, find lines occurring exactly once on both sides and run LCS on just those, then recurse the first two steps on each section between matched anchors.
- The stated motivation: plain LCS-based diffs can match up incidental repeated tokens (closing braces, blank lines) across unrelated functions, producing a diff that's technically minimal but humanly confusing.
- The curly-brace example: moving one function and adding another can make an LCS diff match the wrong braces to each other, scrambling which lines read as "added" versus "moved."
- The claim that patience diff's simplicity (unlike LCS's low-level complexity) makes it easy to reason about and extend, which is itself presented as an advantage distinct from readability.

## git-diff Documentation (git-scm.com)
URL: https://git-scm.com/docs/git-diff
Version: current (accessed 2026-11-30)

> Choose a diff algorithm. The variants are as follows:

> The basic greedy diff algorithm. Currently, this is the default.

> Use "patience diff" algorithm when generating patches.

> This algorithm extends the patience algorithm to "support low-occurrence common elements".

> Generate a diff using the "patience diff" algorithm.

> Generate a diff using the "histogram diff" algorithm.

Contents (item by item):
- The `--diff-algorithm` option's four named variants: `default`/`myers` (the basic greedy algorithm, stated as Git's current default), `minimal` (spends extra time for a provably smallest diff), `patience`, and `histogram`.
- Histogram diff described explicitly as an extension of patience diff, aimed at handling lines that occur a small number of times (not just exactly once) on both sides.
- Confirmation, from Git's own documentation, that the Myers-style greedy algorithm is Git's actual current default — the fact this topic's syllabus line names directly ("Git's default").
