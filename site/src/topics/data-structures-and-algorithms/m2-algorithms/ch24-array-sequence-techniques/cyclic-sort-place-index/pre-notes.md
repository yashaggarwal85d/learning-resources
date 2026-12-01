- **A permutation of 1..n**: an arrangement of the exact values one through n, each appearing
  once, in some shuffled order. *Where you meet it:* this topic's techniques only work because the
  array's values are bounded by its own length — a value "belongs" at a slot only when the value
  range matches the array's size.
- **In-place partition** (this chapter's first topic): repeatedly swapping an element into a
  position decided by a property of its value, terminating because every swap makes permanent
  progress. *Where you meet it:* cyclic sort is the same shape of loop, with "value's own home
  index" standing in for the earlier topic's pivot comparison.
- **Amortized cost** (Chapter 22's recurring argument, reused across this chapter): counting total
  work across a whole pass instead of worst-casing one step of a loop that looks like it could
  repeat. *Where you meet it:* the inner swap loop of cyclic sort looks like it could cost more
  than one pass, but the total swaps across the entire outer loop are bounded by the array's
  length.
- **Negative numbers as a free bit** (used, not taught, in sign-marking): a slot's sign carries one
  extra bit of information — seen or not seen — without needing a second array. *Where you meet
  it:* sign-marking spends exactly this bit, and nothing more, which is why it can't recover a
  count.
