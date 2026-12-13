## Wikipedia — "Loop invariant"

URL: https://en.wikipedia.org/wiki/Loop_invariant
Version: fetched 2026-12-12, the page as currently published

> In computer science, a loop invariant is a property of a program loop that is true before (and after) each iteration. It is a logical assertion, sometimes checked with a code assertion.

> The loop invariants will be true on entry into a loop and following each iteration, so that on exit from the loop, both the loop invariants and the loop termination condition can be guaranteed.

### Contents (item by item, this topic's scope)

- The definition itself: a property true before and after every iteration, strong enough that invariant-plus-exit-condition implies the result. Used to state the shared shape of this topic's two proved invariants (quickselect's partition, the hash map's resize threshold).
- The worked `max()` example, where the same assertion appears at the top and bottom of the loop body, unchanged — used as the model for how this topic states (not merely asserts) its two invariants.

### Red team note on this source

The page's own `max()` example is read for its *shape* (invariant stated once, shown true at both ends of the loop body), not quoted as the content of this topic's invariants — the two invariants this topic proves are this chapter's own (quickselect's partition, the hash map's resize), checked directly against topic 125's `examples.py` code, not against this page.

## Wikipedia — "Loop variant"

URL: https://en.wikipedia.org/wiki/Loop_variant
Version: fetched 2026-12-12, the page as currently published

> In computer science, a loop variant is a mathematical function defined on the state space of a computer program whose value is monotonically decreased with respect to a (strict) well-founded relation by the iteration of a while loop under some invariant conditions, thereby ensuring its termination.

> A basic property of a well-founded relation is that it has no infinite descending chains. Therefore a loop possessing a variant will terminate after a finite number of iterations, as long as its body terminates each time.

### Contents (item by item, this topic's scope)

- The termination-argument shape this topic uses throughout: a measure that strictly decreases each iteration, bounded below (here, by zero), so no infinite descent is possible. Used for both of this topic's termination arguments (quickselect's shrinking sub-array, the resize sequence's bounded rehash total).

### Red team note on this source

This page's formal "variant" is more general than this topic needs (transfinite variants, well-founded relations beyond the integers); this topic only uses the practical, non-negative-integer case the page itself names as the common one ("a bound function"), matching how both of this topic's own measures are defined.

## CWE-193 — "Off-by-one Error"

URL: https://cwe.mitre.org/data/definitions/193.html
Version: fetched 2026-12-12, CWE 5.0

> A product calculates or uses an incorrect maximum or minimum value that is 1 more, or 1 less, than the correct value.

### Contents (item by item, this topic's scope)

- The canonical definition of "off-by-one", used verbatim as this topic's name for the first entry in the failure-mode catalogue (a loop bound one too far or too short).

### Red team note on this source

MITRE's own demonstrative examples are buffer-sizing bugs in C; this topic's own off-by-one case (named on quickselect's and the hash map's loop bounds) is independently reasoned about Python code, not inferred from MITRE's C examples — the definition is general-purpose and applies to any language's loop bounds, which is why it's cited for the definition only.

## CWE-835 — "Loop with Unreachable Exit Condition ('Infinite Loop')"

URL: https://cwe.mitre.org/data/definitions/835.html
Version: fetched 2026-12-12, CWE 5.0

> The product contains an iteration or loop with an exit condition that cannot be reached, i.e., an infinite loop.

### Contents (item by item, this topic's scope)

- The canonical definition used for the failure-mode catalogue's second entry: a termination measure that does not actually decrease, or decreases but is not bounded below.

### Red team note on this source

Used for the definition only; the specific loops this topic names as at risk (a naive Lomuto partition on an all-duplicate array, a resize loop with a miscounted threshold) are this chapter's own, verified directly in `examples.py`, not MITRE's demonstrative examples.

## CWE-400 — "Uncontrolled Resource Consumption"

URL: https://cwe.mitre.org/data/definitions/400.html
Version: fetched 2026-12-12, CWE 5.0

> The product does not properly control the allocation and maintenance of a limited resource.

### Contents (item by item, this topic's scope)

- The canonical definition used for the failure-mode catalogue's fifth entry (unbounded resource growth), applied here to a cache that never evicts, not to the memory-safety examples MITRE's own page catalogues.

### Red team note on this source

MITRE's examples are mostly network- and memory-allocation-facing; this topic narrows the same definition to one concrete, in-scope case (an LRU cache whose eviction is forgotten, so it grows without bound), which is this chapter's own reasoning, not MITRE's example set.

Not a fetched source, but the primary one for every structure this topic argues about: `implement-once-from-scratch/examples.py` (topic 125). The hash map, quickselect, B-tree, Dijkstra, LRU cache and heap built in topic 125 are read and run directly, and this topic's invariant/termination proofs and edge-case table are checked against that real code (see `FACT-CHECK.md`), not against a textbook's generic version of these algorithms.
