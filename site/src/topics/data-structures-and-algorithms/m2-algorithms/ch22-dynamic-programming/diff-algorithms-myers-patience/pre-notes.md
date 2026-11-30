- **DAG (directed acyclic graph)**: a graph where every edge points one direction and following
  edges can never loop back to where you started. *Where you meet it:* the edit graph is the DP
  table from last topic, redrawn with every cell as a vertex and every transition as a directed
  edge.
- **Shortest-path problem**: finding the cheapest route between two vertices in a weighted graph.
  *Where you meet it:* Myers' algorithm reframes "fewest edits" as "cheapest path from corner to
  corner," with free diagonal edges and cost-one horizontal/vertical ones.
- **Greedy algorithm** (already introduced, Chapter 21): at each step, take the locally best
  choice and never revisit it. *Where you meet it:* the frontier algorithm never reconsiders a
  furthest-reaching point once a later round has moved past it.
- **Longest common subsequence (LCS)** (already introduced, topic 76): the longest sequence of
  characters appearing in order, not necessarily consecutively, in both strings. *Where you meet
  it:* this topic's D (the edit count) and the match-point count are both direct functions of the
  LCS length.
