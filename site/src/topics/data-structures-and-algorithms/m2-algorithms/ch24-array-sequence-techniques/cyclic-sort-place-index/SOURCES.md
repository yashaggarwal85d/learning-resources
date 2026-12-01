## Source: GeeksforGeeks — Smallest Missing Positive Number

URL: https://www.geeksforgeeks.org/dsa/find-the-smallest-positive-number-missing-from-an-unsorted-array/
Fetched: 2026-12-01 → `sources/gfg-cyclic-sort.txt`

Quotes:

> The idea is similar to Cycle Sort and move each element in the array to its correct position
> based on its value. So for each number, say x, such that 1 ≤ x ≤ n, is placed at the (x - 1)th
> index.

> Finally, iterate through the array and check if the numbers are in the expected indexes or not.
> The first place where the number doesn't match its index gives us the first missing positive
> number.

Items for the coverage map:
- the cyclic-sort invariant, explicitly named: each value x (within range) belongs at index x−1
- the worked instance `arr = [2, -3, 4, 1, 1, 7]` → smallest missing positive 3
- the final-scan rule: the first index whose value doesn't match its expected index reveals the
  answer

## Source: GeeksforGeeks — Find all duplicate and missing numbers in given permutation array of 1 to N

URL: https://www.geeksforgeeks.org/dsa/find-all-duplicate-and-missing-numbers-in-given-permutation-array-of-1-to-n/
Fetched: 2026-12-01 → `sources/gfg-dup-missing.txt`

Quotes:

> Traverse the given array arr[] using the variable i and perform the following steps:If the value
> of arr[i] != arr[arr[i] - 1] is true, then the current element is not equal to the place where it
> is supposed to be if all numbers were present from 1 to N. So swap arr[i] and arr[arr[i] - 1].

> Traverse the given array arr[] using the variable i and if the value of arr[i] is not the same as
> (i + 1) then the missing element is (i + 1) and the duplicate element is arr[i].

> Input: arr[] = {1, 1, 2, 3, 3, 5}
> Output:
> Missing Numbers: [4, 6]
> Duplicate Numbers: [1, 3]

Items for the coverage map:
- the cyclic-sort swap condition stated precisely: compare `arr[i]` against `arr[arr[i] - 1]`, not
  against `i` directly, so the swap only happens when the current slot doesn't already hold its
  own correct value
- the worked instance `arr = [1, 1, 2, 3, 3, 5]` → missing `[4, 6]`, duplicate `[1, 3]`
- the final-scan reporting rule: after the sort, `arr[i] != i + 1` identifies both a missing value
  (`i + 1`) and a duplicate value (`arr[i]`) at once

## Source: GeeksforGeeks — Find duplicate in an array in O(n) and by using O(1) extra space

URL: https://www.geeksforgeeks.org/dsa/duplicates-array-using-o1-extra-space-set-3/
Fetched: 2026-12-01 → `sources/gfg-sign-marking.txt`

Quotes:

> Another Approach: Marking the visited elements
> We are given positive integers from 1 to n where the size of array is n + 1, So we are going to
> traverse the array, based on the elements as indices and mark the visited elements as -ve. The
> moment we arrive at the visited element (-ve element) we are going to return the index of that
> element.

Items for the coverage map:
- the sign-marking technique: treat each value as an index, negate the value stored there, and a
  value found already negative identifies a repeat
- the worked instance `arr = [1, 3, 2, 1]` → duplicate 1
- the technique's own stated precondition: array size n+1 holding values from 1 to n, so index 0
  can never itself be part of the pointed-to cycle

### Modular encoding (derived, not independently sourced — see FACT-CHECK.md)

CHAPTER.md's scope clause asks for "sign marking and modular encoding... to find missing and
duplicate numbers in O(1) extra space." No GeeksforGeeks page was found that names or demonstrates
the specific "encode two numbers into one slot via modular arithmetic" technique as its own named
approach (searched directly and via several adjacent problem pages — see FACT-CHECK.md for the
search record). The construction taught in this topic — incrementing `arr[v % n]` by `n` for each
value `v` encountered, so that `arr[i] % n` recovers the original value at index `i` and
`arr[i] // n` recovers how many times value `i` was encountered — is a standard, well-known
competitive-programming trick, independently derived here and verified exhaustively in
`examples.py` against brute force on one thousand random instances, rather than quoted from a
primary source. This is flagged explicitly rather than attributed to a source that doesn't state
it.
