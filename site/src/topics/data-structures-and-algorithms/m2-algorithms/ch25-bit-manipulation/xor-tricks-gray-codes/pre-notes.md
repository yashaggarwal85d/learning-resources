- **XOR (`^`)**: the bitwise operator that compares two bits and is 1 exactly when they differ. *Where
  you meet it:* every trick in this topic is built from `^` alone — the reel assumes you already
  know what it computes bit by bit, from the previous topic, and spends its time on what follows
  from that, not on what `^` is.
- **Bitwise AND/OR (`&`, `|`)**: the other two per-bit logical operators. *Where you meet it:* the
  step-2 predict asks which of XOR, addition, AND, or OR actually isolates an unpaired value — you
  need to already know what AND and OR compute to see why they fail.
- **A variable's storage location vs. its value**: two variables can hold equal values while living
  at two different places in memory, or two names can refer to the very same place. *Where you meet
  it:* the whole point of the aliasing trap is that "x and y are equal" and "x and y are the same
  storage location" are different facts, and only the second one breaks the XOR swap.
- **Hamming distance**: the number of bit positions at which two equal-length bit strings differ.
  *Where you meet it:* a Gray code's defining property is stated as "every two adjacent codewords
  have Hamming distance 1" — the reel uses the plain phrase "differ in exactly one bit," but it's
  the same idea.
