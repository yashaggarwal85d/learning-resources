- **Subarray / substring**: a contiguous run of an array's or string's elements, taken without
  skipping any in the middle. *Where you meet it:* every window in this topic is exactly this — a
  contiguous span bounded by two indices.
- **Window**: the contiguous span currently under consideration, named by its left and right
  boundary indices. *Where you meet it:* both scenes in this topic draw the window as a bracket
  around a run of boxes, and the whole topic is about how that bracket moves.
- **Invariant**: a condition the window is required to keep satisfying as it moves (e.g. "at most
  k distinct characters"). *Where you meet it:* the variable-size window's whole job is to grow
  while the invariant holds and shrink the moment it breaks.
- **Amortized cost**: an average cost per step over a whole run, even though some individual steps
  cost more than others. *Where you meet it:* a single step of the variable window can trigger
  several left-shifts in a row, but across the whole array the shifts never add up to more than
  the array's own length.
- **Monotonic deque**: the structure from earlier in the course that keeps a window's running
  maximum or minimum by evicting indices that have fallen out of the window and values that can
  never again be the maximum. *Where you meet it:* reused directly for the window-maximum step,
  not re-derived.
