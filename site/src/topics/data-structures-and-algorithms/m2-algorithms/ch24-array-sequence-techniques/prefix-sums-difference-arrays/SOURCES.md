## PreComputation Technique on Arrays (1D and 2D prefix sums)

URL: https://www.geeksforgeeks.org/dsa/precomputation-technique-on-arrays/
Version: fetched 2026-12-01

> A prefix array PRE[] is defined on an array ARR[], such that for each index 'i' PRE[i] stores the information about the values from ARR[0] to ARR[i]. This information can be in the form of prefix sum, prefix max, prefix gcd, etc.

> Let's construct prefix array for ARR[] = {4, 2, 1, -1, 3}, to do this we can simply iterate ARR[] from 0 to size-1, and store PRE[i]=ARR[i]+PRE[i-1], after doing this we have PRE[] = {4, 6, 7, 6, 9}

> Suppose we have an array ARR[] of size N, and Q queries and for each query, we have to output the sum of values between the index L to R.
> The Brute Force way of doing this will result in a time complexity of O(N*Q) where we iterate from L to R in each query to know the sum. In order to improve this time complexity we can use Pre-Computation i.e. calculate the Prefix sum array before processing the queries, and then for each query simply return PRE[R]-PRE[L-1] as the result in O(1), the overall complexity then would be O(max(N, Q))

> The above idea of Prefix on 1-D array can be expanded to 2-D array, where we have a 2-D array ARR[][] of size NxM and PRE[i][j] will store the information about the values from row 0 to 'i' and and column 0 to 'j' . Let's say we want to retrieve the sum of values of submatrice [i1, j1] to [i2, j2], we can simply use our 2-D prefix sum array to achieve this by simple Inclusion Exclusion principle PRE[i2][j2] - PRE[i2][j1-1] - PRE[i1-1][j2] + PRE[i1-1][j1-1].

### Contents (for the coverage map)
1. The 1D prefix-array definition and the worked instance `ARR = [4, 2, 1, -1, 3]` → `PRE = [4, 6, 7, 6, 9]`.
2. The O(N·Q) brute-force baseline for range-sum queries, replaced by O(1)-per-query after an O(N) precomputation.
3. The 2D generalization statement and its inclusion-exclusion submatrix formula.

## Prefix Sum of Matrix (Or 2D Array) (worked 2D instance)

URL: https://www.geeksforgeeks.org/dsa/prefix-sum-2d-array/
Version: fetched 2026-12-01

> A 2D prefix sum is a technique used to calculate the sum of elements in any submatrix efficiently. It precomputes the sum of elements from the top-left corner to every cell, allowing each submatrix sum query to be answered in O(1) time.

> prefix[i][j] = arr[i][j]
>  + prefix[i-1][j]
>  + prefix[i][j-1]
>  - prefix[i-1][j-1]

> The top and left prefix sums are added, while the top-left prefix sum is subtracted because it is counted twice.

> Once the prefix sum matrix is constructed, the sum of any submatrix from (r1, c1) to (r2, c2) can be calculated using inclusion-exclusion.
> The formula is:
> sum = prefix[r2][c2]
>  - prefix[r1-1][c2]
>  - prefix[r2][c1-1]
>  + prefix[r1-1][c1-1]

> When r1 = 0 or c1 = 0, the corresponding prefix value is treated as 0.

### Contents (for the coverage map)
1. The worked 4×4 matrix instance (input `1..16` row-major) and its full prefix-sum matrix, independently re-verified by direct computation.
2. The cell-construction formula (current element + top + left − top-left).
3. The submatrix-sum query formula via inclusion-exclusion, and the boundary convention (treat an out-of-range prefix index as 0).

Note: this page's own worked example of the construction formula ("for prefix[1][1]: ... = 5 + 3 + 5 - 1 = 12") contains an arithmetic error — `arr[1][1]` in its own stated input matrix is `6`, not `5`, and the correctly computed `prefix[1][1]` is `14` (matching the page's own full prefix-sum matrix table), not `12`. This topic's `examples.py` and reel use the page's own full, internally-consistent table and formula, not this one broken worked line; see `FACT-CHECK.md`.

## Count Subarrays having Sum K (subarray-sum-equals-k with a hash map)

URL: https://www.geeksforgeeks.org/dsa/number-subarrays-sum-exactly-equal-k/
Version: fetched 2026-12-01

> Input : arr[] = [10, 2, -2, -20, 10], k = -10
> Output : 3
> Explanation: Subarrays: arr[0...3], arr[1...4], arr[3...4] have sum equal to -10.

> [Expected Approach] Using Hash Map and Prefix Sum - O(n) Time and O(n) Space

> To count subarrays with sum k, we use a hash map to store the frequency of prefix sums. At each index, we calculate the current prefix sum currSum and check if (currSum - k) exists in the map. If it does, it means there are subarrays ending at the current index with sum k, and we add their count to the result. Then we update the frequency of currSum in the map.

> Maintain a running sum of elements from index 0 to i → currSum.
> If currSum is equal to k, we've found a valid subarray from index 0 to i.
> If there's a prefix sum such that currSum - k exists in the map, then we've found subarrays ending at i with sum k.
> The number of such subarrays is equal to the frequency of (currSum - k).
> Record currSum in the map to help future matches.

### Contents (for the coverage map)
1. The worked instance `arr = [10, 2, -2, -20, 10]`, `k = -10` → 3 subarrays.
2. The hash-map-of-prefix-sum-frequencies algorithm and its step-by-step description.
3. The O(n) time / O(n) space complexity statement for the hash-map approach.

## 1D Difference Array

URL: https://www.geeksforgeeks.org/dsa/difference-array-range-update-query-o1/
Version: fetched 2026-12-01

> In many problems, we're asked to perform multiple range updates like adding a value to all elements from index l to r. A direct approach updates each element in the range, leading to a time complexity of O(k × n) for k updates, which becomes inefficient for large inputs.

> The 1D Difference Array optimizes this by updating only the boundaries of each range in a helper array. After all updates, a prefix sum reconstructs the final array in O(n) time.

> Instead of directly updating every index from l to r, we update only the boundaries:
> To add a value v to a range [l, r], we do:

> diff[l] += v;

> This way, the effect of +v starts at index l and is canceled after index r.
> After all operations, we compute the prefix sum of diff[] to propagate the updates across the array:

> This approach ensures that each update is applied in O(1), and the final array is constructed in a single pass making it highly efficient for problems with multiple range updates.

### Contents (for the coverage map)
1. The O(k·n) brute-force baseline for k range updates.
2. The two-point update rule (`diff[l] += v`, `diff[r+1] -= v`) and the final prefix-sum reconstruction pass.
3. The worked instance `arr = [1, 2, 3, 4, 5]`, `opr = [[1, 3, 10], [2, 4, -5]]`, independently re-verified by direct computation to give the final array `[1, 12, 8, 9, 0]`.

## Two Dimensional Difference Array

URL: https://www.geeksforgeeks.org/dsa/two-dimensional-difference-array/
Version: fetched 2026-12-01

> In many grid-based problems, we are asked to perform multiple updates on rectangular submatrices of a 2D array. A direct approach would be to iterate over each cell within the rectangle for every update, which leads to a time complexity of O(k × n × m) for k updates too slow for large inputs.

> To handle such cases efficiently, we use a technique called the 2D Difference Array. It is an extension of the 1D difference array, designed for grids. Instead of updating every cell in a submatrix individually, we update just four corners in a helper matrix. Later, we reconstruct the final values using prefix sums.

> diff[r1][c1] += v;
> diff[r2 + 1][c1] -= v;
> diff[r1][c2 + 1] -= v;
> diff[r2 + 1][c2 + 1] += v;

> Each update: O(1)
> Final matrix construction: O(n × m)
> Auxiliary Space
> Difference matrix diff[][]: O(n × m) (extra space used for marking updates)

### Contents (for the coverage map)
1. The O(k·n·m) brute-force baseline for k rectangular range updates.
2. The explicit statement that the 2D difference array is "an extension of the 1D difference array."
3. The four-corner update rule and the O(1)-per-update / O(n·m)-reconstruction complexity.

## Prefix Xor Array

URL: https://www.geeksforgeeks.org/dsa/prefix-xor-array/
Version: fetched 2026-12-01 (page states "Last Updated : 24 Jul, 2025")

> Given an array arr[] of size N, find the Prefix Xor of the array. A prefix xor array is another array prefixXor[] of the same size, such that the value of prefixXor[i] is arr[0] ^ arr[1] ^ arr[2] . . . arr[i].

> Input: arr[]={1,2,1,2,5}
> Output: prefixXor[] = {1, 3, 2, 0, 5 }

### Contents (for the coverage map)
1. The prefix-XOR definition (identical shape to prefix sum, with XOR in place of addition) and the worked instance `arr = [1, 2, 1, 2, 5]` → `prefixXor = [1, 3, 2, 0, 5]`.

Note: this page does not itself state the range-XOR query formula (`Xor[R] XOR Xor[L-1]`) or the self-inverse property that justifies it. This topic derives that formula by direct analogy to the prefix-sum range-query formula quoted above (`PRE[R]-PRE[L-1]`), independently verifies it by direct computation in `examples.py`, and states in `FACT-CHECK.md` that it is a derived claim, not a quoted one.
