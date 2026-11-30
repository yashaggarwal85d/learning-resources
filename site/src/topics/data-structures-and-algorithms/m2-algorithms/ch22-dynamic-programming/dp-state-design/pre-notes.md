- **Recursion and the call stack**: a function that calls itself on a smaller input, with each
  call waiting on the stack for its callee to return. *Where you meet it:* step 1's naive
  recursion tree, drawn as the calls it actually makes.
- **An array indexed by position**: a fixed-size list where `A[i]` is the value at position `i`,
  accessed directly rather than by search. *Where you meet it:* the table this topic fills one
  position at a time.
- **Big-O notation**: a way of saying how a cost grows with input size, ignoring constant factors.
  *Where you meet it:* comparing the naive recursion's exponential call count against the table's
  linear one.
- **Exponential versus polynomial growth, in scale, not just in symbol**: an exponential cost
  (like `2ⁿ`) overtakes any polynomial cost (like `n²` or `n³`) as `n` grows, even though both look
  like "a formula with `n` in it" — exponential growth doubles or more with each added unit of
  input, polynomial growth does not. *Where you meet it:* step 1's claim that 67 calls on 8 houses
  is already more than twice what a one-pass algorithm would need, and the lab's prediction that
  this gap keeps widening by a constant factor (the golden ratio) per added house.
