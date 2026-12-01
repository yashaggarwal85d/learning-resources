import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Every traced instance reused exactly from examples.py, hand-verified by direct execution: the
// naive-restart hook on text "aaaaaaab" / pattern "aaaab" (4, 4, 4 re-matched, then 5 on the full
// match); the prefix function of "abcabcd" (-> [0,0,0,1,2,3,0]) and its increase-by-one deltas
// ([0,0,1,1,1,-3]); the search of text "abababaca" for pattern "ababaca" (one occurrence at
// index 2, one fallback event at text index 5 taking the pointer from 5 to 3); the
// period/compression contrast between "abcabcabc" (k=3, compresses) and "abcabca" (k=3, doesn't).

const reel: Reel = {
  steps: [
    {
      title: 'A naive scan throws out everything it already learned after every mismatch.',
      body: <>Matching "aaaab" against "aaaaaaab" matches 4 characters, mismatches, then restarts one position over — and re-matches the same 4 characters again before mismatching a second time.</>,
      duration: 4.6,
      fig: 'NaiveRestartHook',
      Visual: S.NaiveRestartHook,
    },
    {
      title: "After matching 'ababa' then failing, which text positions could the next match possibly start at?",
      body: <>The 5 matched characters are themselves a fixed string. A new match inside that block is forced to respect the pattern's own internal structure.</>,
      duration: 2.5,
      fig: 'WhereCanRestartPredict',
      predict: {
        options: [
          { label: 'Any position from the mismatch point onward — nothing is ruled out' },
          { label: "Only positions where the pattern's own prefix lines up with what you already matched", correct: true },
          { label: 'The very next position, always, no matter what' },
          { label: 'No position — you must re-scan from the original start' },
        ],
        explain: (
          <>
            The 5 matched characters, "ababa", are themselves a fixed string. A new match starting
            inside that block can only begin where a prefix of the pattern coincides with a suffix
            of what's already matched — and the pattern's own structure, not the text, fully
            determines where those coincidences are. That's exactly what the prefix function
            records.
          </>
        ),
      },
      Visual: S.WhereCanRestartPredict,
    },
    {
      title: "The prefix function: the longest prefix of the pattern that's also a suffix, at every position.",
      body: <>Pattern "abcabcd", traced position by position: each cell's π value is the longest proper prefix that's also a suffix ending there. The array comes out [0,0,0,1,2,3,0].</>,
      duration: 4.2,
      fig: 'PrefixFunctionTrace',
      Visual: S.PrefixFunctionTrace,
    },
    {
      title: 'Can the prefix function ever jump up by more than one from one position to the next?',
      body: <>The same array, with each step's change annotated: every rise is exactly +1, while the one drop falls by 3 in a single step.</>,
      duration: 2.5,
      fig: 'IncreaseLemmaPredict',
      takeaway: 'The prefix function can only rise by one step at a time — that’s what makes computing it in O(n) possible.',
      predict: {
        options: [
          { label: 'Yes — it can jump by any amount if the pattern happens to repeat' },
          { label: 'No — it rises by at most one each step, though it can drop by any amount', correct: true },
          { label: 'No — it always equals the previous value plus one' },
          { label: 'It resets to 0 after every step' },
        ],
        explain: (
          <>
            If π[i+1] were more than one bigger than π[i], the matched suffix ending at i+1 (with
            its last character removed) would be a longer valid match ending at i than π[i]
            itself — contradicting that π[i] was already the longest one. Dropping is unrestricted
            (π falls from 3 straight to 0 in this very example), but rising is capped at +1.
          </>
        ),
      },
      Visual: S.IncreaseLemmaPredict,
    },
    {
      title: "Search text 'abababaca' for pattern 'ababaca': one fallback skips the pattern pointer back by two.",
      body: <>The pattern pointer climbs matching "ababa", mismatches, falls back using π[4]=3 straight to position 3 — a jump of two, not one — then resumes and completes a full match at text index 2.</>,
      duration: 4.6,
      fig: 'KmpSearchTrace',
      takeaway: 'The text pointer only moves forward; the fallback moves the pattern pointer backward instead — the text is never re-read.',
      Visual: S.KmpSearchTrace,
    },
    {
      title: "k = n − π[n−1]: 'abcabcabc' compresses to 'abc'; 'abcabca' doesn't compress at all.",
      body: <>Both strings give k = 3 from the same subtraction. 3 divides 9, so "abcabcabc" compresses. 3 does not divide 7, so "abcabca" doesn't compress at all.</>,
      duration: 4,
      fig: 'BorderPeriodCompression',
      takeaway: 'The prefix function’s last value gives a string’s shortest period in one subtraction — but only a period that divides the length means the string actually compresses.',
      Visual: S.BorderPeriodCompression,
    },
    {
      title: 'Every fallback is paid for by an earlier match — so the total work across the whole scan is O(n).',
      body: <>The pattern pointer's value over the whole search, plotted as a line: it rises by exactly 1 on every match, and any fallback can only spend potential an earlier match already banked.</>,
      duration: 3.8,
      fig: 'AmortizedPointerBudget',
      Visual: S.AmortizedPointerBudget,
    },
    {
      title: "One array, two jobs: never re-reading the text, and reading a string's own repetition.",
      body: <>The prefix function, the search phase that reuses it, and the border/period reading of the same array — three uses of one O(n) structure.</>,
      duration: 3.5,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
