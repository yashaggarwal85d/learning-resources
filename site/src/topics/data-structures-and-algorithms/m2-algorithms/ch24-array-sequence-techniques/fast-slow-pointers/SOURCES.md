## Tortoise and Hare Algorithm (Linked List cycle detection)

URL: https://cp-algorithms.com/others/tortoise_and_hare.html
Version: fetched 2026-12-01 (page states "Last update: April 14, 2026")

> The algorithm is called Floyd's Cycle Algorithm or Tortoise And Hare algorithm.

> Take two pointers $slow$ and $fast$.

> Both of them will point to head of the linked list initially.

> $slow$ will move one step at a time.

> $fast$ will move two steps at a time. (twice as speed as $slow$ pointer).

> If they point to the same node at any point of their journey, it indicates that a cycle indeed exists in the linked list.

> Reset the $slow$ pointer to the head of the linked list.

> Move both pointers one step at a time.

> The point they will meet at will be the starting point of the cycle.

> Let $L$ denote the length of the cycle, and $a$ represent the number of steps required for the slow pointer to reach the entry of cycle. There exists a positive integer $k$ ($k > 0$) such that $k \cdot L \geq a$.

> $slowDist = a + xL + b$ , $x\ge0$

> $fastDist = a + yL + b$ , $y\ge0$

> $fastDist = 2 \cdot (slowDist)$

> $a=(y-2x)L-b$

> Since the fast pointer already is $b$ steps ahead of the entry of cycle, if fast pointer moves another $a$ steps it will end up at the entry of the cycle.

> Linked List Cycle (EASY)

> Happy Number (Easy)

> Find the Duplicate Number (Medium)

> Linked List Cycle II

## An improved Monte Carlo factorization algorithm

URL: https://maths-people.anu.edu.au/brent/pd/rpb051a.pdf
Version: abstract page as republished by R. P. Brent (full citation: BIT 20 (1980), 176-184), fetched 2026-12-01

> Pollard's Monte Carlo factorization algorithm usually finds a factor of a composite integer
N in O(N 1/4 ) arithmetic operations. The algorithm is based on a cycle-finding algorithm of
Floyd. We describe a cycle-finding algorithm which is about 36 percent faster than Floyd's (on
the average), and apply it to give a Monte Carlo factorization algorithm which is similar to
Pollard's but about 24 percent faster.

## Cycle detection

URL: https://en.wikipedia.org/wiki/Cycle_detection
Version: fetched 2026-12-01

> Richard P. Brent described an alternative cycle detection algorithm that, like the tortoise and hare algorithm, requires only two pointers into the sequence.

> The following Python code shows how this technique works in more detail.

> # main phase: search successive powers of two
power = lam = 1
tortoise = x0
hare = f(x0) # f(x0) is the element/node next to x0.
# this assumes there is a cycle; otherwise this loop won't terminate
while tortoise != hare:
if power == lam: # time to start a new power of two?
tortoise = hare
power *= 2
lam = 0
hare = f(hare)
lam += 1

> It has two advantages compared to the tortoise and hare algorithm: it finds the correct length λ of the cycle directly, rather than needing to search for it in a subsequent stage, and its steps involve only one evaluation of the function f rather than three.

> Like the tortoise and hare algorithm, this is a pointer algorithm that uses O(λ + μ) tests and function evaluations and O(1) storage space.

> It is not difficult to show that the number of function evaluations can never be higher than for Floyd's algorithm.

> Brent claims that, on average, his cycle finding algorithm runs around 36% more quickly than Floyd's and that it speeds up the Pollard rho algorithm by around 24%.

## 876. Middle of the Linked List - In-Depth Explanation

URL: https://algo.monster/liteproblems/876
Version: fetched 2026-12-01

> You are given the head of a singly linked list. Your task is to find and return the middle node of this linked list.

> If the linked list has an odd number of nodes, return the node at the exact center position

> If the linked list has an even number of nodes, there will be two middle nodes - return the second middle node

> If the linked list is 1 -> 2 -> 3 -> 4 -> 5, the middle node is 3 (the third node)

> If the linked list is 1 -> 2 -> 3 -> 4 -> 5 -> 6, there are two middle nodes (3 and 4), so you should return 4 (the second middle node)

> This works because fast moves twice as fast as slow. When fast reaches the end of the list, slow will have traveled exactly half the distance, positioning it at the middle node. For even-length lists, this naturally gives us the second middle node as required.

## Find the Duplicate Number | DSA | AlgoMaster.io

URL: https://algomaster.io/learn/dsa/find-the-duplicate-number
Version: fetched 2026-12-01 (page states "Updated September 21, 2026")

> We have an array of n + 1 integers, and every value falls in the range [1, n]. By the pigeonhole principle, at least one number must be repeated. Our job is to find that duplicate.

> The pair of constraints is what makes this problem hard: we cannot modify the array, and we can only use O(1) extra space. That rules out sorting the array and also rules out using a hash set.

> The values in the array are all between 1 and n, and the indices are 0 through n. If we treat each value nums[i] as a pointer to another index, we create a graph where each node has exactly one outgoing edge. Since there are n + 1 nodes but only n possible destinations, at least two nodes must point to the same destination. That creates a cycle, and the entry point of that cycle is the duplicate number.

> Since every element is in the range [1, n] and the array has indices [0, n], we can treat the array as a function: f(i) = nums[i]. Starting from index 0, we follow the chain: 0 → nums[0] → nums[nums[0]] → ....

> Because the values are in [1, n], following this chain never returns to index 0 (no value equals 0, so nothing points back to it). Since there are only n possible destinations and we keep following links, the chain must eventually enter a cycle. The entry point of this cycle is the duplicate number: two different indices hold the same value, so two arrows point into the same node, which is where the cycle begins.

> Phase 1 (Detect the cycle): Move a slow pointer one step at a time and a fast pointer two steps at a time. They will eventually meet inside the cycle.

> Phase 2 (Find the entrance): Reset one pointer to the start (index 0) and move both pointers one step at a time. They will meet at the cycle entrance, which is the duplicate value.

> Let the tail from index 0 to the cycle entrance have length a, and the cycle have length c. When the two pointers meet in Phase 1, the slow pointer has taken some number of steps k, and the fast pointer has taken 2k. Since the fast pointer is exactly one full lap ahead at the meeting point, 2k - k = k is a multiple of c, so k is a multiple of the cycle length.
