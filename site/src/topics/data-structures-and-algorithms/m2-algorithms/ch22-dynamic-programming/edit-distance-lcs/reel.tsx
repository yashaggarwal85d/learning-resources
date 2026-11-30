import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// SATURDAY and SUNDAY (the classic textbook pair, re-verified by brute force): edit distance
// three, solved by the chapter's own two-index table discipline extended to a second sequence.
// Wagner-Fischer fills the whole table; Hirschberg's split reconstructs the edit script in linear
// space at no asymptotic time cost; banded DP fills only a stripe, sound exactly when the
// distance is already known to be small, silently wrong otherwise; Myers' bit-vector algorithm
// packs a column into a machine word for the same worst-case shape, divided by the word size.
// Every number independently verified in this topic's own examples.py against brute force.

const reel: Reel = {
  steps: [
    {
      title: "Line two strings up position by position, and seven of eight positions disagree — because the strings slip.",
      body: <>SATURDAY against SUNDAY, letter under letter. Counting mismatched positions assumes the strings never shift relative to each other, and the moment one is shorter, they do.</>,
      duration: 4.5,
      fig: 'OpeningProblem',
      Visual: S.OpeningProblem,
    },
    {
      title: 'How many single edits — insert, delete, substitute — turn SATURDAY into SUNDAY?',
      body: <>The right question isn't how many letters differ by position. It's how much of one string survives into the other.</>,
      duration: 2.5,
      fig: 'PredictEditCount',
      predict: {
        options: [
          { label: 'Two' },
          { label: 'Three — delete two letters and change one', correct: true },
          { label: 'Four' },
          { label: 'Five' },
        ],
        explain: (
          <>
            Delete the A, delete the T, and change the R to an N, and URDAY becomes UNDAY —
            SATURDAY becomes SUNDAY in exactly three edits. Any fewer provably can't realign the
            remaining mismatched letters; any more isn't minimal once this script exists.
          </>
        ),
      },
      Visual: S.PredictEditCount,
    },
    {
      title: 'State: how far through each string. Transition: match it, substitute it, insert it, or delete it.',
      body: <>Two independent positions, not one running total — the same discipline as the chapter's single-array table, now with a second index.</>,
      duration: 5,
      fig: 'StateAndTable',
      takeaway: "Edit distance's state is two indices, into two different strings — not two numbers from the same array.",
      Visual: S.StateAndTable,
    },
    {
      title: 'Filled all the way, the bottom-right cell reads three — exactly the predicted script.',
      body: <>The traceback path walks the chosen transitions backward from the final cell: match, delete, delete, match, substitute, match, match, match.</>,
      duration: 4.5,
      fig: 'TableFilled',
      takeaway: "Filled all the way, the bottom-right cell is the answer, and walking its arrows backward is the edit script itself.",
      Visual: S.TableFilled,
    },
    {
      title: "Hirschberg's trick cuts the table's space from the whole grid to a sliver. What does that cost in time?",
      body: <>Every other linear-space trick in this chapter changes something. Does this one?</>,
      duration: 2.5,
      fig: 'PredictHirschbergCost',
      predict: {
        options: [
          { label: 'Roughly nothing — still the same O(nm)', correct: true },
          { label: 'Roughly doubles the time' },
          { label: 'Squares the time' },
          { label: 'Adds a logarithmic factor' },
        ],
        explain: (
          <>
            Hirschberg's own analysis proves Algorithm C is still O(nm) time, not a larger bound —
            the recursion runs the same O(nm)-shaped scan twice per level, on halves whose sizes
            add back up to the original, so the total work doesn't grow.
          </>
        ),
      },
      Visual: S.PredictHirschbergCost,
    },
    {
      title: 'The table is never built in full. A forward half-table and a backward half-table meet at the right column.',
      body: <>SATURDAY splits at its midpoint; one half-table scans forward from the start, the other backward from the end, and their costs add to the true answer at exactly one column.</>,
      duration: 5,
      fig: 'Reconstruction',
      takeaway: "Hirschberg's split needs only two live rows at a time: forward from one end, backward from the other.",
      Visual: S.Reconstruction,
    },
    {
      title: 'A band only helps when the answer is already known to be small — and a band too narrow is wrong, not incomplete.',
      body: <>Switching to a longer pair of strings makes the saving real: a stripe of width two reaches the true distance in a fifth of the cells. A stripe of width zero returns a confident, wrong answer instead.</>,
      duration: 4.5,
      fig: 'Banded',
      takeaway: "A band is sound only when the distance is already bounded — too narrow, and it's silently wrong.",
      Visual: S.Banded,
    },
    {
      title: "Myers packs one whole column's deltas into two machine words, and advances it with a handful of bitwise operations.",
      body: <>The same recurrence, the same worst-case shape — just computed a word at a time instead of one cell at a time, and verified against the exact row the full table already computed.</>,
      duration: 5,
      fig: 'BitParallel',
      takeaway: "Myers' trick doesn't change the recurrence or the time bound — it packs one column into machine words.",
      Visual: S.BitParallel,
    },
    {
      title: 'Wagner-Fischer, Hirschberg, banded, Myers — one table, four ways to compute or reconstruct it.',
      body: <>Fill it, never build it in full, fill only a stripe, or pack a column into a word. The next topic redraws this same table as a graph and searches it as a shortest path.</>,
      duration: 4.5,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
