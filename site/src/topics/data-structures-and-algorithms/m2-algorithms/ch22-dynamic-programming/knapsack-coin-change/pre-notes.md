- **Topic 72's knapsack counter-example**: three items (A weight 6 value 30, B weight 5 value 21,
  C weight 5 value 21), capacity 10, where taking items in best-value-per-weight order reaches
  only 30 while the true optimum is 42. *Where you meet it:* this topic's opening hook, the same
  instance, solved for real.
- **Value density (value-to-weight ratio)**: the per-unit-weight value a greedy rule sorts items
  by — the exact quantity topic 72 showed can mislead. *Where you meet it:* named once, to contrast
  with this topic's table, which never sorts by it at all.
- **A table indexed by two numbers, not one**: an array `f[i][j]` where both `i` and `j` vary,
  read as "a grid," not a line — the natural next step after topic 74's one-index tables.
  *Where you meet it:* every knapsack table in this topic.
- **Pseudo-polynomial** (already introduced in Chapter 1 topic 1): an algorithm whose running time
  is polynomial in the numeric *value* of an input, not in the number of bits needed to write that
  value down. *Where you meet it:* this topic's closing claim about why knapsack's O(nW) time
  doesn't contradict its own NP-hardness.
