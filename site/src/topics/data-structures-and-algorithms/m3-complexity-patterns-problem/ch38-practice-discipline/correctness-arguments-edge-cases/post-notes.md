<section data-section="outcomes">

## Outcomes

By the end of this reel you can state and prove a loop invariant and a termination argument for quickselect's partition and for the hash map's resize trigger, both built in the last topic; build an edge-case table (empty, one element, duplicates, sorted/reverse, overflow, maximal input) for a given structure and predict, before running it, which cases a naive implementation is likely to fail; and name the failure mode a given structure's shape most invites, with a reason tied to that structure, not a generic list repeated for every structure.

</section>

<section data-section="internals">

## Into the internals

A loop invariant and a loop variant are the two halves of a full correctness argument, in the formal sense Hoare logic gives them: the invariant (a property true before and after every iteration) proves the loop never computes the wrong thing, while the variant (a measure that strictly decreases and is bounded below) proves the loop eventually stops computing at all — a program can satisfy one without the other, and neither alone is a correctness proof. Quickselect's Lomuto partition satisfies both: its invariant (everything left of `store` is known less than the pivot) never breaks, and its variant (the size of the remaining sub-array) never fails to shrink by at least one element — which is exactly why the all-duplicate case, however slow, is not a counterexample to either half of the argument.

</section>

<section data-section="lab">

## In the lab

Measured directly on Python 3.13.18 (`examples.py`, this topic): quickselect on an all-duplicate array of 5,000 sevens, asked for the 2,500th-smallest, takes exactly 2,501 iterations of its main loop; a random array of the same size and the same k takes 19. That is 132x more iterations, not because anything is broken, but because every comparison ties, so `store` advances by exactly one element per pass instead of roughly halving the remaining range. The hash map's resize invariant was checked after every single one of 5,000 inserts, not just at the end, and held every time, across 10 resizes. Three real crashes were found by running the structures' own code on genuinely degenerate input: `BinaryHeap().pop()` on an empty heap raises `IndexError: 'pop from empty list'`; `quickselect([], 0)` raises `IndexError: 'list index out of range'`; and `LRUCache(0).put(1, 1)` raises `AttributeError`, not the more obvious-looking `KeyError` a first read of the code might suggest — tracing it shows the sentinel-node linkage breaks before the dictionary lookup that would have raised `KeyError` is ever reached. Run against a four-node graph with one negative edge, this implementation's own Dijkstra (with the visited-set optimisation) returns distance 6 for node 3; the brute-force, Bellman-Ford-shaped oracle from the same `examples.py` returns -93. Node 1 is marked visited with a worse distance before node 2's negative edge corrects it, and a visited node's outgoing edges are never re-explored — nothing crashes, nothing hangs, the answer is simply wrong.

</section>

<section data-section="production">

## In production

The B-tree built in the last topic has no delete or remove method at all — confirmed directly by inspecting its public interface (`insert`, `range_query`, nothing else) — which means any production use of this exact structure that expects removal would silently accumulate nodes that split but never merge or shrink, exactly the unbounded-resource-growth mode (CWE-400) this topic's catalogue names for it. Dijkstra's silent-wrong-answer mode is not a toy concern: any system that runs Dijkstra-shaped shortest-path code over data that might include a negative "weight" — a discount, a refund, a correction, a credit — inherits this exact risk, with no exception raised and no log line to notice.

</section>

<section data-section="frontier">

## At the frontier

Property-based testing and model checking are the industrial-strength version of the edge-case table this topic ran by hand: instead of a human listing empty, one-element, duplicate and maximal cases, a property-based test generates thousands of random and adversarially-shrunk inputs and checks a stated property (such as "quickselect's answer always equals `sorted(arr)[k]`") automatically, while a model checker can, for small enough state spaces, prove an invariant holds for every reachable state rather than the handful a person thought to try. The next topic, testing algorithms against properties and oracles, builds exactly this.

</section>

<section data-section="next">

## Where this goes next

Six structures, built once, now argued correct on paper — and an argument is only as good as the cases its author imagined. Every proof in this topic held up against reality, but every one of them was also checked by a human choosing which cases to run. The next discipline automates that choosing: property-based tests that generate the cases a person wouldn't think to try, checked against the same brute-force oracles this topic already built, plus differential testing against the standard library and fuzzing for crashes on genuinely adversarial input. Testing algorithms: properties and oracles, next.

</section>
