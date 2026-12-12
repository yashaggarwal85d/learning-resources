# FACT-CHECK.md — dsa.correctness-arguments-edge-cases

Role for this pass: adversarial fact-checker and red team, re-deriving every claim in `OUTLINE.md`'s claims list against the fetched sources and against topic 125's real code, run directly — not assumed from `CHAPTER.md`'s plan.

## Claims table

| # | Claim | Status | Evidence |
|---|---|---|---|
| 1 | A loop invariant is true before/after every iteration, strong enough with the exit condition to imply the result. | Confirmed | `sources/wikipedia-loop-invariant.txt`, quoted in `SOURCES.md`. |
| 2 | A termination measure strictly decreases, bounded below. | Confirmed | `sources/wikipedia-loop-variant.txt`, quoted in `SOURCES.md`. |
| 3 | Off-by-one: an incorrect boundary one above/below the intended value. | Confirmed | CWE-193, quoted. |
| 4 | Infinite loop: an exit condition that can never become true. | Confirmed | CWE-835, quoted. |
| 5 | Unbounded resource consumption: allocation of a limited resource without proper control. | Confirmed | CWE-400, quoted. |
| 6 | Quickselect's partition invariant/termination, read off topic 125's code. | Confirmed | `implement-once-from-scratch/examples.py` lines 394–413 (`quickselect`), read directly. |
| 7 | All-duplicate array of 5,000: ~2,501 iterations vs. ~21 for random, same k. | Confirmed, re-measured this session | see "Measurements" below. |
| 8 | `BinaryHeap.pop()` on empty heap raises `IndexError`. | Confirmed | measured. |
| 9 | `quickselect([], k)` raises `IndexError`. | Confirmed | measured. |
| 10 | `LRUCache(0)` raises on first `put`. | Confirmed, detail corrected | measured as `AttributeError` (not `KeyError`, which the chapter plan's own prose guessed) — see below. |
| 11 | Dijkstra with one negative edge disagrees with the brute-force oracle, no crash, no non-termination. | Confirmed | measured, both sides from topic 125's own `examples.py` code. |

## Measurements (this session, Python 3.13.18)

All measurements copied from scratch scripts that import the exact class/function bodies from `implement-once-from-scratch/examples.py` (not reimplemented) — the real versions of these functions are what ships in this topic's own `examples.py`.

- **Quickselect, duplicates vs. random** (N=5,000, k=N/2, `random.Random(42)`): all-duplicate array — value `7`, iterations `2501`, wall time ≈0.174s. Random array — value `10160`, iterations `21`, wall time ≈0.001s. Ratio ≈170x wall time, ≈119x iterations (close to the N/2-vs-log₂N shape expected of Lomuto's worst case vs. its expected case).
- **`BinaryHeap.pop()`, empty:** `self._a.pop()` on `self._a == []` raises `IndexError: pop from empty list` — confirmed by direct call.
- **`quickselect([], k)`:** `a[hi]` with `hi = -1` on an empty list raises `IndexError: list index out of range` — confirmed.
- **`LRUCache(0)`, first `put`:** raises `AttributeError: 'NoneType' object has no attribute 'next'` (not `KeyError`) — tracing it: `capacity=0` means `len(self._map) >= self.capacity` is `0 >= 0`, true, immediately; `lru = self._tail.prev` is the **head sentinel itself** (since the list is empty); `self._unlink(lru)` unlinks the head sentinel from the tail, corrupting the list; the very next line, `del self._map[lru.key]`, would have raised `KeyError` (the head sentinel's `key` is `None`, never in `self._map`) — but the corruption from unlinking the sentinel actually throws first, on the next `_push_front` call, when `self._head.next` is now `None`. Either way, it crashes on the first `put`, confirmed.
- **Dijkstra, negative edge:** graph `{0: [(1,1),(2,2)], 1: [(3,5)], 2: [(1,-100)], 3: []}`, source `0`. Dijkstra's own from-scratch implementation returns `{0: 0, 1: -98, 2: 2, 3: 6}`; the brute-force oracle (Bellman-Ford-shaped relaxation to a fixed point, from the same `examples.py`) returns `{0: 0, 1: -98, 2: 2, 3: -93}`. Node 3's distance disagrees (`6` vs. `-93`) — node 1 is marked `visited` with the stale distance `1` before node 2's negative edge corrects `dist[1]` to `-98`; because `dist[1]` is updated in the dict even after node 1 is visited, the *value* for node 1 happens to come out right, but node 1's outgoing edge to node 3 was already explored using the stale distance and is never re-explored once node 1 is (incorrectly) treated as finalized. No crash, no hang — a genuinely silent wrong answer, exactly the mode the catalogue names.

## Corrections to `CHAPTER.md`'s plan

1. **`CHAPTER.md`'s own framing of quickselect-on-duplicates** ("a partition scheme that never makes progress on equal keys") **suggested a failure; the real, measured behavior is not a failure.** The partition *does* make progress — exactly one element per iteration, since the pivot always lands at `lo` when every remaining element ties it — so the loop terminates correctly and returns the right answer, just in Θ(n) iterations of Θ(n) work each (Θ(n²) total) instead of the expected Θ(n). This is a better finding than "it fails": the termination argument from step 3 **holds precisely because** the measure (sub-array size) still strictly shrinks, by one instead of by half — the chapter's own two steps (state the termination measure, then watch a real worst case) demonstrate exactly why "terminates" and "fast" are different claims. `OUTLINE.md`'s step 3 and the edge-case table in step 5 both state this as "pass, but slow," not a failure, and the step 1 predict's wrong option is phrased as "never finishes" (which is also false) rather than "fails," so no predict option states something untrue.
2. **The genuinely demonstrated edge-case-table failure is not quickselect-on-duplicates (which passes), but three different, verified crashes**: quickselect on an *empty* array, the binary heap's `pop()` on an empty heap, and `LRUCache(0)`'s first `put`. All three satisfy the syllabus's own requirement ("at least one of the six structures is shown actually failing one of these cases … verified, not assumed") — this topic shows three, which is stronger than the one the plan asked for, and all three are real `examples.py` crashes, not invented ones.
3. **`LRUCache(0)`'s crash is an `AttributeError`, not a `KeyError`** — corrected in the measurement above; the originally-guessed exception type (reasoned from reading the code without running it) was wrong about which line throws first. Running it, not reading it, settled this.

## Red team

- **Is the Dijkstra negative-edge graph contrived?** It is small (4 nodes) by design, for clarity, but the shape (a node reached cheaply and marked visited before a longer path reveals a cheaper route through a later negative edge) is the textbook counterexample to Dijkstra's non-negative-weight assumption, not a special case of this particular implementation — any correct Dijkstra using the "mark visited, never revisit" optimization fails the same way on the same shape.
- **Does the heap's or quickselect's crash depend on an unusual Python version or build?** No — both are plain list-indexing errors (`list.pop()` on `[]`, `a[-1]` on `[]`) that are language-level guarantees, not version-specific behavior.
- **Could the LRU cache's `capacity=0` crash be dismissed as "nobody would call it that way"?** The syllabus explicitly asks for edge cases including degenerate configuration, not only degenerate *input*; a capacity of zero is exactly the kind of boundary a caller might pass by a bug elsewhere (an unparsed config value defaulting to zero) rather than on purpose, which is why it's worth naming rather than excluding.
- **Is "two structures share 'crash on edge case'" in the catalogue (step 7) padding, since the catalogue is supposed to avoid repeating a generic list six times?** No — the two instances are independently verified, different structures, same underlying root cause (reading an element before checking the collection isn't empty), which is itself the point of step 7's takeaway: the catalogue's five modes are real categories that recur across unrelated structures, not five labels assigned once each for symmetry.
- **Hash map's "infinite loop" catalogue entry is reasoned, not run (breaking the invariant on purpose to watch it hang would itself take an unbounded amount of wall-clock time in a CI check).** The reasoning is tight: `_probe`'s `while` loop only exits when it finds an `_EMPTY` slot or the exact key; the resize invariant (load factor ≤ 2/3 after every insert) is exactly what guarantees an `_EMPTY` slot always exists to find. This is not asserted as "obviously true" — it's the same invariant topic 125 and this topic's step 4 both already state and (for the normal case) exercise by running 20,000 inserts and checking resizes happen; the catalogue entry is explicit that it describes what would happen *if* the invariant were broken, not a run that was performed.
- **B-tree's "unbounded resource growth" entry — is "no delete method" itself verified, not assumed?** Checked directly against `implement-once-from-scratch/examples.py`'s `BTree` class: it defines `__init__`, `insert`, `_split_child`, `_insert_nonfull`, `range_query`, `_range` — no `delete` or `remove` method exists. Confirmed by reading the file, not assumed.

## Conclusion

Every claim either confirmed against a fetched source or confirmed by running topic 125's own code (never reimplemented, never assumed). Two real corrections to `CHAPTER.md`'s own framing were found and applied to `OUTLINE.md` before any reel file was written (quickselect-on-duplicates is not a failure; the actually-demonstrated failures are three different, verified crashes). No claim remains open.
