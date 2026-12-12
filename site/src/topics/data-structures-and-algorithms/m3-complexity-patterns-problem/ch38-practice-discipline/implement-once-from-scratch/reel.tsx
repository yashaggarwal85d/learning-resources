import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Six structures (hash map, binary heap, B-tree, Dijkstra with a heap, LRU cache,
// quickselect) built once from a stated contract and invariant, then benchmarked
// against their closest standard-library counterpart (dict, heapq, bisect,
// functools.lru_cache). Every ratio, resize count and gap explanation is exact,
// computed and asserted in examples.py -- including the two real surprises the
// measurement turned up: the hash map's 17.6x gap (interpreter overhead and a
// probe sequence tuned over decades), and the B-tree actually beating bisect's
// sorted list, because insort's O(n) shift compounds to O(n^2) over many inserts
// while the B-tree's O(log n) insert compounds to O(n log n).

const reel: Reel = {
  steps: [
    {
      title: "A from-scratch hash map and Python's own dict, doing the identical hundred-thousand-key workload — same contract, same operations, and already a visible gap.",
      body: <>A hand-built hash map and Python's own dict, inserting and looking up a hundred thousand keys at once.</>,
      duration: 3.0,
      fig: 'RaceBegins',
      predict: {
        options: [
          { label: 'Within 2x as slow as dict' },
          { label: 'Between 2x and 10x as slow' },
          { label: 'More than 10x as slow — mostly interpreter overhead, not a worse algorithm', correct: true },
        ],
        explain: (
          <>
            17.6x. Every probe, hash call and comparison in the from-scratch map runs through the Python
            interpreter; dict's identical logic runs as compiled C. The gap is mostly the language, and partly
            decades of probe-sequence tuning — step 4 names both, separately.
          </>
        ),
      },
      Visual: S.RaceBegins,
    },
    {
      title: 'The build states its contract and its one invariant before the first key is inserted — this is once, not a draft followed by patches once a bug appears.',
      body: <>Buckets drawing in at the real starting size; a key hashing, probing with a jumping, never-repeating step, and landing.</>,
      duration: 2.8,
      fig: 'BuildFromContract',
      Visual: S.BuildFromContract,
    },
    {
      title: "CPython's own dict resizes at exactly this two-thirds threshold — and because each resize roughly doubles the table, the total rehashing work across many inserts stays bounded.",
      body: <>The load factor filling to two-thirds and locking on; the table doubling and every key re-landing, counted.</>,
      duration: 3.0,
      fig: 'ResizeAndAmortize',
      takeaway: 'Resizing is rare not because it is avoided, but because doubling makes its total cost, spread over every insert, a small constant.',
      Visual: S.ResizeAndAmortize,
    },
    {
      title: "dict is faster for reasons that are each individually real and individually citable — not because it's optimized.",
      body: <>The race from step 1 finishing; three cited reasons for the gap lighting up one at a time.</>,
      duration: 3.0,
      fig: 'RaceResolvesAndExplains',
      takeaway: 'A benchmark gap is not explained until it is explained by a specific, cited mechanism — language, algorithm engineering, or both, named separately.',
      Visual: S.RaceResolvesAndExplains,
    },
    {
      title: 'The LRU cache is the one true like-for-like comparison in this set, so its narrow gap is a real result, not a fluke.',
      body: <>Five more pairs racing at once: heap, B-tree, Dijkstra's loop, LRU cache, quickselect, each against its closest counterpart.</>,
      duration: 3.2,
      fig: 'FiveMoreAtOnce',
      predict: {
        options: [
          { label: 'The heap against heapq — "a heap is a heap"' },
          { label: 'The LRU cache against functools.lru_cache — confirmed the same dict-plus-linked-list shape', correct: true },
          { label: 'Quickselect against sorted(...)[k]' },
        ],
        explain: (
          <>
            The LRU cache, at 1.6x — the narrowest of the five. CPython's own _functoolsmodule.c confirms
            lru_cache's C implementation is a dict paired with a doubly-linked list, the identical shape built
            here by hand, so this is the one comparison where both sides are built the same way.
          </>
        ),
      },
      Visual: S.FiveMoreAtOnce,
    },
    {
      title: "Python's standard library has no ordered-map structure. bisect is the closest substitute, not a peer.",
      body: <>The B-tree's lookup and insert racing bisect's sorted list — and the from-scratch structure wins.</>,
      duration: 3.0,
      fig: 'NoOrderedMapAtAll',
      takeaway: 'When a library has nothing built for the comparison, the finding is the absence, not a verdict on the structure that has no peer to race.',
      Visual: S.NoOrderedMapAtAll,
    },
    {
      title: 'A benchmark only means what its two sides actually share.',
      body: <>The B-tree's reversal explained: insort's fast C-level shift still costs O(n) every insert, compounding to O(n²); the Dijkstra and quickselect pairs, isolated honestly.</>,
      duration: 3.0,
      fig: 'SharedOnlyWhatItMeasures',
      predict: {
        options: [
          { label: 'The from-scratch B-tree beating bisect is a bug in the measurement' },
          { label: "insort's per-call speed is fast, but it pays O(n) on every insert — O(n²) over many, against the B-tree's O(n log n)", correct: true },
          { label: 'bisect is simply a worse implementation than the B-tree' },
        ],
        explain: (
          <>
            Neither side is a bug. insort's single C-level memory move is genuinely fast per call — but it is
            O(n) every call, and across thousands of inserts that compounds to O(n²), while the B-tree's
            O(log n) insert compounds to O(n log n). Asymptotic complexity wins once n is large enough, even
            against a faster-per-call, partly-C operation.
          </>
        ),
      },
      Visual: S.SharedOnlyWhatItMeasures,
    },
    {
      title: 'Every ratio in this table is the minimum of repeated runs — not a single run, and not an average.',
      body: <>All six rows settling into one table, each with its ratio and, where found, its cited reason; a footer naming the method.</>,
      duration: 3.2,
      fig: 'SixRatiosOneMethod',
      takeaway: 'A benchmark is only as trustworthy as its method: the minimum of several runs, stated, beats one run called a result.',
      Visual: S.SixRatiosOneMethod,
    },
    {
      title: 'Six structures, built once and benchmarked, all pass their own asserts. That is not the same as being right.',
      body: <>The six structures as six icons, lighting in the order they were built, with the chapter's next discipline named underneath.</>,
      duration: 3.2,
      fig: 'BuiltOnceNowWhat',
      takeaway: 'Passing every test its author thought to write is not the same as being correct — the next discipline is arguing it, before anything is ever run.',
      Visual: S.BuiltOnceNowWhat,
    },
  ],
};

export default reel;
