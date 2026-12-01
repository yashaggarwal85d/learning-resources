- **Sorted array**: an array whose elements are arranged in non-decreasing order, so that for any
  two positions `i < j`, `arr[i] <= arr[j]`. *Where you meet it:* every invariant this topic proves
  depends on the input already being sorted; the technique's correctness is not just convenient
  here, it is the reason the proof goes through at all.
- **In-place**: an algorithm modifies the input array itself, rather than building a new one to
  hold its answer. *Where you meet it:* the same-direction dedup pass writes its result back into
  the same array it reads from, never allocating a second array to hold the deduplicated values.
- **O(1) extra space**: the amount of additional memory an algorithm uses, beyond the input itself
  and a small, fixed number of variables, does not grow with the input's size. *Where you meet it:*
  this is the whole point of writing a pass in-place rather than building a second array — two
  index variables cost O(1) space regardless of how large the input array is.
- **Invariant**: a property an algorithm keeps provably true at every step of a loop, used to
  argue the algorithm is correct rather than merely observed to work on a few examples. *Where you
  meet it:* this topic's two different pointer shapes (opposite-ends and same-direction) are
  correct for two different reasons, each stated as its own invariant and proven, not assumed.
