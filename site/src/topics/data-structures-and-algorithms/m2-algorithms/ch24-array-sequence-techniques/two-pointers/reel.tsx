import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// GeeksforGeeks' own worked pair-sum instance, reused exactly: arr = -3, -1, 0, 1, 2, target = -2,
// found pair (-3, 1) in 2 comparisons instead of the naive 10. Lei Mao's and doocs/leetcode's
// shared container instance: height = 1, 8, 6, 2, 5, 4, 8, 3, 7, best area 49 at 0-indexed (1, 8),
// found in 8 comparisons instead of 36. algo.monster's own dedup instance:
// nums = 0, 0, 1, 1, 1, 2, 2, 3, 3, 4, k = 5. A 3Sum instance (arr = -4, -2, -1, 0, 3, 5) grounds
// the fix-one-index generalization with the real triple (-4, -1, 5).

const reel: Reel = {
  steps: [
    {
      title: 'Checking every pair of a sorted array took ten comparisons; two pointers can beat that',
      body: <>A 5-element sorted array and a target sum. Checking every pair takes 10 comparisons — two markers, moving the right way, can do it in at most 4.</>,
      duration: 4.0,
      fig: 'OpeningProblem',
      Visual: S.OpeningProblem,
    },
    {
      title: 'The sum is too big. Which pointer should move?',
      body: <>The two end markers sum to -1; the target is -2. Which one should move, left or right?</>,
      duration: 2.5,
      fig: 'PredictPointerMove',
      predict: {
        options: [
          { label: 'The right marker, moving left', correct: true },
          { label: 'The left marker, moving right' },
          { label: 'Both markers at once' },
          { label: 'Neither — rescan every pair from here' },
        ],
        explain: (
          <>
            The sum needs to shrink to reach a smaller target, and only moving the right marker
            left can shrink it. Moving the left marker right would make the sum even bigger, and
            rescanning throws away the whole point of the invariant.
          </>
        ),
      },
      Visual: S.PredictPointerMove,
    },
    {
      title: 'Moving the pointer on the wrong side of the target rules out every pair it could still form, not just one.',
      body: <>Move left when the sum is too small, right when it's too large. Each move doesn't just skip one pair — it rules out every pair the moved marker could still have formed.</>,
      duration: 5,
      fig: 'TwoPointerScan',
      takeaway: 'Moving the pointer on the wrong side of the target rules out every remaining pair it could form.',
      Visual: S.TwoPointerScan,
    },
    {
      title: 'The same two ends, now hunting a maximum instead of a match.',
      body: <>Nine bars, heights 1 through 7. The same opposite-ends markers, but now looking for the pair of walls holding the most water — a maximum, not an exact match.</>,
      duration: 5,
      fig: 'ContainerWithWater',
      takeaway: 'The same opposite-ends shape, re-proven for a maximum instead of an exact match.',
      Visual: S.ContainerWithWater,
    },
    {
      title: "The left wall is shorter. Which pointer should move, to possibly find a bigger container?",
      body: <>height[i]=2, height[j]=8. The left wall caps the current area. Which marker should move, to possibly do better?</>,
      duration: 2.5,
      fig: 'PredictContainerMove',
      predict: {
        options: [
          { label: 'The left marker, moving right', correct: true },
          { label: 'The right marker, moving left' },
          { label: 'Whichever marker is closer to the middle' },
          { label: 'Move both' },
        ],
        explain: (
          <>
            The shorter wall is what caps the area, no matter which other wall it's paired with.
            Moving the taller wall closer can only shrink the width while that same short wall
            still caps the height — it can never help.
          </>
        ),
      },
      Visual: S.PredictContainerMove,
    },
    {
      title: 'A read pointer and a trailing write pointer compact duplicates in one pass, because the array is sorted.',
      body: <>Ten sorted values with duplicates. A read marker scans every value; a write marker trails behind, only advancing (and copying) when the read marker finds something new.</>,
      duration: 5,
      fig: 'SameDirectionPartition',
      takeaway: "This pointer pair's invariant is about what's already written, not a running sum — a different invariant entirely.",
      Visual: S.SameDirectionPartition,
    },
    {
      title: 'Every skipped step was forced by sortedness; there was never a choice to make differently.',
      body: <>The full 9-step replay of the read and write markers: every "skip" is a value the read marker had already just seen.</>,
      duration: 5,
      fig: 'Reconstruction',
      Visual: S.Reconstruction,
    },
    {
      title: 'Fix one index, two-pointer the rest, and the same invariant finds a zero-sum triple.',
      body: <>Pin one index, then run the same opposite-ends scan over what's left. The identical invariant, nested one level deeper, turns 3Sum into the same technique.</>,
      duration: 4.5,
      fig: 'SpeedUp',
      takeaway: "The opposite-ends invariant doesn't need exactly two pointers — it nests inside an outer loop just as well.",
      Visual: S.SpeedUp,
    },
    {
      title: 'Three invariants, one primitive: two positions on an array, and a rule for discarding the rest.',
      body: <>Opposite ends, a container's maximum, same-direction compaction, and nesting one inside an outer loop. Next: what happens when one marker moves twice as fast as the other.</>,
      duration: 4.0,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
