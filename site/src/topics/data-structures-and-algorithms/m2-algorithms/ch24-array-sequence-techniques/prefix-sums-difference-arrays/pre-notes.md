- **Running total**: a value updated by folding in one more element at a time, keeping the
  accumulated result so far. *Where you meet it:* every prefix array in this topic is exactly a
  running total, stored at every index rather than just the final one.
- **XOR's self-inverse property**: for any value `x`, `x XOR x = 0`, and `x XOR 0 = x`. *Where you
  meet it:* this single fact is what lets prefix XOR reuse the exact same construction and query
  shape as prefix sum, with no new machinery.
- **Hash map**: a structure that looks up a stored value by key in O(1) average time. *Where you
  meet it:* subarray-sum-equals-k uses one to remember how many times each running total has
  appeared so far, not to store the array's elements themselves.
- **Inclusion-exclusion**: correcting a sum that double-counts an overlapping region by subtracting
  it back out once. *Where you meet it:* the 2D prefix sum's cell-construction formula and its
  rectangle-query formula are both a single application of this idea.
- **Batched update**: applying many changes to a structure and only resolving their combined
  effect once, instead of applying each one immediately. *Where you meet it:* a difference array
  records every range update as two marked points, and resolves the whole batch in one final pass.
