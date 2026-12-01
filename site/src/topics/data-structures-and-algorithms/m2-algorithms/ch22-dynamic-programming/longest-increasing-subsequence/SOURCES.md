# Sources: dsa.longest-increasing-subsequence

## Longest increasing subsequence (cp-algorithms.com)
URL: https://cp-algorithms.com/dynamic_programming/longest_increasing_subsequence.html
Version: current (accessed 2026-12-01)

> We will use the dynamic programming array $d[0 \dots n]$. This time $d[l]$ doesn't correspond to the element $a[i]$ or to a prefix of the array. $d[l]$ will be the smallest element at which an increasing subsequence of length $l$ ends.

> There is a longest increasing sequence of length $l - 1$ that we can extend with the number $a[i]$, exactly if $d[l-1] < a[i]$.

> We now make two important observations. The array $d$ will always be sorted: $d[l-1] < d[l]$ for all $l = 1 \dots n$.

> The element $a[i]$ will only update at most one value $d[l]$. This follows immediately from the above implementation. There can only be one place in the array with $d[l-1] < a[i] < d[l]$.

> Thus we can find this element in the array $d[]$ using binary search in $O(\log n)$. In fact we can simply look in the array $d[]$ for the first number that is strictly greater than $a[i]$, and we try to update this element in the same way as the above implementation.

> This gives us the improved $O(n \log n)$ implementation, which differs from the one above only in how the position is found:

> However, we can restore the subsequence in a more memory-efficient way, using only a single auxiliary array $p[0 \dots n-1]$, recorded as a by-product of the binary search that the algorithm already performs. We let $p[i]$ be the position in $d[]$ at which $a[i]$ ends up, so that the longest increasing subsequence ending in $a[i]$ has length $p[i] + 1$.

> Now suppose the length of the LIS is $L$, and let us iterate over $a[]$ backwards, picking the last element with $p[i] = L - 1$, then the last element before it with $p[i] = L - 2$, and so on down to $p[i] = 0$. Every element picked this way is a valid predecessor of the previously picked one.

> Collecting the elements this way and reversing them at the end gives us a longest increasing subsequence.

Contents (item by item, for the coverage map):
- The O(n²) warm-up DP: d[l] redefined as "the smallest tail value of any increasing subsequence of length l found so far," not indexed by position in the array.
- The key structural facts that make binary search valid: d[] stays sorted at every step, and each new element updates at most one position in d[] (the first position whose value it's smaller than).
- The O(n log n) algorithm itself: binary-search (lower_bound) for that one position per element, giving a logarithmic update per element.
- The memory-efficient reconstruction technique: a single auxiliary array p[i] recording, as a by-product of each element's own binary search, the position in d[] it landed on — then walking the original array backward picking p[i] = L-1, L-2, ..., 0 to recover one actual subsequence, not just its length.
- The explicit correctness argument for why picking decreasing p[i] values backward always yields valid, strictly increasing predecessors.

## Longest increasing subsequence (Wikipedia)
URL: https://en.wikipedia.org/wiki/Longest_increasing_subsequence
Version: current (accessed 2026-12-01)

> In computer science, the longest increasing subsequence problem aims to find a subsequence of a given sequence in which the subsequence's elements are sorted in an ascending order and in which the subsequence is as long as possible.

> The longest increasing subsequence problem is solvable in time O(nlog⁡n), where n denotes the length of the input sequence.

> The algorithm outlined below solves the longest increasing subsequence problem efficiently with arrays and binary searching. It processes the sequence elements in order, maintaining the longest increasing subsequence found so far.

> P[k] — stores the index of the predecessor of X[k] in the longest increasing subsequence ending at X[k].

> Note that, at any point in the algorithm, the sequence X[M[1]],X[M[2]],…,X[M[L]] is increasing. For, if there is an increasing subsequence of length l≥2 ending at X[M[l]], then there is also a subsequence of length l−1 ending at a smaller value: namely the one ending at X[P[M[l]]]. Thus, we may do binary searches in this sequence in logarithmic time.

> Aldous, David; Diaconis, Persi (1999), "Longest increasing subsequences: from patience sorting to the Baik–Deift–Johansson theorem", Bulletin of the American Mathematical Society, 36 (4): 413–432, doi:10.1090/S0273-0979-99-00796-X.

Contents (item by item):
- The problem statement itself and the worked binary-Van-der-Corput-sequence example (length-six LIS out of sixteen terms, with multiple equally-long solutions named explicitly).
- The stated O(n log n) headline bound, cited to Aldous & Diaconis (1999) and Robinson–Schensted/Young-tableau theory — confirming the same complexity class independently of the cp-algorithms derivation, and naming "patience sorting" (in that citation's own title) as the historical name for this algorithm family, even though Wikipedia's own body text never uses the term directly.
- The M[l]/P[k] index-based algorithm variant: M[l] tracks the index (not value) of the smallest-ending-value subsequence of length l; P[k] tracks each element's predecessor index directly, giving reconstruction via a simple backward walk through P.
- The explicit proof sketch for why X[M[1..L]] stays increasing at every step, which is what licenses the binary search.
- The relation to the longest common subsequence problem (LIS of S is the LCS of S and sorted(S)) and to permutation-graph clique/independent-set problems — useful out-of-scope context, not part of this topic's own build.

## Patience Diff Advantages (Bram Cohen, 2010)
URL: https://bramcohen.livejournal.com/73318.html
Version: LiveJournal post, March 30, 2010 (reused from topic 77, same URL and quotes)

> Find all lines which occur exactly once on both sides, then do longest common subsequence on those lines, matching them up.

Contents (item by item, this topic's own use of it):
- The single sentence that is this topic's actual bridge target: patience diff's anchor step reduces to running an ordering algorithm (stated there as "longest common subsequence" on matched positions, which topic 77 itself reframed as a longest-increasing-subsequence problem on those positions) — confirming, from patience diff's own original source, that this exact algorithm is the one patience diff leans on.
