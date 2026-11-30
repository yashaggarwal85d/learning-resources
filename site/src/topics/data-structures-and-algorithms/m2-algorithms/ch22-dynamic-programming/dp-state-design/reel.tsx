import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Eight houses (independently verified in examples.py: brute force, naive recursion,
// memoization, tabulation, a rolling O(1)-space version, and a full-table reconstruction
// all agree) teach the state/transition/base-case/evaluation-order discipline, memoization
// vs tabulation, rolling arrays, and argmax reconstruction on the simplest DP state shape:
// one index, two prior states (the same shape MIT 6.006's own Fibonacci space point uses).

const reel: Reel = {
  steps: [
    {
      title: 'A recursive rule that looks fine on paper takes sixty-seven calls to answer eight houses — and the sixty-seventh call could have been free.',
      body: <>Eight houses, one simple rule — skip this one or take it and skip the next — and the naive recursion already asks the same question twice before it's done.</>,
      duration: 4.5,
      fig: 'NaiveBlowup',
      Visual: S.NaiveBlowup,
    },
    {
      title: 'If every repeated question only had to be answered once, would sixty-seven calls become eight?',
      body: <>Does caching a repeated answer shrink the work down to one pass over the houses?</>,
      duration: 2.5,
      fig: 'PredictMemoize',
      predict: {
        options: [
          { label: 'Yes — each distinct house index needs its answer computed exactly once, so the real work is one pass over eight states', correct: true },
          { label: "No — the recursion still has to visit every leaf of the tree, caching just skips re-adding them up" },
          { label: "Only partway — caching helps but the tree's branching factor still doubles the cost each level" },
          { label: 'No — since the answer depends on choices made earlier, an earlier cached value can go stale and has to be recomputed anyway' },
        ],
        explain: (
          <>
            The tree's shape was never the point — its size just reflects how many times the
            same question gets re-asked. Eight houses means eight distinct subproblems, however
            many times the naive recursion revisits one. Cache each the first time, and the real
            work drops from the tree's size to the table's size.
          </>
        ),
      },
      Visual: S.PredictMemoize,
    },
    {
      title: 'State: which house are we deciding. Transition: skip it, or take it and skip the one before.',
      body: <>A DP recursion needs four decisions: what a state means, how its answer reads off smaller states, where recursion stops, and what order makes that always already computed.</>,
      duration: 5,
      fig: 'StateTransition',
      takeaway: 'Four decisions make a DP recursion: a state, its transition, a base case, and an evaluation order.',
      Visual: S.StateTransition,
    },
    {
      title: 'Filled left to right, each cell reads only the two cells already behind it.',
      body: <>Every cell's value is settled before anything that needs it is computed — that's what "evaluation order" means in practice.</>,
      duration: 4.5,
      fig: 'FillTable',
      Visual: S.FillTable,
    },
    {
      title: 'Same recurrence, read from both ends: cache it going down, or fill it coming up.',
      body: <>Memoized recursion computes only the states visited; tabulation needs the full order upfront but has no call overhead.</>,
      duration: 4.5,
      fig: 'MemoVsTab',
      takeaway: 'Memoized recursion computes only the states visited; tabulation needs the full order upfront but has no call overhead.',
      Visual: S.MemoVsTab,
    },
    {
      title: 'Every cell only ever reads the two before it — so only two cells ever need to exist.',
      body: <>When a transition only looks back a bounded distance, the table collapses to that same bounded width.</>,
      duration: 4.5,
      fig: 'RollingArray',
      takeaway: 'When a transition only looks back a bounded distance, the table collapses to that same bounded width.',
      Visual: S.RollingArray,
    },
    {
      title: 'The rolled version still returns thirty. Can it still say which four houses?',
      body: <>Does rolling the table down to two cells still let us recover which houses were chosen?</>,
      duration: 2.5,
      fig: 'PredictReconstruction',
      predict: {
        options: [
          { label: 'Yes — the two surviving cells still encode enough to walk the choices back' },
          { label: 'No — reconstructing which houses needs the dropped cells, so rolling the array and reconstructing the choice are in direct tension', correct: true },
          { label: 'Yes, but only if the array happens to be sorted' },
          { label: 'No — rolling the array loses the total itself, not just the choices' },
        ],
        explain: (
          <>
            The total survives — two cells are exactly enough to carry it forward. What's gone
            is the trail: the decision at an earlier house needed a specific earlier cell's
            value, and that cell no longer exists once the window has slid past it.
          </>
        ),
      },
      Visual: S.PredictReconstruction,
    },
    {
      title: 'Keep the full table, and the choice at every house reads straight off it.',
      body: <>Reconstruction needs the decision that produced each state's value, walked backward from the final one.</>,
      duration: 5,
      fig: 'Reconstruction',
      takeaway: "Reconstruction needs the decision that produced each state's value, walked backward from the final one.",
      Visual: S.Reconstruction,
    },
    {
      title: 'State, transition, base case, evaluation order — four decisions, and every table in this chapter is the same four decisions answered differently.',
      body: <>Four decisions, reused on every DP table from here on: what's a state, how does it read off smaller ones, where does it stop, and what order keeps that always already true.</>,
      duration: 4.5,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
