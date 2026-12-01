<section data-section="outcomes">

## After this topic you can

- State why a fast pointer moving twice as fast as a slow one, both starting at the same place,
  must meet the slow pointer inside a cycle if one exists, and derive this from the fact that
  their gap grows by exactly 1 every step.
- Derive the cycle-start-finding trick (reset one pointer to the head, advance both by one) from
  the distance equation relating the tail length, the cycle length, and the meeting point.
- Contrast Floyd's fixed 2x speed ratio with Brent's power-of-two-phased approach, and state
  Brent's own claimed average-case speedup.
- Apply the identical two-pointer machinery to two different ends: finding a linked list's middle
  in one pass, and finding an array's duplicate value by treating the array as an implicit linked
  list.

</section>

<section data-section="internals">

## Into the internals

### The cycle-start proof, in full

Let `a` be the tail length (steps from the head to the cycle's entrance) and `L` be the cycle's
length. When the slow and fast pointers first meet, the slow pointer has taken some number of
steps that can be written `a + xL + b`, where `b` is how far past the entrance the meeting point
sits and `x` counts how many full laps slow has made since entering the cycle. The fast pointer,
having taken exactly twice as many steps, has traveled `a + yL + b` for some lap count `y`. Setting
`a + yL + b = 2(a + xL + b)` and solving gives `a = (y - 2x)L - b` — in other words, `a` is
congruent to `-b` modulo `L`. That is exactly why resetting one pointer to the head and walking
both one step at a time works: the reset pointer needs `a` steps to reach the entrance, and the
pointer already `b` steps past the entrance needs `a` more steps to lap all the way back around to
it, because `a ≡ -b (mod L)`. On the worked list in this topic (`1, 2, 3, 4, 5, 6`, cycle `3, 4, 5,
6`, tail length `a = 2`), the meeting point sits 2 steps past the entrance (`b = 2`), and phase 2
takes exactly 2 steps — matching the formula with room to spare.

</section>

<section data-section="lab">

## In the lab

Run `examples.py`. It builds the hand-traced cyclic list from this topic (`1, 2, 3, 4, 5, 6`, node
6 rewired to point back at node 3) and runs both Floyd's two-phase algorithm and Brent's algorithm
on it, asserting they report the identical cycle length (4) and tail length (2), and that Brent's
evaluation count (15) is lower than Floyd's (20) on this instance. It solves middle-of-list on
algo.monster's own two canonical instances (`1, 2, 3, 4, 5` → 3; `1, 2, 3, 4, 5, 6` → 4) and
cross-checks both against a brute-force length-then-index approach. It solves find-the-duplicate-
number on `nums = [1, 3, 4, 2, 2]` (duplicate 2) via the implicit-linked-list version of Floyd's
algorithm, cross-checking against an O(n^2) brute-force scan on that instance and on 30 randomly
generated valid instances. A final loop cross-checks Floyd's and Brent's against each other on 30
random cyclic lists of varying tail and cycle length, confirming they always agree.

The find-the-duplicate-number instance has a second, slower correct approach worth naming:
binary search over the value range `[1, n]`, counting how many array entries are `<=` each
candidate midpoint. That approach costs `O(n log n)` time, since every one of its `O(log n)`
iterations re-scans the whole array — the implicit-linked-list version in `examples.py` is the one
that gets to `O(n)` by walking the array only a constant number of times per pointer, not by
avoiding the scan altogether.

</section>

<section data-section="production">

## In production

### Where cycle detection shows up outside interview problems

Any system that builds a graph of references and must guarantee it never walks that graph forever
needs a cycle check: a `.gitignore`-style symlink resolver that must refuse to follow a loop back
into itself, a build system's dependency graph that must reject a circular dependency before it
hangs a build, or a garbage collector's reachability walk that must not re-visit the same object
forever once a reference cycle exists. Any of these could use a hash set of visited nodes instead
— and many production systems do, trading the O(1)-space elegance of the tortoise-and-hare
approach for the simplicity of "just remember what you've seen," which is the right trade when
memory is cheap and reference objects don't support O(1) traversal in the first place (object
identity, not sequential position, is the thing being compared). The fast/slow approach earns its
place specifically when the sequence is cheap to step through and memory genuinely matters, which
is exactly the situation a pseudorandom sequence modulo a very large number creates.

</section>

<section data-section="frontier">

## At the frontier

### Pollard's rho: where Brent's variant actually gets used

Pollard's rho factorization algorithm (a later, skipped syllabus topic: "Miller–Rabin and
Pollard's rho") treats a pseudorandom sequence modulo the number being factored as the implicit
cycle, and the key insight is that a repeated value in that sequence reveals a nontrivial factor
via a greatest-common-divisor computation. Brent's variant exists because, in exactly this
setting, every function evaluation is expensive (a modular multiplication), so a cycle-detection
algorithm that needs fewer evaluations directly speeds up factorization — which is precisely the
motivation stated in Brent's own 1980 paper, and precisely why this topic's Brent's-algorithm step
cites a factorization speedup rather than a generic "faster" claim.

</section>

<section data-section="next">

## Where this goes next

Every pointer pair in this topic moved at a fixed, predetermined speed relative to the other —
1x and 2x, or Brent's phased variant on the same fixed ratio over time. The next topic drops that
assumption entirely: two pointers that bound a window whose size grows and shrinks based on what's
inside it, not on a fixed speed relationship between the two ends.

</section>
