## Sliding Window Technique (fixed-size window, the two types of sliding window)

URL: https://www.geeksforgeeks.org/dsa/window-sliding-technique/
Version: fetched 2026-12-01 (page states "Last Updated : 1 Apr, 2026")

> Sliding Window Technique is a method used to solve problems that involve subarray or substring or window.

> Instead of repeatedly iterating over the same elements, the sliding window maintains a range (or "window") that moves step-by-step through the data, updating results incrementally.

> The main idea is to use the results of previous window to do computations for the next window.

> Example Problem - Maximum Sum of a Subarray with K Elements

> Input  : arr[] = [5, 2, -1, 0, 3], k = 3
> Output : 6
> Explanation : We get maximum sum by considering the subaarray [5, 2 , -1]

> [Naive Approach] Try All Subarrays - O(n×k) Time and O(1) Space

> We try all possible subarrays of size k using nested loops. For every starting index i, we calculate the sum by traversing all k elements and updates the maximum value found so far, resulting in redundant calculations and O(n*k) time complexity.

> [Expected approach] Sliding Window Technique - O(n) Time and O(1) Space

> We compute the sum of the first k elements out of n terms using a linear loop and store the sum in variable window_sum.
> Then we will traverse linearly over the array till it reaches the end and simultaneously keep track of the maximum sum.
> To get the current sum of a block of k elements just subtract the first element from the previous block and add the last element of the current block.

> Now, we slide our window by a unit index. Therefore, now it discards 5 from the window and adds 0 to the window. Hence, we will get our new window sum by subtracting 5 and then adding 0 to it. So, our window sum now becomes 1.

> How to use Sliding Window Technique?
> There are basically two types of sliding window:
> 1. Fixed Size Sliding Window:
> The general steps to solve these questions by following below steps:
> Find the size of the window required, say K.
> Compute the result for 1st window, i.e. include the first K elements of the data structure.
> Then use a loop to slide the window by 1 and keep computing the result window by window.
> 2. Variable Size Sliding Window:
> The general steps to solve these questions by following below steps:
> In this type of sliding window problem, we increase our right pointer one by one till our condition is true.
> At any step if our condition does not match, we shrink the size of our window by increasing left pointer.
> Again, when our condition satisfies, we start increasing the right pointer and follow step 1.
> We follow these steps until we reach to the end of the array.

> These problems can easily be solved in O(n2) time complexity using nested loops, using sliding window we can solve these in O(n) Time Complexity.

### Contents (for the coverage map)
1. The fixed-size window definition and the maximum-subarray-sum-of-k-elements example (`arr = [5, 2, -1, 0, 3]`, `k = 3` → 6).
2. The naive O(n·k) nested-loop approach and why it's wasteful (recomputes the whole window sum from scratch every start).
3. The O(n) expected approach: compute the first window's sum once, then slide by subtracting the outgoing element and adding the incoming one.
4. The named distinction between "Fixed Size Sliding Window" and "Variable Size Sliding Window", with the variable window's expand-right / shrink-left mechanism stated directly.
5. The complexity claim: O(n²) nested loops vs. O(n) sliding window.

## Longest Substring with At Most K Distinct Characters (variable-size window)

URL: https://algomaster.io/learn/dsa/longest-substring-with-at-most-k-distinct-characters
Version: fetched 2026-12-01 (page states "Updated September 21, 2026")

> We need to find the longest contiguous section of the string where we use no more than k different characters. The substring must be contiguous, meaning we can't skip characters in the middle.

> For example, in "eceba" with k = 2, the substring "ece" uses only two distinct characters ('e' and 'c'), and it's the longest such substring. The substring "eceb" wouldn't work because it has three distinct characters.

> The key challenge is efficiently tracking how many distinct characters are in our current window. As we expand the window, new characters might push us over the limit, and we need to shrink from the other side until we're back within k distinct characters.

> 1 <= s.length <= 5 * 10^4 → With n up to 50,000, an O(n^2) brute force (checking all substrings) would mean up to 2.5 billion operations in the worst case, which is borderline. We should aim for O(n) or O(n log n) to be safe.

> The brute force restarts from scratch for every starting position, but most of the window is unchanged when the start moves forward by one. A sliding window reuses that work.

> Maintain two pointers, left and right, defining the current window. Expand right to include more characters. Whenever the window has more than k distinct characters, shrink from left until it is back to at most k. At every valid state, track the maximum window length.

> The supporting data structure is a hash map that tracks the frequency of each character in the current window. Adding a character (expanding right) increments its count. Removing a character (shrinking from left) decrements its count. When a count drops to zero, delete the key entirely, so the map size always equals the number of distinct characters in the window.

> The sliding window relies on two properties of this problem. First, the substring must be contiguous, so a two-pointer window covers every valid candidate. Second, the constraint (at most k distinct characters) is monotonic: once a window has too many distinct characters, extending it on the right can only add more, never remove any. The single fix is to shrink from the left, which is why left never needs to move backward.

> Both pointers only move forward. Each character is added to the window once (when right passes over it) and removed at most once (when left passes over it), so the total pointer movement is bounded by 2n and the algorithm runs in O(n).

> Time Complexity: O(n). Each character is processed at most twice: once when right includes it and once when left excludes it. The hash map operations (insert, delete, lookup) are O(1) amortized.
> Space Complexity: O(k). The hash map stores at most k + 1 entries before we shrink. Since k <= 50, this is effectively constant space.

### Contents (for the coverage map)
1. The problem statement and the worked instance `"eceba"`, `k = 2` → `"ece"` (length 3).
2. The brute-force O(n²) baseline and why it re-does work.
3. The optimal two-pointer sliding window: expand right, shrink left while the invariant (at most k distinct) is violated, track the max window length throughout.
4. The correctness argument: the constraint is monotonic (once violated, only shrinking the left edge can restore it — left never needs to move backward).
5. The total-pointer-movement bound (≤ 2n) that gives O(n) overall, and the O(k) space bound.

## Sliding window maximum (reused, not re-fetched — Chapter 2's own topic)

URL: https://activities.tjhsst.edu/sct/lectures/1920/2020_2_21_Monotonic_Queues.pdf
Version: reused verbatim from `dsa.monotonic-stacks-queues`'s own SOURCES.md, not re-fetched

This topic's third scope clause ("window maxima via the monotonic deque") reuses `dsa.monotonic-stacks-queues`'s own already-verified example directly, per this chapter's plan (`CHAPTER.md`): the instance `nums = [1, 3, -1, -3, 5, 3, 6, 7]`, `k = 3`, sliding-window maximums `[3, 3, 5, 5, 6, 7]`, computed by a monotonic deque that evicts indices outside the window from the front and smaller values from the back before reading the front as the window's maximum. See `site/src/topics/data-structures-and-algorithms/m1-data-structures/ch02-linear-structures/monotonic-stacks-queues/examples.py` and that topic's own `SOURCES.md` for the original citation; no new source fetch was needed for this clause.
