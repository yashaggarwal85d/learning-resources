import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Every traced instance reused exactly from examples.py, hand-verified by direct execution: the
// cyclic list L1 = 1, 2, 3, 4, 5, 6 with node 6's next rewired to node 3 (tail a = 2, cycle length
// L = 4; Floyd's phase 1 meets at node 5 after 4 steps; phase 2 meets at node 3, the cycle's
// start, after 2 steps); Brent's algorithm on the same L1 (15 function evaluations, versus
// Floyd's 20 when asked to report both lambda and mu); algo.monster's own two middle-of-list
// instances (1, 2, 3, 4, 5 -> middle 3; 1, 2, 3, 4, 5, 6 -> middle 4); AlgoMaster.io's own
// find-the-duplicate-number instance generalized to nums = 1, 3, 4, 2, 2 (duplicate 2, phase 1
// meets at index 4 after 4 steps, phase 2 meets at index 2 after 3 steps).

const reel: Reel = {
  steps: [
    {
      title: 'A linked list with a loop, and no second pass or extra memory allowed.',
      body: <>Six boxes, each pointing to the next — and the last one points back into the middle. A hash set of visited nodes would catch this, but it costs O(n) memory. Can two pointers do it in O(1)?</>,
      duration: 4.5,
      fig: 'OpeningProblem',
      Visual: S.OpeningProblem,
    },
    {
      title: 'A slow marker and a fast marker both start at node 1. Will they ever land on the same node together?',
      body: <>Slow moves one step at a time, fast moves two. Both start at node 1. Will they ever be at the same node at the same time?</>,
      duration: 2.5,
      fig: 'PredictMeeting',
      predict: {
        options: [
          { label: 'Yes — they must', correct: true },
          { label: "No — fast just loops past slow forever" },
          { label: 'Only if the cycle length is even' },
          { label: "Can't tell without knowing where the cycle starts" },
        ],
        explain: (
          <>
            The gap between them grows by exactly 1 every step. Once both are inside a cycle of
            finite length, that growing gap is forced to hit a multiple of the cycle length —
            which means landing back on 0. They have no way to avoid colliding.
          </>
        ),
      },
      Visual: S.PredictMeeting,
    },
    {
      title: 'The slow marker takes one step, the fast one takes two, until they land on the same node.',
      body: <>The full trace: four steps, and the two markers land together — but not at the cycle's start.</>,
      duration: 5,
      fig: 'FloydPhase1',
      takeaway: "The meeting point can be anywhere inside the cycle — almost never the start.",
      Visual: S.FloydPhase1,
    },
    {
      title: 'Reset one marker to node 1. Move both one step at a time. Where will they meet now?',
      body: <>Both markers just met at node 5, inside the cycle. Reset one of them to node 1, then move both one step at a time. Where do they meet this time?</>,
      duration: 2.5,
      fig: 'PredictCycleStart',
      predict: {
        options: [
          { label: "At the cycle's start, node 3", correct: true },
          { label: 'Back where they just met, node 5' },
          { label: 'At node 1 again' },
          { label: "Nowhere — they'll drift apart" },
        ],
        explain: (
          <>
            The distance from the head to the cycle's entrance and the distance the fast marker
            still owes to lap back around to that entrance are tied together by the same modular
            relationship that forced the first meeting — so walking both by one step lands them on
            the entrance at exactly the same time.
          </>
        ),
      },
      Visual: S.PredictCycleStart,
    },
    {
      title: "Reset, then walk together: both markers land on the cycle's entrance at the same time.",
      body: <>Two more steps, and both markers are standing on node 3 — the cycle's actual start.</>,
      duration: 4,
      fig: 'FloydPhase2',
      takeaway: 'The same gap-growth argument that forced the first meeting forces this one too.',
      Visual: S.FloydPhase2,
    },
    {
      title: "Brent's variant finds the same answer with a different rhythm: hold, then leap in doubling blocks.",
      body: <>Instead of a fixed speed ratio, Brent's algorithm freezes one marker at the start of a doubling block while the other runs ahead — finding the same cycle length and start with fewer calls to "next."</>,
      duration: 5,
      fig: 'BrentVariant',
      takeaway: "Same guarantee, fewer calls during the search — the fixed ratio was never the only way.",
      Visual: S.BrentVariant,
    },
    {
      title: 'The same two markers, now hunting a middle instead of a cycle.',
      body: <>No loop this time. The same one-step, two-step shape finds a linked list's middle in a single pass — the second middle, by convention, when the list has an even length.</>,
      duration: 4.5,
      fig: 'MiddleOfList',
      takeaway: 'No separate counting pass — when fast runs out of list, slow is already at the middle.',
      Visual: S.MiddleOfList,
    },
    {
      title: 'An array can be its own linked list, and the same two markers find its one duplicate value.',
      body: <>Every value in the array points to another index. With more indices than possible destinations, two of them must point to the same place — and that place is the duplicate.</>,
      duration: 5,
      fig: 'ImplicitLinkedList',
      takeaway: 'No sorting, no hash set, no modifying the array — the identical cycle machinery.',
      Visual: S.ImplicitLinkedList,
    },
    {
      title: 'One meeting forced by a growing gap, four different payoffs.',
      body: <>Detecting a cycle, finding where it starts, finding a list's middle, finding an array's duplicate — four different questions, the same forced collision underneath.</>,
      duration: 4,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
