- **Isolating the lowest set bit (`x & -x`)**: topic 87's trick — ANDing a word with its own
  two's-complement negation leaves only the lowest set bit standing, every other bit zeroed.
  *Where you meet it:* step 5 feeds that isolated bit directly into a leading-zero count to derive
  `ffs(x) = w - clz(x & -x)` — this topic doesn't re-derive the isolate trick, only reuses it.
- **Clearing the lowest set bit (`x & (x-1)`)**: also topic 87 — ANDing a word with one less than
  itself zeroes out exactly that lowest set bit, leaving every other bit unchanged. *Where you
  meet it:* steps 4 and 7 loop this operation to count bits one at a time and to recover lane
  positions from a mask; the reel assumes you already know why this clears exactly one bit.
- **Word width (`w`)**: the fixed number of bits a machine register holds (32 or 64, typically).
  *Where you meet it:* every formula in this topic (`w - clz(...)`, "the word's own bit width" as
  a zero-input sentinel) is relative to a specific, fixed `w` — the reel doesn't re-explain what a
  word or register is.
- **A Swiss table's SIMD group match**: the already-live `swiss-table` topic represents a group
  compare's result as a list of matched lane indices (e.g. `match = [11]`). *Where you meet it:*
  this topic's hook and recap use a single integer mask standing in for that same kind of result —
  only as much shape as the motivating example needs, nothing about the table's own design.
