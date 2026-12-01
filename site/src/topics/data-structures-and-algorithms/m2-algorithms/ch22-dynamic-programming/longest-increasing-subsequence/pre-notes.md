- **Subsequence** (not substring): elements kept in their original relative order, but not
  required to be contiguous. *Where you meet it:* "increasing subsequence" means picking some of
  the array's values, in order, each bigger than the last — the values don't have to sit next to
  each other.
- **DP state and transition** (already introduced, DP state design): the piece of information a
  subproblem's answer depends on, and the rule for building a bigger answer from smaller ones.
  *Where you meet it:* this topic redefines the DP state itself, from "ending position" to "the
  smallest tail value of a run of a given length."
- **Argmax reconstruction** (already introduced, DP state design): recovering the actual optimal
  choice, not just its value, by keeping a pointer back to how each entry was built. *Where you
  meet it:* the single predecessor array that recovers one real longest increasing subsequence,
  not just its length.
- **Binary search over a sorted invariant** (already introduced, binary search on monotonic
  predicates): searching a row that's provably sorted, rather than scanned, to find one position
  in logarithmic time. *Where you meet it:* finding the one pile a new card can top is a binary
  search over the always-sorted row of pile tops.
- **Patience diff's anchor step** (already introduced, diff algorithms): matching the lines that
  occur exactly once on both sides of a diff, in an order that never crosses. *Where you meet it:*
  this topic names and solves exactly that ordering problem, as a longest increasing subsequence
  on matched-line positions.
