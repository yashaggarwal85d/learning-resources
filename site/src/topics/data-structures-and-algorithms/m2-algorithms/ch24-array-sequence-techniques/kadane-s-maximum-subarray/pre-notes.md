- **Subarray**: a contiguous run of an array's elements, unlike a subsequence, which can skip
  elements. *Where you meet it:* every variant in this topic (ordinary, circular, 2D) searches for
  the best contiguous run, never a run with gaps.
- **DP state and transition** (Chapter 22): a state capturing exactly the information a decision
  needs, and a transition rule computing each state from an earlier one. *Where you meet it:*
  Kadane's running value is a one-value state ("best subarray ending here"), and its transition is
  a two-way choice between extending and restarting.
- **Prefix sum** (the previous topic): a running total built once, left to right. *Where you meet
  it:* the 2D variant collapses a chosen row range into one array of column sums — the same running
  total this topic's previous one builds, just summed across rows instead of across the array.
- **Associative merge operation** (already live, segment trees): an operation where grouping
  doesn't change the result, which is what lets a segment tree's two children be combined into
  their parent regardless of the order the tree happens to combine them in. *Where you meet it:*
  the declared segment-tree generalization needs a merge rule that correctly combines two children's
  stored values into their parent's.
