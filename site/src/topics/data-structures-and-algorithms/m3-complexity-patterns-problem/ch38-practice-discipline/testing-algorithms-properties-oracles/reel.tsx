import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Property tests, differential tests and fuzzing, run for real against the six structures built in
// implement-once-from-scratch and argued correct in correctness-arguments-edge-cases. Every number
// here is examples.py's own output (Python 3.13.18, Hypothesis 6.173.2): quickselect against
// sorted(arr)[k], 300 generated arrays, zero disagreements; the binary heap and B-tree against their
// oracles, 500 generated cases each, zero disagreements; the hash map against dict with uniform-random
// keys, 500 generated operation sequences, zero disagreements; the same hash map with keys chosen to
// collide (multiples of 8), 500 generated sequences -- a real bug, shrunk by Hypothesis to the minimal
// four operations insert(8, 0), insert(0, 0), delete(8), lookup(0); fixed with a tombstone, the identical
// adversarial generator re-run for 1,000 examples finds nothing.

const reel: Reel = {
  steps: [
    {
      title: 'Two invariants were just proved on paper. Now a generator throws thousands of operations at all six structures anyway.',
      body: <>Quickselect's partition and the hash map's resize both have a proven invariant and a proven termination argument from last topic. Does generated testing find anything a hand-written proof and a hand-written edge-case table missed?</>,
      duration: 3.2,
      fig: 'ThousandsOfOperations',
      predict: {
        options: [
          { label: "No — they're already proven correct, there's nothing left to find" },
          { label: "Yes, but only in a structure topic 126's edge-case table didn't cover carefully", correct: true },
          { label: "Yes, and it breaks one of the two invariants topic 126 just proved" },
        ],
        explain: (
          <>
            Neither of the first two: the real finding breaks neither of topic 126's two proven
            invariants — it is a third structure's method, <code>delete</code>, that topic 126's
            edge-case table never ran at all. A generator finds a gap a hand-written table missed,
            not a hole in an argument already proved.
          </>
        ),
      },
      Visual: S.ThousandsOfOperations,
    },
    {
      title: 'A property test states what must hold for every input of a shape, and a generator tries thousands.',
      body: <>quickselect(arr, k) must equal sorted(arr)[k] for any array and any valid k; 300 generated arrays, including duplicate-heavy ones, all agree.</>,
      duration: 3.0,
      fig: 'PropertyAndOracle',
      Visual: S.PropertyAndOracle,
    },
    {
      title: 'A differential test replays the same operations on two implementations and flags the first disagreement, not just a final mismatch.',
      body: <>The hash map and a plain dict, the identical sequence of inserts, lookups and deletes, checked after every single operation, not only at the end.</>,
      duration: 3.0,
      fig: 'DifferentialFirstDisagreement',
      takeaway: 'Checking only the final state can hide a bug an earlier operation caused that a later one papers over.',
      Visual: S.DifferentialFirstDisagreement,
    },
    {
      title: 'With keys chosen to collide, Hypothesis finds a real disagreement — and shrinks it to four operations.',
      body: <>Keys drawn only from multiples of 8, so they land in the same initial bucket; the uniform-random version of this same test found nothing.</>,
      duration: 3.2,
      fig: 'FoundAndShrunk',
      predict: {
        options: [
          { label: 'A bug in the hash function' },
          { label: 'A bug in the resize threshold' },
          { label: 'A bug in delete', correct: true },
        ],
        explain: (
          <>
            A bug in <code>delete</code>: it clears a slot back to empty instead of leaving a marker,
            so the probe loop for a later key stops too soon. Shrunk to four operations: insert 8,
            insert 0, delete 8, lookup 0 — and lookup raises <code>KeyError</code> for a key that is
            still there.
          </>
        ),
      },
      takeaway: 'Shrinking turns an unreadable random failure into the smallest case that still shows the bug.',
      Visual: S.FoundAndShrunk,
    },
    {
      title: 'The fix: a tombstone, not an empty slot — and the same adversarial test, re-run, now passes clean.',
      body: <>delete marks the slot deleted instead of empty; lookup and insert both now keep probing past a deleted slot instead of stopping there. The exact same generator, 1,000 operations, passes.</>,
      duration: 3.0,
      fig: 'TombstoneFix',
      takeaway: 'A bug only logged, not fixed, is half the job: end at a passing re-run, not a report.',
      Visual: S.TombstoneFix,
    },
    {
      title: 'A fuzzer only checks for a crash or a hang — it would never have caught this bug, because nothing crashed.',
      body: <>Fuzzing quickselect with a duplicate-heavy array (topic 126's own finding: slow, not wrong) crashes nothing, so a fuzzer calls it fine — correctly. The hash map's delete bug never crashes either; it just raises the wrong exception.</>,
      duration: 3.2,
      fig: 'WhatFuzzingCatches',
      predict: {
        options: [
          { label: "A fuzzer would have caught it, since it tests hostile input too" },
          { label: "A fuzzer would not have caught it — it checks only for a crash or a hang, not a wrong answer", correct: true },
          { label: 'A fuzzer and a property test catch exactly the same bugs' },
        ],
        explain: (
          <>
            A fuzzer's only question is whether the program crashes or hangs. This bug raises a wrong
            exception where a value was expected — a crash of a kind, but not the kind a fuzzer's
            pass/fail check is built to notice; it needed a second implementation to disagree against.
          </>
        ),
      },
      Visual: S.WhatFuzzingCatches,
    },
    {
      title: "A property test checks against a rule, a differential test checks two sides agree, a fuzzer checks nothing crashes — three different catches, one chapter's example.",
      body: <>Three techniques, three different questions, run against the same six structures from this chapter.</>,
      duration: 3.2,
      fig: 'ThreeTechniquesCaught',
      takeaway: 'Property, differential and fuzz testing catch three different shapes of bug; running only one leaves the other two shapes uncovered.',
      Visual: S.ThreeTechniquesCaught,
    },
    {
      title: "Built once, argued correct, now tested by machine — and the chapter's practice discipline is complete except for doing it under a clock.",
      body: <>Built (implement-once-from-scratch), argued correct (correctness-arguments-edge-cases), tested by generated and adversarial input (this topic) — a chain of three disciplines, each catching what the one before it could not.</>,
      duration: 3.2,
      fig: 'PracticeDisciplineComplete',
      takeaway: 'Four disciplines catch what any one alone would miss: a build, an argument, a test, and speed under pressure.',
      Visual: S.PracticeDisciplineComplete,
    },
  ],
};

export default reel;
