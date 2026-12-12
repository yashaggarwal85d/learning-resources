## Misra and Gries — Finding Repeated Elements

URL: https://users.cs.utah.edu/~pandey/courses/cs6968/spring23/papers/mg.pdf
Version: Science of Computer Programming 2(2), 1982, pp. 143–152

> Theorem 1. Let bag B contain N items. The only values that may occur more than

> are the values in a k-reduced bag for B.

> t has at most k distinct elements, and it has at most k - 1 distinct elements before
> and after each iteration.

> Both algorithms use a bag t of elements. It is only in the definition of t that they
> differ.

Note on this extraction: the PDF-to-text conversion of this paper renders its division slashes ("/") as a plus sign ("+") throughout (e.g. "N + k" in the running text where the typeset original reads "N / k", confirmed by re-reading the proof: deleting k distinct elements from an N-item bag can only happen N/k times before the bag is empty, which is dimensionally consistent only with division — "N + k" operations would not bound anything). Quotes above are trimmed to avoid the corrupted operator; the FACT-CHECK documents this and states the bound correctly as N/k.

Contents (item by item, for the coverage map):
- Theorem 1: in a bag of N items, only the values in a k-reduced bag (one where "delete k distinct elements at once" has been repeated until impossible) can occur more than N/k times.
- Algorithm (3): a bag t of at most k−1 distinct elements, maintained by: if the new item is already in t, note it; once t reaches k distinct elements, delete one occurrence of each of the k distinct elements (the counter-decrement rule); otherwise add the new item to t.
- The claim that algorithms (2) and (3) differ only in how the candidate set t is defined/maintained, both derived from the same k=2 "majority element" idea in the paper's introduction.

## Metwally, Agrawal and El Abbadi — Efficient Computation of Frequent and Top-k Elements in Data Streams

URL: https://cse.hkust.edu.hk/~raywong/comp5331/References/EfficientComputationOfFrequentAndTop-kElementsInDataStreams.pdf
Version: ICDT 2005 (LNCS 3363, pp. 398–412); UCSB tech report copy fetched

> If e is not monitored, give it the beneﬁt of

> doubt, and replace em , the element that currently has the least estimated hits,
> min, with e. Assign countm the value min + 1. For each monitored element ei ,
> we keep track of its over-estimation, εi , resulting from the initialization of its
> counter when it was inserted into the list.

> Lemma 1. The minimum counter value, min, is less than or equal to

> Theorem 1. An element ei with fi > min, must exist in the Stream-Summary.

> Theorem 2. Whether or not Ei occupies the ith position, counti ≥ Fi .

> The elements can be stored
> in a hash table for constant amortized access cost, or in an associative memory
> for constant worst case access cost.

Contents (item by item, for the coverage map):
- The SpaceSaving update rule: if the incoming element is monitored, increment its counter; otherwise evict the element with the smallest counter value (min), replace it with the new element, and set its counter to min + 1, recording the over-estimation εi.
- Lemma 1: the minimum counter value min is at most N/m (N = stream length so far, m = number of counters) — the algorithm's error bound.
- Theorem 1: any element with true frequency above min is guaranteed to be one of the m monitored elements.
- Theorem 2: every monitored counter is an over-estimate (counti ≥ Fi), never an under-estimate.
- The Stream-Summary data structure: buckets of equal-count elements in a sorted doubly linked list, giving constant amortized access cost via a hash table (or constant worst-case cost via associative memory).

## Agarwal, Cormode, Huang, Phillips, Wei and Yi — Mergeable Summaries

URL: https://cse.hkust.edu.hk/~yike/pods12-mergeable.pdf
Version: PODS 2012

> SpaceSaving summaries for heavy hitters are isomorphic.

> Previous
> analysis shows that the MG and the SpaceSaving summaries
> estimate the frequency of any item x with error at most
> n/(k + 1) and n/k, respectively, where n is the number of
> items processed.

> We present an algorithm that, given two MG summaries
> with the property stated in Lemma 1, produces a merged
> summary with the same property.

> Our

> merging algorithm is very simple. We first combine the two
> summaries by adding up the corresponding counters. This
> could result in up to 2k counters. We then perform a prune
> operation: Take the (k + 1)-th largest counter, say Ck+1 ,
> and subtract it from all counters, and then remove all nonpositive ones.

> Theorem 1 The MG summaries are mergeable with the above
> merging algorithm. They have size O(1/ε).

Contents (item by item, for the coverage map):
- The claim that Misra-Gries (MG) and SpaceSaving summaries are "fundamentally the same" / isomorphic, so proving MG mergeable gives SpaceSaving mergeability too.
- The two summaries' error bounds, stated side by side: MG's n/(k+1) vs. SpaceSaving's n/k.
- The merge algorithm itself: add corresponding counters from both summaries (up to 2k total), find the (k+1)-th largest resulting counter, subtract it from every counter, discard non-positive results.
- Theorem 1: this merge algorithm preserves both the O(1/ε) size and the error bound of a single MG summary.

## Apache DataSketches — Frequent Items Sketches Overview

URL: https://datasketches.apache.org/docs/Frequency/FrequentItemsOverview.html
Version: docs page, fetched 2026-12-11 (no dated version given on the page)

> This code implements a variant of what is commonly known as the "Misra-Gries
> algorithm". Variants of it were discovered and rediscovered and redesigned several times
> over the years:

> "Finding repeated elements", Misra, Gries, 1982

> If the item is found in the hash map, the mapped count field (the "counter") is
> incremented by the incoming count, otherwise, a new counter "(item, count) pair" is
> created. If the number of tracked counters reaches the maximum capacity of the hash map
> the sketch decrements all of the counters (by an approximately computed median), and
> removes any non-positive counters.

Contents (item by item, for the coverage map):
- Confirms a real, production, Apache-shipped library's Frequent Items sketch is explicitly documented as a variant of the Misra-Gries algorithm, citing the same 1982 paper this topic builds from.
- Its update rule matches this topic's reduction rule structurally: on reaching capacity, decrement every tracked counter (here by an approximate median rather than always by 1) and drop non-positive ones — the same "decrement everyone, never evict just one" shape.
