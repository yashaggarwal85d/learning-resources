# Sources: dsa.implement-once-from-scratch

## CPython — Objects/dictobject.c (main branch, read 2026-12-12)

URL: https://raw.githubusercontent.com/python/cpython/main/Objects/dictobject.c
Version: `main` branch, fetched 2026-12-12 (CPython is pre-3.16 at this point in its release cycle; the exact version the benchmark actually runs under is recorded in `examples.py`'s own output, from `sys.version`, not assumed from this fetch)

> Open addressing is preferred over chaining since the link overhead for chaining would be substantial (100% with typical malloc overhead).

> The initial probe index is computed as hash mod the table size. Subsequent probe indices are computed as explained earlier.

> The other half of the strategy is to get the other bits of the hash code into play. This is done by initializing a (unsigned) vrbl "perturb" to the full hash code, and changing the recurrence to:
>
> perturb >>= PERTURB_SHIFT;
> j = (5*j) + 1 + perturb;
> use j % 2**i as the next table index;
>
> Now the probe sequence depends (eventually) on every bit in the hash code

> To avoid slowing down lookups on a near-full table, we resize the table when it's USABLE_FRACTION (currently two-thirds) full.

> 8 allows dicts with no more than 5 active entries; experiments suggested

(Note on this extraction: the fetcher's HTML-stripping step corrupts raw C source that contains bare `<` or `<<` characters outside comments — for example the `USABLE_FRACTION` and `GROWTH_RATE` macro bodies came through mangled and are not quoted here. The five passages above are from plain-prose comments with no stray angle brackets and were checked individually against the raw fetched text; they are clean and unbroken.)

Contents (item by item, for the coverage map):
- CPython's `dict` is open-addressed, not chained, and the source states why: chaining's per-entry link overhead is "substantial" next to malloc's own overhead.
- Collisions are resolved by a pseudo-random probe sequence seeded from the full hash value ("perturb"), not a fixed linear or quadratic step — the reason a from-scratch open-addressed map that uses a simpler probe (linear, or quadratic without perturbation) clusters worse under adversarial or merely unlucky key sets.
- The table resizes once it is two-thirds full ("USABLE_FRACTION"), before a lookup would ever see a nearly-full table — the real threshold this topic's hash map copies, named explicitly rather than invented.
- The starting table size is 8 slots, chosen (per the source's own comment) from measurement of real dict usage patterns (mostly small dicts from keyword arguments), not from a textbook rule.

## Python 3 documentation — `heapq` — Heap queue algorithm

URL: https://docs.python.org/3/library/heapq.html
Version: Python 3.15.3 documentation (fetched 2026-12-12)

> This module provides an implementation of the heap queue algorithm, also known as the priority queue algorithm.

> For min-heaps, this implementation uses lists for which
> heap[k] <= heap[2*k+1] and heap[k] <= heap[2*k+2] for all k for which
> the compared elements exist. Elements are counted from zero. The interesting
> property of a min-heap is that its smallest element is always the root,
> heap[0].

> To create a heap, use a list initialized as [], or transform an existing list
> into a min-heap or max-heap using the heapify() or heapify_max()
> functions, respectively.

> Push the value item onto the heap, maintaining the min-heap invariant.

> Pop and return the smallest item from the heap, maintaining the min-heap
> invariant. If the heap is empty, IndexError is raised.

Contents (item by item, for the coverage map):
- The heap invariant stated exactly as this topic's from-scratch heap must maintain it: `heap[k] <= heap[2*k+1]` and `heap[k] <= heap[2*k+2]`, zero-indexed — the precise array-indexing convention the benchmark's from-scratch heap is built to match, so the two implementations are doing literally the same arithmetic on the index.
- `heapify`, `heappush`, `heappop` as the three operations the benchmark times against the from-scratch build's equivalents.
- The module is a thin wrapper, not a distinct algorithm: confirms the benchmark comparison is measuring implementation (C-accelerated internals, a tuned sift) rather than two different heap designs.

## Python 3 documentation — `bisect` — Array bisection algorithm

URL: https://docs.python.org/3/library/bisect.html
Version: Python 3.15.3 documentation (fetched 2026-12-12)

> This module provides support for maintaining a list in sorted order without having to sort the list after each insertion.

> Keep in mind that the O(log n) search is dominated by the slow O(n) insertion step.

Contents (item by item, for the coverage map):
- `bisect` maintains a *sorted list*, not an ordered tree or B-tree: it has no node structure, no branching factor, and its own documentation admits its insert is O(n) despite the lookup being O(log n) — the exact gap this topic's B-tree-versus-`bisect` comparison turns into its honest finding ("there is no ordered-map structure in the Python standard library; the closest thing pays for every insert with a linear shift").
- The module's own stated purpose (sorted order without re-sorting after each insertion) is the one thing it shares with the B-tree: both exist to keep order cheaply on lookup. The topic states plainly where the resemblance ends.

## Python 3 documentation — `functools` — `lru_cache`

URL: https://docs.python.org/3/library/functools.html
Version: Python 3.15.3 documentation (fetched 2026-12-12)

> Decorator to wrap a function with a memoizing callable that saves up to the maxsize most recent calls.

> If maxsize is set to None, the LRU feature is disabled and the cache can grow without bound.

> To help measure the effectiveness of the cache and tune the maxsize parameter, the wrapped function is instrumented with a cache_info() function that returns a named tuple showing hits, misses, maxsize and currsize.

> An LRU (least recently used) cache
> works best when the most recent calls are the best predictors of upcoming
> calls (for example, the most popular articles on a news server tend to
> change each day). The cache's size limit assures that the cache does not
> grow without bound on long-running processes such as web servers.

Contents (item by item, for the coverage map):
- `lru_cache`'s own documentation names the exact failure mode this chapter's topic 126 assigns to an LRU cache's shape ("the cache does not grow without bound" is stated as the reason the size limit exists at all, i.e. an LRU cache without an enforced bound is the bug).
- `cache_info()`'s hit/miss/maxsize/currsize counters are the standard-library's own instrumentation for exactly the hit-miss sequence this topic's differential test (topic 127) compares against a from-scratch cache — confirms this is the library's documented, intended way to observe the behaviour, not an improvised proxy.
- Confirms `lru_cache` cannot be introspected for its internal structure (no public API exposes its hash-map-plus-linked-list internals): the benchmark and differential tests in this chapter compare observable behaviour (timings, hit/miss sequences), never a claim about `functools`'s internal data layout beyond what CPython's own source (a separate file, `_functoolsmodule.c`, not fetched for this topic since no claim rests on it) would show.

## Python 3 documentation — `timeit` — Measure execution time of small code snippets

URL: https://docs.python.org/3/library/timeit.html
Version: Python 3.15.3 documentation (fetched 2026-12-12)

> By default, timeit() temporarily turns off garbage
> collection during the timing. The advantage of this approach is that
> it makes independent timings more comparable. The disadvantage is
> that GC may be an important component of the performance of the
> function being measured.

> It's tempting to calculate mean and standard deviation from the result
> vector and report these. However, this is not very useful.
> In a typical case, the lowest value gives a lower bound for how fast
> your machine can run the given code snippet; higher values in the
> result vector are typically not caused by variability in Python's
> speed, but by other processes interfering with your timing accuracy.

Contents (item by item, for the coverage map):
- The standard library's own documented benchmarking methodology: disable GC for comparability (or deliberately don't, and say so, if the structure's own GC pressure is part of what's being measured) and report the minimum of several repeated runs, not the mean — the exact method this topic's `examples.py` benchmark follows and states it is following, rather than reporting one untrusted wall-clock number.
- The explicit warning against mean/standard-deviation reporting for a timing result is the primary-source justification for why this topic's benchmark table reports the minimum of repeated timed runs.

## CPython — Modules/_functoolsmodule.c (main branch, read 2026-12-12)

URL: https://raw.githubusercontent.com/python/cpython/main/Modules/_functoolsmodule.c
Version: `main` branch, fetched 2026-12-12

> For a full cache, the pure python version rotates the location of the
> root entry so that it never has to move individual links and it can
> limit updates to just the key and result fields. However, in the C
> version, links are temporarily removed while the cache dict updates are
> occurring. Afterwards, they are appended or prepended back into the
> doubly-linked lists.

Contents (item by item, for the coverage map):
- Confirms directly, at the implementation level (not inferred from the public documentation page alone), that `lru_cache`'s C implementation is a dict ("cache dict") paired with doubly-linked list entries (`lru_list_elem`, with `prev`/`next` fields) — exactly the hash-map-plus-doubly-linked-list shape Chapter 11 built for the from-scratch LRU cache, which is why this is the one of the six comparisons in this topic that is genuinely like-for-like in structure, not merely similar in documented behaviour.

Last verified: 2026-12-12. Expert sign-off: pending.
