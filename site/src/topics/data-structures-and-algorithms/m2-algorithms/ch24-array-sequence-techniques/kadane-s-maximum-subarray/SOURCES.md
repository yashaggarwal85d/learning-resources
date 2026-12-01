## Source: GeeksforGeeks — Maximum Subarray Sum - Kadane's Algorithm

URL: https://www.geeksforgeeks.org/dsa/largest-sum-contiguous-subarray/
Fetched: 2026-12-01 → `sources/gfg-kadane.txt`

Quotes:

> Given an integer array arr[], find the subarray (containing at least one element) which has the
> maximum possible sum, and return that sum. A subarray is a continuous part of an array.

> Input: arr[] = [2, 3, -8, 7, -1, 2, 3]
> Output: 11
> Explanation: The subarray [7, -1, 2, 3] has the largest sum 11.

> The idea of Kadane's algorithm is to traverse over the array from left to right and for each
> element, find the maximum sum among all subarrays ending at that element. The result will be the
> maximum of all these values.

> To calculate the maximum sum of subarray ending at current element, say maxEnding, we can use the
> maximum sum ending at the previous element.
> So for any element, we have two choices:
> Choice 1: Extend the maximum sum subarray ending at the previous element by adding the current
> element to it. If the maximum subarray sum ending at the previous index is positive, then it is
> always better to extend the subarray.
> Choice 2: Start a new subarray starting from the current element. If the maximum subarray sum
> ending at the previous index is negative, it is always better to start a new subarray from the
> current element.
> This means that maxEnding at index i = max(maxEnding at index (i - 1) + arr[i], arr[i]) and the
> maximum value of maxEnding at any index will be our answer.

Items for the coverage map:
- the problem statement (maximum-sum contiguous subarray)
- the worked instance `arr = [2, 3, -8, 7, -1, 2, 3]` → 11, from `[7, -1, 2, 3]`
- the two-choice DP recurrence: `maxEnding[i] = max(maxEnding[i-1] + arr[i], arr[i])`

## Source: Algorithms for Competitive Programming (cp-algorithms.com) — Search the subsegment with the maximum/minimum sum

URL: https://cp-algorithms.com/others/maximum_average_segment.html
Fetched: 2026-12-01 → `sources/cpalgo-max-avg.txt`

Quotes:

> This algorithm was proposed by Jay Kadane in 1984.

> The algorithm itself is as follows. Let's go through the array and accumulate the current partial
> sum in some variable $s$. If at some point $s$ is negative, we just assign $s=0$. It is argued
> that the maximum all the values that the variable $s$ is assigned to during the algorithm will be
> the answer to the problem.

> Consider the first index when the sum of $s$ becomes negative. This means that starting with a
> zero partial sum, we eventually obtain a negative partial sum — so this whole prefix of the
> array, as well as any suffix, has a negative sum. Therefore, this subarray never contributes to
> the partial sum of any subarray of which it is a prefix, and can simply be dropped.

> The problem described in this article is naturally generalized to large dimensions. For example,
> in a two-dimensional case, it turns into a search for such a submatrix $[l_1 \ldots r_1, l_2
> \ldots r_2]$ of a given matrix, which has the maximum sum of numbers in it.
> Using the solution for the one-dimensional case, it is easy to obtain a solution in $O(n^3)$ for
> the two-dimensions case: we iterate over all possible values of $l_1$ and $r_1$, and calculate
> the sums from $l_1$ to $r_1$ in each row of the matrix. Now we have the one-dimensional problem of
> finding the indices $l_2$ and $r_2$ in this array, which can already be solved in linear time.

Items for the coverage map:
- Kadane's attribution: Jay Kadane, 1984
- the reset-to-zero formulation of the same algorithm (`sum = max(sum, 0)` after adding), and its
  correctness argument (a prefix that drives the running sum negative never helps any subarray it
  prefixes)
- the 2D generalization: iterate over all row-range pairs, collapse each to a 1D array of
  column sums, run the 1D algorithm on that collapsed array — O(n³) for an n×n matrix

## Source: GeeksforGeeks — Maximum Circular Subarray Sum

URL: https://www.geeksforgeeks.org/dsa/maximum-contiguous-circular-sum/
Fetched: 2026-12-01 → `sources/gfg-circular.txt`

Quotes:

> Input: arr[] = [8, -8, 9, -9, 10, -11, 12]
> Output: 22

> The maximum sum of a circular subarray can be defined as the total sum of the array minus the sum
> of a subarray in the middle. So, to maximize the circular subarray sum, we need to minimize the
> subarray sum.
> Maximum Circular Subarray Sum = Total Sum - Minimum Subarray Sum.

> If the minimum subarray sum equals the total sum of the array, we return the normal maximum
> subarray sum, because if all elements are negative, the circular sum would be zero, but the
> answer will be negative only.

Items for the coverage map:
- the worked instance `arr = [8, -8, 9, -9, 10, -11, 12]` → 22 (circular)
- the reduction formula: circular max = total sum − (ordinary) minimum subarray sum
- the all-negative edge case: when the minimum subarray sum equals the total sum, fall back to the
  ordinary (non-circular) maximum

## Source: GeeksforGeeks — Maximum sum rectangle in a 2D matrix

URL: https://www.geeksforgeeks.org/dsa/maximum-sum-rectangle-in-a-2d-matrix-dp-27/
Fetched: 2026-12-01 → `sources/gfg-2d-kadane.txt`

Quotes:

> Given a 2D matrix mat[][] of integers, find the maximum sum among all possible submatrices.

> Input: mat[][] = [[1, 2, -1, -4, -20],
>  [-8, -3, 4, 2, 1],
>  [3, 8, 10, 1, 3],
>  [-4, -1, 1, 7, -6]]
> Output: 29

> This problem is mainly an extension of the Maximum Subarray Sum.

Items for the coverage map:
- the worked 4×5 instance, maximum submatrix sum 29
- the stated relationship: the 2D problem is "an extension of" the 1D maximum-subarray problem,
  confirming the same row-collapsing reduction cp-algorithms describes
