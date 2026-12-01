- **Modular arithmetic (`mod`)**: every hash value here is reduced into a fixed range `[0, m)`
  by taking the remainder after dividing by `m`. *Where you meet it:* every formula in this topic
  ends in "mod m" or "mod 101" — the reel assumes you can read that as "remainder", not as new
  notation to learn here.
- **An amortized/O(1) update, in the abstract**: an operation whose cost looks like it should
  depend on a whole structure's size can sometimes be computed from the previous result plus a
  fixed amount of new work. *Where you meet it:* step 3's rolling update is this topic's own
  worked instance of that idea, derived from scratch — only the general shape (previous result
  plus O(1) new work, instead of recomputing from nothing) is assumed going in.
- **HashDoS**: an attacker who knows a hash function's exact parameters can choose inputs that all
  collide on purpose, turning a hash table's expected O(1) operations into O(n) ones (already
  covered, Chapter 3). *Where you meet it:* step 5 applies this same threat model to a rolling
  hash's window instead of a hash table's bucket function — the attack and the double-hashing
  defense are not re-derived from scratch here, only retargeted.
- **Big-O for two combined costs (`O(n + km)`)**: when one part of a computation scales with the
  text's length `n` and another scales with `k` patterns of length `m`, and the two run in the
  same single pass rather than nested inside each other, the costs add instead of multiply.
  *Where you meet it:* step 6's multi-pattern complexity claim assumes this addition-not-
  multiplication distinction is already clear.
