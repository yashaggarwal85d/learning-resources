# Sources: dsa.dp-state-design

## Jeff Erickson, CS 473: Fundamental Algorithms, Fall 2011, Lecture 7 notes: "Binary Search, Introduction to Dynamic Programming"

URL: https://courses.grainger.illinois.edu/cs473/fa2011/lec/07_notes.pdf
Version: CS 473, University of Illinois, Fall 2011 (lecture of September 15, 2011; the course was later renumbered CS 573/CS 374 — the same authorial lineage already used for this domain's matroid and Huffman sources).

> Dynamic Programming : problem reduced to multiple (typically) dependent or overlapping sub-problems. Use memoization to avoid recomputation of common solutions leading to iterative bottom-up algorithm.

> Fibonacci numbers defined by recurrence:
> F (n) = F (n − 1) + F (n − 2) and F (0) = 0, F (1) = 1.

> Running time? Let T (n) be the number of additions in Fib(n).
> T (n) = T (n − 1) + T (n − 2) + 1 and T (0) = T (1) = 0
> Roughly same as F (n)
> T (n) = Θ(φn )
> The number of additions is exponential in n. Can we do better?

> (A) Recursive algorithm is computing the same numbers again and again.
> (B) Iterative algorithm is storing computed values and building bottom up the final value. Memoization.
> Dynamic Programming: Fnding a recursion that can be effectively/efficiently memoized. Leads to polynomial time algorithm if number of sub-problems is polynomial in input size.

> (A) Explicit memoization or iterative algorithm preferred if one can analyze problem ahead of time. Allows for efficient memory allocation and access.
> (B) Implicit and automatic memoization used when problem structure or algorithm is either not well understood or in fact unknown to the underlying system.

## Jeff Erickson, CS 473: Fundamental Algorithms, Fall 2011, Lecture 8 notes: "Dynamic Programming: Longest Increasing Subsequence, Weighted Interval Scheduling"

URL: https://courses.grainger.illinois.edu/cs473/fa2011/lec/08_notes.pdf
Version: CS 473, University of Illinois, Fall 2011 (lecture of September 27, 2011).

> Correctness: Via induction following the recursion
> Running time: O(n2 ), Space: Θ(n)

> Correctness: Via induction following the recursion (take 2)
> Running time: O(n2 ), Space: Θ(n2 )

> A generic strategy for computing solutions in dynamic programming:
> (A) Keep track of the decision in computing the optimum value of a sub-problem. decision space depends on recursion
> (B) Once the optimum values are computed, go back and use the decision values to compute an optimum solution.

> Observation 8.2.5 Solution can be obtained from M [] in O(n) time, without any additional information
> findSolution( j )
> if (j = 0) then return empty schedule
> if (vj + M [p(j)] > M [j − 1]) then
> return findSolution(p(j)) ∪ {j}
> else
> return findSolution(j − 1)

## MIT OpenCourseWare, 6.006 Introduction to Algorithms, Fall 2011, Lecture 19: "Dynamic Programming I: Memoization, Fibonacci, Shortest Paths, Guessing"

URL: https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/b6d4083131dd16e7d97f56d04b6e858f_MIT6_006F11_lec19.pdf
Version: 6.006, MIT OpenCourseWare, Fall 2011.

> “Bellman . . . explained that
> he invented the name ‘dynamid programming’ to hide the fact that he was doing mathe

> matical research at RAND under a Secretary of Defense who ‘had a pathological fear and
> hatred of the term, research’. He settled on the term ‘dynamic programming’ because it
> would be difficult to give a ‘pejorative meaning’ and because ‘it was something not even a
> Congressman could object to’ ” [John Rust 2006]

> * DP ≈ “controlled brute force”
> * DP ≈ recursion + re-use

> • =⇒ ﬁb(k) only recurses ﬁrst time called, ∀k
> • =⇒ only n nonmemoized calls: k = n, n − 1, . . . , 1
> • memoized calls free (Θ(1) time)
> • =⇒ Θ(1) time per call (ignoring recursion)

> • exactly the same computation as memoized DP (recursion “unrolled”)
> • in general: topological sort of subproblem dependency DAG

> • practically faster: no recursion
> • analysis more obvious
> • can save space: just remember last 2 ﬁbs =⇒ Θ(1)

> • path is
> shortest s → u path + edge (u, v)
> # by optimal substructure
