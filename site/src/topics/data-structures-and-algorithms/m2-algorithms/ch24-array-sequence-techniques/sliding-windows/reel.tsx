import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Every traced instance reused exactly from examples.py, hand-verified by direct execution: the
// fixed window arr = 5, 2, -1, 0, 3 with k = 3 (window sums 6, 1, 2; max 6) and GeeksforGeeks's
// own second instance arr = 1, 4, 2, 10, 23, 3, 1, 0, 20 with k = 4 (max 39); the variable window
// "eceba" with k = 2 (longest valid window "ece", length 3, found by AlgoMaster.io's own worked
// example); the window-maximum instance reused from dsa.monotonic-stacks-queues, nums = 1, 3, -1,
// -3, 5, 3, 6, 7 with k = 3 (maxima 3, 3, 5, 5, 6, 7).

const reel: Reel = {
  steps: [
    {
      title: 'The maximum sum of any three consecutive numbers, recomputed from scratch every time.',
      body: <>Five numbers, windows of size three. The naive way: add up every window's three numbers all over again, even though most of the window hasn't changed.</>,
      duration: 4.5,
      fig: 'OpeningProblem',
      Visual: S.OpeningProblem,
    },
    {
      title: 'Each slide only changes one element at each edge. How much work should one slide actually cost?',
      body: <>Sliding the window by one drops the leftmost number and adds a new rightmost number. Everything else in the window is unchanged.</>,
      duration: 2.5,
      fig: 'PredictSlideWork',
      predict: {
        options: [
          { label: 'O(1) — reuse the old sum', correct: true },
          { label: 'O(k) — still touch the whole window' },
          { label: 'O(n) — no way around a rescan' },
          { label: 'Depends on k' },
        ],
        explain: (
          <>
            Only one number leaves and one number enters. The new sum is the old sum minus the
            outgoing number plus the incoming one — nothing else in the window needs to be
            touched at all.
          </>
        ),
      },
      Visual: S.PredictSlideWork,
    },
    {
      title: 'A window of fixed size slides across an array, one element in, one element out, each step.',
      body: <>The full trace: three windows, each sum computed by reusing the one before it instead of adding from zero.</>,
      duration: 4,
      fig: 'FixedWindowTrace',
      takeaway: "Reuse the previous window's sum — don't resum from scratch.",
      Visual: S.FixedWindowTrace,
    },
    {
      title: 'No formula tells you the size in advance. The window has to grow and shrink on its own.',
      body: <>"eceba" with at most two distinct characters allowed: "ece" is valid, "eceb" is not. Nothing says in advance how long the valid window will be.</>,
      duration: 4,
      fig: 'VariableWindowSetup',
      Visual: S.VariableWindowSetup,
    },
    {
      title: 'The window now has three distinct characters. Which pointer moves?',
      body: <>The window just grew past two distinct characters. One edge has to move to fix it — which one?</>,
      duration: 2.5,
      fig: 'PredictShrink',
      predict: {
        options: [
          { label: 'Left moves forward until the count drops back to k', correct: true },
          { label: 'Right moves backward' },
          { label: 'Both pointers reset to the start' },
          { label: 'The window stops growing entirely' },
        ],
        explain: (
          <>
            The violation only ever comes from the right edge adding a new character. The only
            thing that changes the window's contents without undoing that addition is dropping
            characters from the left, so left is the only pointer that can fix it.
          </>
        ),
      },
      Visual: S.PredictShrink,
    },
    {
      title: 'Track a frequency count instead of a sum, and the same two pointers bound a window of distinct characters.',
      body: <>Right expands the window one character at a time. Left only moves when the distinct count climbs past the limit.</>,
      duration: 4.5,
      fig: 'VariableWindowTrace',
      takeaway: 'Shrinking is the only fix — left never needs to move backward.',
      Visual: S.VariableWindowTrace,
    },
    {
      title: 'Every slide, every shrink, every grow: the pointers only ever move forward.',
      body: <>Plot both pointers' positions over time: both climb, neither ever comes back down.</>,
      duration: 4,
      fig: 'PointerBound',
      takeaway: 'Each index enters the window once and leaves it once — the whole argument for linear time.',
      Visual: S.PointerBound,
    },
    {
      title: "The window's running maximum reuses a structure this chapter didn't have to invent.",
      body: <>A sum updates by subtracting and adding; a maximum can't. Window maxima fall back on the monotonic deque from the earlier chapter instead of a new idea.</>,
      duration: 4.5,
      fig: 'WindowMaxReuse',
      takeaway: "Sum is invertible; a maximum isn't — that's why the deque exists.",
      Visual: S.WindowMaxReuse,
    },
    {
      title: 'One window, two invariants: a running sum that updates in constant time, a shrink rule that only ever moves forward.',
      body: <>A fixed window carries a sum. A variable window carries a count and a shrink rule. A window's maximum borrows a structure built earlier.</>,
      duration: 4,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
