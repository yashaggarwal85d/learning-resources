- **Parenthesization** of a chain of operations: a choice of which pair to combine first, which
  pair next, and so on, until only one result is left — written with parentheses the way `(AB)C`
  and `A(BC)` mark two different orders for the same three things. *Where you meet it:* every
  matrix-chain order this topic compares is one parenthesization of the same chain.
- **Matrix multiplication's cost rule**: multiplying a p×q matrix by a q×r matrix takes p×q×r
  scalar multiplications, and the result is a p×r matrix. *Where you meet it:* every cost this
  topic draws (4,500 versus 27,000, and every cell of the DP table) is this rule applied to a
  chosen pair of matrices.
- **Matrix multiplication is associative** (but not commutative): `(AB)C` and `A(BC)` always give
  the same matrix, in whichever order the pairs are combined — only the row-by-row, column-by-
  column product changes which intermediate sizes appear, not the final answer. *Where you meet
  it:* this is why every parenthesization in this topic is a *valid* way to multiply the chain;
  the only question is cost.
- **DP state and transition** (already introduced, DP state design): the piece of information a
  subproblem's answer depends on, and the rule for building a bigger answer from smaller ones.
  *Where you meet it:* this topic's state is a whole interval of the chain, not a single position.
- **Argmax reconstruction** (already introduced, DP state design): recovering the actual optimal
  choice, not just its value, by keeping a pointer back to how each entry was built. *Where you
  meet it:* the split (or root) recorded at each interval, walked recursively, rebuilds the actual
  parenthesization or tree shape.
- **Binary search tree (BST)**: a tree of keys where every key in a node's left subtree is smaller
  and every key in its right subtree is larger, so a search for a key can discard half the
  remaining tree at each step. *Where you meet it:* this topic chooses which key sits where in a
  BST to minimize the expected cost of searching it, given how often each key is looked up.
