<section data-section="outcomes">

## After this topic you can

- State and prove the cyclic-sort invariant: a 1..n-valued array has a "home" index (v-1) for
  every value, and repeatedly swapping an element into its home places at least one element
  permanently on every swap — bounding the total work by n despite the nested-looking loop.
- Use cyclic sort's precise swap condition to find a missing number, and to find every missing and
  duplicate number at once, in O(n) time and O(1) extra space.
- Use sign-marking as a swap-free alternative for the same class of problem, and state its own
  precondition.
- State when modular encoding is needed instead of sign-marking, and derive the encode/decode
  formulas.

</section>

<section data-section="internals">

## Into the internals

### Cyclic sort is the previous topic's in-place partition, pointed at a different invariant

This chapter's first topic swaps an element into a position decided by a pivot comparison, and
terminates because every swap makes permanent, irreversible progress toward a fully partitioned
array. Cyclic sort is the identical loop shape with a different decision rule: an element's
"correct position" is no longer "left of the pivot" or "right of it," it's "the slot whose own
index equals this value minus one." The amortized-cost argument transfers unchanged — the inner
loop's total iterations across the whole outer pass are bounded by n, one per element that is ever
seated home, regardless of how many times any single outer index has to loop before advancing.

### Why the swap condition has to compare values, not positions

It's tempting to write the swap trigger as `arr[i] != i + 1` — "swap until this slot holds the
value its index expects." That condition is wrong the moment a duplicate value already occupies
its own home slot: the loop keeps "swapping" that value with itself, since the condition it's
checking never clears. The correct condition, `arr[i] != arr[arr[i] - 1]`, asks a different
question — does this slot already hold what its target slot holds? — which is true exactly when
nothing useful would be learned by swapping, duplicate or not.

</section>

<section data-section="lab">

## In the lab

Run `examples.py`. It runs cyclic sort on the hook array (`arr = [3, 1, 2, 5, 3, 7, 6]`, missing 4,
duplicate 3) and on GeeksforGeeks's own instances — the single-missing case (`arr = [2, -3, 4, 1,
1, 7]` → 3) and the multi-duplicate case (`arr = [1, 1, 2, 3, 3, 5]` → missing `[4, 6]`, duplicate
`[1, 3]`) — cross-checked against brute-force frequency counting on 300 random instances. It traces
the wrong swap condition against the right one on `arr = [2, 1, 2]`, confirming by direct
execution that the wrong one never terminates (not merely that it misses the duplicate) while the
right one finishes in a single swap. It runs sign-marking on GeeksforGeeks's own instance (`arr =
[1, 3, 2, 1]` → duplicate 1), cross-checked against brute force. It verifies the derived
modular-encoding construction — `arr[v % n] += n`, decoded by `% n` and `// n` — against brute-force
frequency counting on 1000 random arrays, and separately against the classic 1-indexed
missing-and-duplicate problem on 1000 more random trials, including the exact edge case (a value
equal to n sitting at its own home index) that broke a naive first attempt at this derivation.

</section>

<section data-section="production">

## In production

### Where this class of trick actually shows up

The "value range matches array length" precondition is rare outside of competitive programming and
interview problems, but it recurs wherever an index space is deliberately kept exactly as large as
its own value range — bucket/radix-style preprocessing passes, permutation validators, and
compact bitmap-style presence checks over a known small domain. Sign-marking's requirement that the
array tolerate negative values during the scan is a real constraint in production code: it fails
outright on an unsigned-integer array or on read-only input, which is exactly why a code reviewer
should treat an in-place sign-marking pass as a mutation, not a read.

</section>

<section data-section="frontier">

## At the frontier

### The same idea, one level down

All three techniques in this topic spend the same fact: the value range matches the array's own
length, so a value can serve as an index. The next chapter spends a version of that same fact one
level further down — not an array's own slots, but the bits inside a single machine word, each one
individually addressable the same way a slot here is.

</section>

<section data-section="next">

## Where this goes next

Every technique in this topic still worked with an array, each element a full machine word. The
next chapter drops below that level entirely: a single machine word's own bits, each one its own
addressable slot.

</section>
