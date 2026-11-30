# Sources: Exchange arguments and matroids

Checked 2026-11-30.

## Jeff Erickson, Algorithms, Lecture 8: Matroids (UIUC CS 473, Fall 2013)

URL: https://courses.grainger.illinois.edu/cs473/fa2013/notes/08-matroids.pdf
Version: Fall 2013 course notes, as hosted at courses.grainger.illinois.edu.

> A matroid M is a finite collection of finite sets that satisfies three axioms: • Non-emptiness: The empty set is in M. (Thus, M is not itself empty.) • Heredity: If a set X is an element of M, then every subset of X is also in M. • Exchange: If X and Y are two sets in M where |X | > |Y |, then there is an element x ∈ X \ Y such that Y ∪ {x} is in M.

> Graphic/cycle matroid M(G): Let G = (V, E) be an arbitrary undirected graph. A subset of E is independent if it defines an acyclic subgraph of G. A basis in the graphic matroid is a spanning tree of G; a circuit in this matroid is a cycle in G.

> The following natural greedy strategy computes a basis for any weighted matroid:

> Theorem 1. For any matroid M and any weight function w, GREEDYBASIS(M, w) returns a maximumweight basis of M.

> Cycle matroid: Given a graph with weighted edges, compute its maximum spanning tree. In this setting, the greedy algorithm is better known as Kruskal’s algorithm.

> Theorem 2. For any subset system S that is not a matroid, there is a weight function w such that GREEDYBASIS(S, w) does not return a maximum-weight set in S.

> The exchange condition for matroids turns out to be crucial for the success of this algorithm. A subset system is a finite collection S of finite sets that satisfies the heredity condition—If X ∈ S and Y ⊆ X , then Y ∈ S—but not necessarily the exchange condition.

### Contents (item by item, this topic's scope)

- The three matroid axioms (non-emptiness, heredity, exchange) — the structure this topic defines on top of the cut-property/safe-edge exchange argument already proved for Kruskal in the MST chapter.
- The graphic matroid, stated as exactly Kruskal's own independent sets (acyclic edge subsets) — used to show Kruskal's correctness (already proved via the cut property) is one instance of the general theorem, not a separate argument.
- `GREEDYBASIS` and Theorem 1 with its exchange-argument proof — the general theorem this topic proves on the graphic matroid specifically, by specializing the same proof technique already used for Kruskal.
- Theorem 2 (the converse: without the exchange property, greedy can be made to fail) — the structural reason coin-change and 0/1 knapsack, which are not matroids, have no such safety net.

## Andreas Klappenecker, "Giving Change: An Example of a Greedy Algorithm" (Texas A&M CSCE 411, lecture slides)

URL: https://people.engr.tamu.edu/andreas-klappenecker/csce411-f13/csce411-set5a.pdf
Version: Fall 2013 course slides, as hosted at people.engr.tamu.edu.

> Let v[1]=4; v[2]=3; v[3]=1; The algorithm yields 3 coins of change for C = 6 namely 6=4+1+1 Is this optimal?

> Greedy will fail in general. One can still find an optimal solution efficiently, but the solution is not unique.

> The greedy choice property is that a globally optimal solution can be arrived at by making a locally optimal (=greedy) choice.

### Contents (item by item, this topic's scope)

- The coin system {1, 3, 4}, target 6, with the greedy algorithm's own output (4+1+1, 3 coins) stated explicitly — the exact counter-example this topic's reel uses to show greedy failing on a non-matroid problem; `examples.py` computes the optimal (3+3, 2 coins) directly.
- The general statement that greedy fails on this coin system "in general" (not just for one unlucky target) — used to justify why this is a real counter-example and not a quirk of one number.
- The named "greedy-choice property" — the general condition (an optimal solution exists that starts with the greedy choice) this topic shows matroids guarantee automatically and coin-change/knapsack do not.

**Computed, not quoted.** The 0/1 knapsack counter-example (capacity 10, items (6,30)/(5,24)/(4,18): greedy-by-ratio picks only (6,30) for value 30, while (5,24)+(4,18) gives value 42 at weight 9) is plain arithmetic, verified directly in `examples.py` by brute-force search over all subsets rather than quoted from a source.
