import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// The five-step loop (clarify, state brute force, optimise by pattern, code, test aloud) run on
// two original problems (a sliding window; a top-k-via-heap), then a spaced-repetition schedule
// for a missed pattern, then the close of the entire DSA domain. Every number here is
// examples.py's own output (Python 3.13.18): on a fixed 3,000-element array, the brute-force
// solution takes 134,817 inner-loop steps against the sliding window's 5,952; on a fixed
// 10,000-element array, only 82 elements ever touch the size-10 heap; the recognition falsifier's
// window sum rises from -100 to -95 as the window grows, breaking the monotonic-window property a
// sliding window needs.

const reel: Reel = {
  steps: [
    {
      title: 'A candidate is handed a problem, a blank editor and forty-five minutes — and starts typing in the first thirty seconds.',
      body: <>Two runs of the same problem, side by side: one that clarifies and states the brute force first, one that starts coding immediately.</>,
      duration: 3.2,
      fig: 'SkipAheadRace',
      predict: {
        options: [
          { label: 'Skipping clarify and brute force saves time inside the forty-five minutes' },
          { label: 'Skipping them costs time', correct: true },
          { label: 'It depends on the problem' },
        ],
        explain: (
          <>
            Costs time: the version that starts coding immediately solves the wrong problem once
            (missing an edge case clarifying would have surfaced), backtracks, and finishes later —
            not because typing fast doesn't help, but because the first thirty seconds were spent on
            the wrong thing.
          </>
        ),
      },
      Visual: S.SkipAheadRace,
    },
    {
      title: 'The problem as given is a little ambiguous, on purpose — the first step is asking what it actually means.',
      body: <>"Longest run with no repeated element" — can the array be empty? Can it hold duplicates at all? Each question ties to an edge case topic 126 already named.</>,
      duration: 3.0,
      fig: 'ClarifyingQuestions',
      Visual: S.ClarifyingQuestions,
    },
    {
      title: 'The brute force is too slow to submit — and stated anyway, out loud, before any optimisation.',
      body: <>Every start, extend while distinct: order n squared. Too slow at scale, but correct by construction, and the thing the optimised version gets checked against.</>,
      duration: 3.0,
      fig: 'BruteForceAsAnchor',
      takeaway: 'A brute force stated first is a correctness anchor, not a wasted step: the optimised version gets checked against it.',
      Visual: S.BruteForceAsAnchor,
    },
    {
      title: 'The structural fact — once a window holds a duplicate, no larger window starting there is valid either — is exactly what a sliding window needs.',
      body: <>The recognition test from the pattern-recognition chapter: a sliding window needs window validity to be monotonic. A near-miss problem, with negative numbers and a sum budget, does not have that property.</>,
      duration: 3.2,
      fig: 'RecognitionAndFalsifier',
      predict: {
        options: [
          { label: 'The near-miss problem also fits a sliding window' },
          { label: 'The near-miss problem does not fit a sliding window', correct: true },
          { label: 'Both problems need a totally different structure' },
        ],
        explain: (
          <>
            It does not fit: a window's running sum can rise back above a smaller window's sum as it
            grows, once negative numbers are allowed. A sliding window's shrink-from-the-left logic
            has nothing to anchor to there, which is exactly what the recognition test is built to
            catch before any code is written.
          </>
        ),
      },
      takeaway: "A near-miss that breaks the pattern's own precondition is what makes a recognition test a test, not a guess.",
      Visual: S.RecognitionAndFalsifier,
    },
    {
      title: 'The chosen structure is written to the same standard as the last two chapters: a stated invariant first, not patched in after a bug appears.',
      body: <>The sliding window's invariant — the window is always valid, or it has just been shrunk until it is — stated before the loop, not discovered by debugging it afterward.</>,
      duration: 3.0,
      fig: 'CodeToStandard',
      Visual: S.CodeToStandard,
    },
    {
      title: 'The same edge-case habit from last chapter, now performed from memory, out loud, with no generator running.',
      body: <>Empty array, single element, all duplicates, duplicate at the very end — each one traced by hand against the finished code, the exact cases the clarifying step raised.</>,
      duration: 3.0,
      fig: 'TestAloudFromMemory',
      takeaway: "Testing aloud from memory works only because the habit was first built with a harness, in topic 127.",
      Visual: S.TestAloudFromMemory,
    },
    {
      title: 'A second, unrelated problem, same five steps, same clock — and a missed pattern gets a schedule, not an immediate redo.',
      body: <>"K largest elements": only the k largest matter, not their order, and k is usually much smaller than n — a min-heap of size k, not a full sort. Of ten thousand elements, only a small fraction ever touch the heap.</>,
      duration: 3.2,
      fig: 'SecondProblemAndSchedule',
      predict: {
        options: [
          { label: "A missed pattern should be drilled again immediately, while it's fresh" },
          { label: 'A missed pattern should be drilled again after a growing interval', correct: true },
          { label: "It doesn't matter when it's drilled again, only how many times" },
        ],
        explain: (
          <>
            After a growing interval: a day, then three days, then a week. Reviewing immediately
            mostly measures short-term memory of the one problem just seen, not durable recognition
            of the pattern on a new problem — the spacing effect is the reason a growing gap works
            better, not just a scheduling convenience.
          </>
        ),
      },
      Visual: S.SecondProblemAndSchedule,
    },
    {
      title: 'Built once, argued correct, tested by machine, and now delivered under a clock — thirty-eight chapters end here, not thirty-nine.',
      body: <>Milestone 1 built the vocabulary, Milestone 2 the algorithms that act on it, Milestone 3 the judgement of when each applies, inside a real system, and under a clock. No next topic.</>,
      duration: 3.2,
      fig: 'CourseClose',
      takeaway: 'Build, argue, test, deliver under a clock: four disciplines, each catching what the one before it could not.',
      Visual: S.CourseClose,
    },
  ],
};

export default reel;
