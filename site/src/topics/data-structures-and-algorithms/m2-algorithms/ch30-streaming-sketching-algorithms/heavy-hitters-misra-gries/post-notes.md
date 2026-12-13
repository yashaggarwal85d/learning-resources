<section data-section="outcomes">

## Outcomes

By the end of this reel you can run Misra–Gries by hand on a short stream and state its deterministic error bound from the counter count alone; run SpaceSaving on the same stream and explain why its counters always over-estimate where Misra–Gries' always under-estimate; and merge two distributed summaries with the paper's actual algorithm — sum every counter, subtract the (k+1)-th largest, drop non-positives — and state why the combined bound still holds.

</section>

<section data-section="internals">

## Into the internals

SpaceSaving as described in this reel doesn't need a linear scan to find "the minimum counter" every update — that would cost O(k) per item, defeating the point of a small structure. Metwally, Agrawal and El Abbadi's own paper proposes a **Stream-Summary** structure for exactly this: buckets of equal-count elements kept in a sorted doubly linked list, so the minimum bucket is always the list's head, giving "constant amortized access cost" (the paper's own words) for finding and updating it. A plain binary heap would also find the minimum in O(log k), which is enough for correctness but not for the paper's own stronger constant-time claim — the two live-topic ids this reel uses, `amortized-cost` and `binary-heap`, describe exactly the gap between "a correct enough structure" and "the structure the paper actually builds."

</section>

<section data-section="lab">

## In the lab

`examples.py` runs both algorithms on a shared, seeded Zipf-weighted stream of 10,000 events over 200 URLs with k=10, and measures the real gap against the worst-case bound: Misra–Gries' worst-case bound is N/(k+1) = 909, but the measured maximum under-error on this stream is only 823; SpaceSaving's bound is N/m = 1000, and its measured maximum over-error is 884 — both bounds hold, both with room to spare. A separate, hand-built example with two small 4-item Misra–Gries summaries (7 combined distinct keys, more than k+1=4) exercises the general prune branch of the merge algorithm directly, confirming it drops exactly the keys the (k+1)-th-largest threshold says it should. Try it yourself: lower `k` in the shared-stream example and watch the worst-case bound grow linearly while the measured error grows much more slowly — the gap between "guaranteed" and "typical" only widens.

</section>

<section data-section="production">

## In production

Both algorithms are cash-register only — no decrements, tying back to the previous topic's model vocabulary — because the decrement-everyone rule and the replace-the-minimum rule each assume every arrival only adds. Apache DataSketches, a production sketching library used across Apache's big-data stack, ships a Frequent Items sketch whose own documentation states plainly that it "implements a variant of what is commonly known as the 'Misra-Gries algorithm'" and cites the same 1982 paper this topic builds from; its update rule — increment a tracked counter, or on reaching capacity decrement every counter (by an approximate median) and drop non-positive ones — is structurally the same "decrement everyone, never evict just one" shape taught in step 2.

</section>

<section data-section="frontier">

## At the frontier

Beyond the classical Misra–Gries and SpaceSaving pair, later work designs randomized variants with tighter expected error at the same space (Ting's Unbiased Space-Saving), and highly engineered implementations that trade a small amount of exactness for substantially better constant-factor speed on real hardware (the algorithm behind the DataSketches Frequent Items sketch, from a 2017 paper by Anderson, Bevan, Lang, Liberty, Rhodes and Thaler). Neither is built here; both are named so a reader knows this reel's two algorithms are a foundation, not the end of the line.

</section>

<section data-section="questions">

## Questions worth sitting with

- Step 5 showed Misra–Gries always under-estimates and SpaceSaving's monitored counters always over-estimate. If you needed a bound that could go either way but was on average tighter, could you build one from these two, and what would you give up to get it?
- The merge algorithm subtracts the (k+1)-th largest counter from every counter, not just the ones above some fixed threshold. Why does subtracting from every counter, including small ones that go negative and get dropped, matter for the bound's proof?
- This topic's structures track candidates by identity — an item is either in the table or it isn't. What would have to change about the update rule itself, not just the storage, to support items identified only by a hash that can collide?

</section>

<section data-section="next">

## Where this goes next

Misra–Gries and SpaceSaving answer one question — who are the frequent items — by keeping counters for candidates only, decided without hashing. That rule cannot support a decrement: there is no slot to find for an item it already evicted. The next structure answers a bigger question — the approximate count of every item, frequent or not, and in a stream that both adds and removes — by giving up the identity-indexed table for one indexed by a hash. Count-Min and CountSketch, next.

</section>
