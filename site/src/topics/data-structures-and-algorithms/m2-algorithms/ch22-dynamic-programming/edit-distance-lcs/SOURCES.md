# Sources: dsa.edit-distance-lcs

## A Linear Space Algorithm for Computing Maximal Common Subsequences (Hirschberg, 1975)
URL: https://ics.uci.edu/~dhirschb/pubs/p341-hirschberg.pdf
Version: *Communications of the ACM* 18(6), June 1975, pp. 341–343 (Hirschberg's own hosted copy)

> The problem of finding a longest common subsequence of two strings has been solved in quadratic time and space. An algorithm is presented which will solve this problem in quadratic time and in linear space.

> In Algorithm A, the derivation of row i of matrix L (L(i, 1), L(i,'2), . . . , L(i, n)) requires only row i -- 1 of matrix L. Thus, a slight modification yields Algorithm B, which accepts as input strings Aim and B1, and produces as output vector L L where L L ( j ) will have the value L(m, j).

> We now apply the above theorem recursively to divide a given problem into two smaller problems until we obtain a trivial subproblem.

> Define M(i) = max {L(i, j) + L*(i, j)}.

> THEOREM. For 0 < i < m, M(i) = L(m, n).

> A l g o r i t h m C can be modified to find the edit distance between two strings (as defined in [3]).

> D(m, n) = min {D(i, j) -q- D*(i, j)}.

> As in Algorithm A, the if statement in Algorithm B is executed exactly mn times. Input and output arrays require m + n + (n + 1) locations. Local storage requires 2(n -I- 1) locations. Thus Algorithm B requires O(mn) time and O ( m + n) space.

> There are 2m - 1 calls to A L G C

Contents (item by item, for the coverage map):
- Algorithm A: the ordinary O(mn)-time, O(mn)-space table for longest common subsequence length.
- Algorithm B: the same recurrence computed with only the last two rows kept, O(mn) time, O(m+n) space, losing the ability to reconstruct the sequence.
- The theorem (M(i) = L(m,n) for any split row i): a forward half-table L and a backward half-table L* always agree on a column that lies on an optimal alignment, which is what makes a space-efficient split possible at all.
- Algorithm C: recursively finds that column with two Algorithm-B passes (one forward, one backward), splits the problem there, and recurses on each half — O(mn) time (shown by a recurrence on the split sizes), O(m+n) space, and only 2m-1 total calls.
- The closing paragraph: the same halving trick applies directly to edit distance (minimize D instead of maximize L), not just to longest common subsequence.

## A Fast Bit-Vector Algorithm for Approximate String Matching Based on Dynamic Programming (Myers, 1999)
URL: http://www.gersteinlab.org/courses/452/09-spring/pdf/Myers.pdf
Version: *Journal of the ACM* 46(3), May 1999, pp. 395–415

> The approximate string matching problem is to find all locations at which a query of length m matches a substring of a text of length n with k-or-fewer differences.

> Here we present an algorithm of comparable simplicity that requires only O(nm/w) time by virtue of computing a bit representation of the relocatable dynamic programming matrix for the problem. Thus, the algorithm's performance is independent of k, and it is found to be more efficient than the previous results for many choices of k and small m.

> The first algorithm addressing exactly this

> problem is attributable to Sellers [1980] although one might claim that it was effectively solved by earlier work on string comparison (e.g., Wagner and Fischer [1974]). Sellers algorithm requires O(mn) time where m is the length of the query and n is the length of the text.

> Our method uses bit-vectors in a different way, namely, to encode the list of m (arithmetic) differences between successive entries in a column of the dynamic programming matrix.

> In C, the operation u is bitwise-or, & is bitwise-and, ˆ is bitwise-xor, ˜ is prefix-unary bitwise-not, and ,,1 is suffix-unary shift-left-byone.

> Thus, we can, for example, express the computation of all of Ph j as 'Ph 5 Mv u ˜ (Xh u Pv)' and the computation of all of Mv j as 'Mv 5 (Ph ,,5 1) & Xv'.

Contents (item by item):
- The problem statement: approximate matching with k-or-fewer differences, measured against the size of a machine word w.
- Prior results summarized: Sellers' O(mn), Ukkonen's O(kn) expected, Landau–Vishkin's O(kn) worst-case, the 4-Russians table-lookup approach, and the earlier bit-vector line (Baeza-Yates/Gonnet, Wu/Manber, Wright).
- The core idea: pack one column's vertical deltas (+1/0/−1 relative to the cell above) into two bit-vectors (Pv, Mv) instead of a table of small integers, so a whole column updates with a handful of word-wide bitwise operations.
- The explicit C-operator formulas for a column update (Ph, Mv in terms of Xv, Xh, Pv, Mv, bitwise or/and/xor/not/shift) — the literal engineering mechanism, verified by reading the formulas themselves (independently reproduced and checked against brute-force edit distance in `examples.py`).
- The headline complexity: O(nm/w), independent of k — the thing that makes it the "engineering answer" the syllabus line asks for, distinct from Wagner–Fischer's asymptotically-identical-looking O(nm).

## Edit distance (Wikipedia)
URL: https://en.wikipedia.org/wiki/Edit_distance
Version: accessed 2026-11-30

> The straightforward, recursive way of evaluating this recurrence takes exponential time. Therefore, it is usually computed using a dynamic programming algorithm that is commonly credited to Wagner and Fischer,[7] although it has a history of multiple invention.[2][3]

> After completion of the Wagner–Fischer algorithm, a minimal sequence of edit operations can be read off as a backtrace of the operations used during the dynamic programming algorithm starting at dmn.

> Improving on the Wagner–Fisher algorithm described above, Ukkonen describes several variants,[10] one of which takes two strings and a maximum edit distance s, and returns min(s, d). It achieves this by only computing and storing a part of the dynamic programming table around its diagonal. This algorithm takes time O(s×min(m,n)), where m and n are the lengths of the strings.

Contents (item by item):
- The Wagner–Fischer DP and its traceback for the actual edit script.
- Ukkonen's banded variant: only the diagonal band of width related to s is computed/stored, giving O(s·min(m,n)) time instead of O(mn) when the answer is known to be small.
- A reference list naming Wagner & Fischer 1974 directly, confirming the paper this topic cites as a primary source is the one the field itself credits.

## Levenshtein distance (Wikipedia)
URL: https://en.wikipedia.org/wiki/Levenshtein_distance
Version: accessed 2026-11-30

> For two strings, it is the minimum number of single-symbol edits—insertions, deletions, or substitutions—required to transform one string into the other. Each edit has unit cost in the classical definition.

> The standard dynamic-programming algorithm stores the distances between prefixes of the two input strings. It is commonly associated with Wagner and Fischer's 1974 formulation of the string-to-string correction problem.

> d[i, j] := minimum( d[i-1, j] + 1, // deletion of s[i] d[i, j-1] + 1, // insertion of t[j] d[i-1, j-1] + substitutionCost // match or substitution )

> The full matrix takes $ \Theta (mn) $ time and $ \Theta (mn) $ space.

> If only the numerical distance is required, each row depends only on the previous row and the current row. By storing the shorter dimension as the row width, the working memory can therefore be reduced to $ O(\min(m,n)) $.

> If an optimal edit script is also required, it can be recovered by tracing predecessors through the full matrix. There may be several distinct optimal scripts with the same distance. Divide-and-conquer techniques based on Hirschberg's algorithm can recover an optimal alignment using linear space.

> When the true edit distance $ s $ is small compared with the input lengths, an exact algorithm need not evaluate the entire dynamic-programming matrix. Ukkonen developed exact threshold and distance-sensitive algorithms whose running time depends on $ s $. One of the algorithms in his 1985 paper runs in $ O(s\min(m,n)) $ time; for the unit-cost case, the distance alone can be obtained with space $ O(\min(s,m,n)) $.

> These are exact algorithms: the word "approximate" in approximate string matching refers to allowing differences between strings, not to approximating the numerical edit distance.

Contents (item by item):
- The exact recurrence (deletion/insertion/match-or-substitute, min of three) and base cases d[i,0]=i, d[0,j]=j.
- Time/space of the full table: Θ(mn)/Θ(mn).
- The two-row reduction (O(min(m,n)) space) for the distance alone, and that it loses the edit script.
- Hirschberg's divide-and-conquer as the fix that keeps linear space while still recovering the script.
- Ukkonen's banded/distance-sensitive algorithm and its O(s·min(m,n)) time bound, with the explicit warning that "approximate" here means approximate matching, not an approximated distance — the exact distance bound still holds.
