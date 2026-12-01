import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Every traced instance reused exactly from examples.py, hand-verified by direct execution:
// Kadane's trace on arr = 2, 3, -8, 7, -1, 2, 3 (running values 2, 5, -3, 7, 6, 8, 11; answer 11,
// from 7, -1, 2, 3); the circular reduction on arr = 8, -8, 9, -9, 10, -11, 12 (total 11, ordinary
// max 12, minimum -11, circular answer 22); the two-dimensional reduction on GeeksforGeeks's own
// 4x5 instance (best submatrix, rows two through four and columns two through four, sums to 29).

const reel: Reel = {
  steps: [
    {
      title: 'Finding the best subarray by checking every one, summed again from scratch each time.',
      body: <>An array with negative numbers mixed in. The naive way: check every possible subarray, adding it up from zero every time, to find the one with the largest sum.</>,
      duration: 4,
      fig: 'OpeningProblem',
      Visual: S.OpeningProblem,
    },
    {
      title: 'The best subarray ending here needs just one thing from everything before it.',
      body: <>Instead of rechecking old sums, ask a narrower question at each position: what is the best subarray that ends exactly here?</>,
      duration: 2.5,
      fig: 'PredictState',
      predict: {
        options: [
          { label: 'The best subarray sum ending at the previous index', correct: true },
          { label: 'Every previous subarray sum, not just the best one' },
          { label: 'The whole array seen so far' },
          { label: 'Nothing — each element decides on its own' },
        ],
        explain: (
          <>
            The best subarray ending here is either this element alone, or this element appended
            to the best subarray ending at the previous index — nothing else that happened earlier
            can change that choice, so one stored value is all the decision ever needs.
          </>
        ),
      },
      Visual: S.PredictState,
    },
    {
      title: 'At each element, extend the running best or start fresh — whichever is larger.',
      body: <>Trace that running value across the array: at every step, either extend what came before or start over right here, keeping whichever is larger.</>,
      duration: 4.5,
      fig: 'KadaneTrace',
      Visual: S.KadaneTrace,
    },
    {
      title: 'A run that has gone net-negative can only drag down whatever follows it.',
      body: <>Zoom in on the one moment extending would have cost more than starting over: a run whose sum has turned negative is never worth carrying forward.</>,
      duration: 4,
      fig: 'RestartArgument',
      takeaway: 'A net-negative run can only subtract from anything it is prepended to — drop it.',
      Visual: S.RestartArgument,
    },
    {
      title: 'The array wraps end to start. Does the same running choice still work?',
      body: <>Now let a subarray run off the end of the array and continue from the start. Does extend-or-restart still find the best one?</>,
      duration: 2.5,
      fig: 'PredictCircular',
      predict: {
        options: [
          { label: 'No — reduce it to total sum minus the smallest ordinary subarray', correct: true },
          { label: 'Yes — run the same pass directly on the array doubled end to end' },
          { label: 'Only when the total sum of the array is positive' },
          { label: 'It cannot be done in a single pass' },
        ],
        explain: (
          <>
            A wrapped subarray's complement — the part it skips over — is itself an ordinary,
            non-wrapped subarray. Maximizing the wrapped part is exactly minimizing that
            complement, so the wrapped answer is the total sum minus the smallest ordinary
            subarray sum. Doubling the array and running the same pass directly can report a
            subarray longer than the array itself, double-counting elements.
          </>
        ),
      },
      Visual: S.PredictCircular,
    },
    {
      title: 'Yes — the wrapped case reduces to total sum minus the smallest ordinary subarray.',
      body: <>Trace the same running choice twice: once for the largest ordinary subarray, once for the smallest. Total sum minus the smallest gives the wrapped answer.</>,
      duration: 4.5,
      fig: 'CircularReduction',
      takeaway: 'Wrapped max equals total sum minus the smallest ordinary subarray sum.',
      Visual: S.CircularReduction,
    },
    {
      title: 'Collapse a row range into one array of column sums, then run the same pass on that.',
      body: <>A grid instead of a line: pick a range of rows, add them together column by column, and the two-dimensional question becomes the one-dimensional one again.</>,
      duration: 4.5,
      fig: 'TwoDReduction',
      takeaway: 'The grid problem is the line problem, run once for every choice of row range.',
      Visual: S.TwoDReduction,
    },
    {
      title: 'When the array itself changes between queries, a segment tree node keeps more than one sum.',
      body: <>Every trace so far assumed the array stays still. Once updates can land between queries, each node of a segment tree stores a total, a best prefix, a best suffix, and a best subarray — enough to merge two children correctly.</>,
      duration: 4,
      fig: 'SegmentTreeDeclared',
      Visual: S.SegmentTreeDeclared,
    },
    {
      title: 'One running choice: extend or restart, wrapped or not, in one dimension or two.',
      body: <>Extend-or-restart, the wrapped reduction, the row-collapsing grid version, and the node a changing array would need — four shapes of the same single running idea.</>,
      duration: 4,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
