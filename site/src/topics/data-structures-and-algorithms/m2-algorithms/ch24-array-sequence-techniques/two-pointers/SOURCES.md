# Sources: dsa.two-pointers

## Two Pointers Technique (GeeksforGeeks)
URL: https://www.geeksforgeeks.org/dsa/two-pointers-technique/
Version: current (accessed 2026-12-01, page's own byline: "Last Updated : 13 Feb, 2026")

> The Two-Pointers Technique is a simple yet powerful strategy where you use two indices (pointers) that traverse a data structure - such as an array, list, or string - either toward each other or in the same direction to solve problems more efficiently

> The idea of this technique is to begin with two corners of the given array. We use two index variables left and right to traverse from both corners.
> Initialize: left = 0, right = n - 1
> Run a loop while left < right, do the following inside the loop
> Compute current sum, sum = arr[left] + arr[right]
> If the sum equals the target, we've found the pair.
> If the sum is less than the target, move the left pointer to the right to increase the sum.
> If the sum is greater than the target, move the right pointer to the left to decrease the sum.

> Case 1 ( When we increment left ) In this case we simply ignore current arr[left] and move to the next element by doing left++. We do this when arr[left] + arr[right] is smaller than the target. The reason this step is safe is, if arr[left] is giving a smaller value than sum, then it will given even much less values for the elements before arr[right]. Now how about the elements after arr[right]? Note that we moved right when we were sure that no pair can be formed with the current right (arr[right] was too high), so arr[left] can not form a pair with those values also.

> Linked Lists (Slow–Fast pointers) : Detecting cycles, finding the middle node, or checking palindrome property. Example: Floyd’s Cycle Detection Algorithm (Tortoise and Hare).

Contents (item by item, for the coverage map):
- The opposite-ends pattern: left = 0, right = n - 1, moving the pointer on the smaller-sum side.
- The case-split correctness proof: incrementing `left` is safe because every pair it would have
  formed with elements after the current `right` was already ruled out when `right` last moved.
- Complexity: O(n) time, O(1) space, versus the O(n^2) nested-loop baseline it quotes first.
- The technique's slow/fast-pointer variant, named as the tool for cycle detection and the middle
  of a linked list — declared here, out of this topic's scope (the next topic's subject).

## Simple Proof To The Container With Most Water Problem (Lei Mao's Log Book)
URL: https://leimao.github.io/blog/Proof-Container-With-Most-Water-Problem/
Version: posted 2020-01-04 (accessed 2026-12-01); a stable, dated proof, not tied to a software version

> Given $n$ non-negative integers $a_1, a_2, \cdots, a_n$, where each represents a point at coordinate $(i, a_i)$. $n$ vertical lines are drawn such that the two endpoints of line $i$ is at $(i, a_i)$ and $(i, 0)$. Find two lines, which together with $x$-axis forms a container, such that the container contains the most water.

> Input: [1,8,6,2,5,4,8,3,7]
> Output: 49

> The volume of the container is computed as $S(i,j)=(j-i)\min(a_i, a_j)$. We put the left pointer at the first wall and put the right pointer at the last wall respectively. In each step, if the left wall is shorter than the right wall, we move the left pointer right by one, and similarly, if the right wall is shorter than the left wall, we move the right pointer left by one, until the left wall meets the right wall.

> We have an array of $a_1, a_2, \cdots, a_n$, without loss of generality, we assume $a_1 \leq a_n$, then $\min(a_1, a_n) = a_1$.

> In the first iteration, we put the left pointer at $1$, and the right pointer at index $n$.

> This means that the area of container $S(1,2), S(1,3), \cdots, S(1,n) \leq S(1,n)$. This is because $\min(a_1, a_2), \min(a_1, a_3), \cdots, \min(a_1, a_n) \leq \min(a_1, a_n)$. Note that $\min(a_1, a_j) \leq a_1$ for $1 < j \leq n$, and $\min(a_1, a_n) = a_1$.

> In the first iteration, we eliminated $n-2$ candidates, $(1,j)$ for $1 < j < n$, for maximum container volume.

> Taken together, we have eliminated $(n-2) + (n-3) + \cdots + 1 + 0 = \frac{(n-1)(n-2)}{2}$ combinations and measured the area of $n-1$ containers. Note that $\frac{(n-1)(n-2)}{2} + (n-1)$ is exactly $\frac{n(n-1)}{2}$.

Contents (item by item, for the coverage map):
- The problem statement and canonical example: height array `[1,8,6,2,5,4,8,3,7]` → max area 49.
- The greedy rule: always move the pointer on the shorter wall, since it caps every area it could
  form.
- The full elimination proof, by induction on which side is shorter at each step, that every
  discarded pair's area is bounded by an already-measured one, and that the n-1 measured pairs plus
  the eliminated pairs sum to all n(n-1)/2 pairs — so nothing is ever missed.

## 11. Container With Most Water (doocs/leetcode solution README)
URL: https://raw.githubusercontent.com/doocs/leetcode/main/solution/0000-0099/0011.Container%20With%20Most%20Water/README_EN.md
(the github.com blob URL for the same file returns HTTP 403 to an automated fetch; this raw URL
serves the identical Markdown source)
Version: current (accessed 2026-12-01)

> You are given an integer array height of length n. There are n vertical lines drawn such that the two endpoints of the ith line are (i, 0) and (i, height[i]).

> Find two lines that together with the x-axis form a container, such that the container contains the most water.

> Input: height = [1,8,6,2,5,4,8,3,7]
> Output: 49

> Start from the widest interval $[0,n-1]$: moving the taller end inward shrinks the width while the height is still capped by the shorter line, so the area cannot improve. We must drop the shorter line and look for a taller one.

Contents (item by item, for the coverage map):
- The exact LeetCode problem wording (used only to confirm the framing, per CHAPTER.md, never as
  the sole source for a complexity claim).
- The informal restatement of the "move the shorter wall" rule, confirming Lei Mao's formal proof
  from a second, independent source.

## 26. Remove Duplicates from Sorted Array - In-Depth Explanation (algo.monster)
URL: https://algo.monster/liteproblems/26
Version: current (accessed 2026-12-01)

> You are given an integer array nums that is sorted in non-decreasing order. Your task is to remove duplicates from this array in-place so that each unique element appears only once, while maintaining the relative order of elements. After removing duplicates, you need to return the count of unique elements.

> If nums = [0,0,1,1,1,2,2,3,3,4], after calling your function:
>
> The first 5 elements of nums should be [0,1,2,3,4]
>
> Return 5 (the count of unique elements)

> Since the array is already sorted, duplicate elements will always be adjacent to each other. This is the key insight that makes the problem simpler - we don't need to look through the entire array to check for duplicates, we only need to compare consecutive elements.

> A read pointer scans the sorted array while a write pointer advances only on new values, compacting duplicates in place.

> Use a write pointer w; for each read pointer r, copy nums[r] to nums[w] and advance w only when nums[r] != nums[w-1].

Contents (item by item, for the coverage map):
- The in-place, same-direction dedup problem statement and a canonical example
  (`[0,0,1,1,1,2,2,3,3,4]` → first 5 slots `[0,1,2,3,4]`, returns 5).
- Why it works: the array being sorted is what makes duplicates always adjacent, so one pointer
  only ever needs to compare against the slot just written, not search the whole array.
- The read/write two-speed pointer pattern itself and its O(n) time / O(1) space cost.
