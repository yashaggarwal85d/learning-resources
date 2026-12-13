import type { StepCtx } from '../../../../../reels/types';
import { seg, easeOut, easeOutExpo } from '../../../../../reels/anim';
import { C, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md, carried from topics 125-127): crema = a step or structure in view;
// caramel (white, focus) = the technique or number to look at right now; cherry/cherryText = the
// real finding (the near-miss falsifier, the cost of skipping steps); cinnamon = the second,
// contrasting series (the "skip ahead" run, the random-key comparison). Every number here is
// examples.py's own pinned output (Python 3.13.18): on a fixed 3,000-element array, brute force
// takes 134,817 steps against the sliding window's 5,952; on a fixed 10,000-element array, only 82
// elements touch the size-10 heap; the falsifier's window sum rises from -100 to -95 as it grows.

export function SkipAheadRace({ t }: StepCtx) {
  const clearK = easeOut(seg(t, 0.1, 2.0));
  const skipK = easeOut(seg(t, 0.1, 1.4));
  const backtrackK = easeOut(seg(t, 1.5, 2.6));
  return (
    <Svg label="Two timer bars: one that clarifies and states the brute force before coding, finishing steadily; one that starts coding immediately, looks ahead at first, then backtracks and finishes later." h={360}>
      <T x={300} y={18} s={14} a="middle" f={C.latte}>same problem, same clock, two different starts</T>
      <T x={60} y={60} s={14} f={C.crema}>clarify, then brute force, then code</T>
      <rect x={60} y={74} width={480} height={22} rx={4} fill="none" stroke={C.mocha} strokeWidth={1.2} />
      <rect x={60} y={74} width={480 * clearK} height={22} rx={4} fill={C.caramel} />
      <T x={60} y={150} s={14} f={C.cinnamon}>starts coding immediately</T>
      <rect x={60} y={164} width={480} height={22} rx={4} fill="none" stroke={C.mocha} strokeWidth={1.2} />
      <rect x={60} y={164} width={480 * Math.min(0.55, skipK)} height={22} rx={4} fill={C.cinnamon} opacity={0.9} />
      {backtrackK > 0 && (
        <rect x={60 + 480 * 0.3} y={164} width={480 * 0.25 * backtrackK} height={22} rx={4} fill={C.cherry} />
      )}
      <T x={300} y={230} s={14} a="middle" f={C.cherryText} o={backtrackK}>a missed edge case forces a rewrite — it finishes later, not sooner</T>
      <T x={300} y={280} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 3.0))}>skipping clarify and brute force: saves time, costs time, or depends?</T>
    </Svg>
  );
}

export function ClarifyingQuestions({ t }: StepCtx) {
  const questions = [
    'can the array be empty?',
    'can it hold duplicates at all?',
    'contiguous run, or any subsequence?',
  ];
  return (
    <Svg label="The ambiguous problem statement at the top, with three clarifying questions settling in below it one at a time, each tied to a known edge case." h={360}>
      <T x={300} y={24} s={14} a="middle" f={C.crema}>"longest run with no repeated element"</T>
      <T x={300} y={48} s={14} a="middle" f={C.latte}>deliberately a little ambiguous</T>
      {questions.map((q, i) => {
        const show = easeOutExpo(seg(t, 0.3 + i * 0.5, 0.3 + i * 0.5 + 0.4));
        return (
          <g key={q} opacity={show}>
            <T x={300} y={110 + i * 50} s={14} a="middle" f={C.caramel}>{q}</T>
          </g>
        );
      })}
      <T x={300} y={300} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.1, 2.5))}>each question ties to an edge case topic 126 already named</T>
    </Svg>
  );
}

export function BruteForceAsAnchor({ t }: StepCtx) {
  const buildK = easeOut(seg(t, 0.2, 1.6));
  return (
    <Svg label="A simple nested-loop brute force drawn out, labelled order n squared, with an arrow pointing to it from an 'optimised version checked against this' label." h={360}>
      <T x={300} y={20} s={14} a="middle" f={C.latte}>every start, extend while distinct</T>
      <rect x={160} y={50} width={280} height={110} rx={6} fill="none" stroke={C.mocha} strokeWidth={1.2} opacity={buildK} />
      <T x={300} y={85} s={14} a="middle" f={C.crema} o={buildK}>for each start i:</T>
      <T x={300} y={110} s={14} a="middle" f={C.crema} o={buildK}>  extend while no repeat</T>
      <T x={300} y={135} s={16} a="middle" f={C.caramel} o={buildK}>order n squared</T>
      <T x={300} y={200} s={14} a="middle" f={C.cherryText} o={easeOut(seg(t, 1.8, 2.2))}>too slow to submit — but correct by construction</T>
      <T x={300} y={250} s={14} a="middle" f={C.caramel} o={easeOut(seg(t, 2.3, 2.7))}>the optimised version gets checked against this</T>
    </Svg>
  );
}

export function RecognitionAndFalsifier({ t }: StepCtx) {
  const fitK = easeOut(seg(t, 0.2, 1.4));
  const failK = easeOut(seg(t, 1.6, 2.6));
  return (
    <Svg label="The real problem's window growing smoothly in caramel, labelled 'validity is monotonic'; the near-miss problem's window sum rising from negative one hundred back up to negative ninety-five as it grows, in cherry, labelled 'not monotonic'." h={360}>
      <T x={300} y={18} s={14} a="middle" f={C.latte}>the recognition test: is window validity monotonic?</T>
      <T x={120} y={56} s={14} f={C.caramel}>distinct elements</T>
      <rect x={60} y={70} width={320 * fitK} height={20} rx={4} fill={C.caramel} />
      <T x={300} y={110} s={14} a="middle" f={C.caramel} o={fitK}>a duplicate anywhere stays a duplicate — monotonic, fits</T>
      <T x={120} y={170} s={14} f={C.cherryText}>sum budget, negatives allowed</T>
      <T x={300} y={205} s={14} a="middle" f={C.cherryText} o={failK}>window [1,1]: sum = -100</T>
      <T x={300} y={230} s={14} a="middle" f={C.cherryText} o={failK}>window [1,2]: sum = -95</T>
      <T x={300} y={270} s={14} a="middle" f={C.cherryText} o={failK}>the sum rose as the window grew — not monotonic</T>
      <T x={300} y={300} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.7, 3.0))}>does the near-miss problem fit a sliding window?</T>
    </Svg>
  );
}

export function CodeToStandard({ t }: StepCtx) {
  const invariantK = easeOut(seg(t, 0.2, 1.4));
  const loopK = easeOut(seg(t, 1.5, 2.6));
  return (
    <Svg label="An invariant statement appearing first, in caramel, above a loop that is then drawn growing beneath it, showing the invariant was stated before the loop rather than discovered by debugging." h={360}>
      <T x={300} y={22} s={14} a="middle" f={C.caramel} o={invariantK}>invariant, stated first:</T>
      <T x={300} y={46} s={14} a="middle" f={C.caramel} o={invariantK}>the window is always valid,</T>
      <T x={300} y={68} s={14} a="middle" f={C.caramel} o={invariantK}>or has just been shrunk until it is</T>
      <rect x={160} y={100} width={280} height={90} rx={6} fill="none" stroke={C.mocha} strokeWidth={1.2} opacity={loopK} />
      <T x={300} y={135} s={14} a="middle" f={C.crema} o={loopK}>for right in arr:</T>
      <T x={300} y={160} s={14} a="middle" f={C.crema} o={loopK}>  shrink left until valid</T>
      <T x={300} y={230} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.7, 3.0))}>stated before the loop, not patched in after a bug</T>
    </Svg>
  );
}

export function TestAloudFromMemory({ t }: StepCtx) {
  const cases = ['empty array', 'single element', 'all duplicates', 'duplicate at the end'];
  return (
    <Svg label="Four edge cases settling in one at a time, each with a small checkmark, representing them being traced by hand against the finished code with no generator running." h={360}>
      <T x={300} y={18} s={14} a="middle" f={C.latte}>traced by hand, out loud, no generator running</T>
      {cases.map((c, i) => {
        const show = easeOutExpo(seg(t, 0.2 + i * 0.5, 0.2 + i * 0.5 + 0.4));
        return (
          <g key={c} opacity={show}>
            <T x={300} y={70 + i * 58} s={14} a="middle" f={C.crema}>{c}</T>
            <T x={300} y={92 + i * 58} s={14} a="middle" f={C.caramel}>traced</T>
          </g>
        );
      })}
      <T x={300} y={320} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.3, 2.7))}>the exact cases the clarifying step raised</T>
    </Svg>
  );
}

export function SecondProblemAndSchedule({ t }: StepCtx) {
  const touchK = easeOut(seg(t, 0.2, 1.6));
  const scheduleK = easeOut(seg(t, 1.8, 2.8));
  const days = [1, 3, 7];
  return (
    <Svg label="A heap of size ten with only a small highlighted fraction of ten thousand elements shown touching it; below, a growing-interval schedule of one day, three days and a week for a missed pattern." h={360}>
      <T x={300} y={16} s={14} a="middle" f={C.latte}>k largest elements — a min-heap of size ten</T>
      <T x={300} y={38} s={14} a="middle" f={C.caramel} o={touchK}>82 of 10,000 elements ever touch the heap</T>
      {Array.from({ length: 10 }).map((_, i) => {
        const show = easeOutExpo(seg(t, 0.2 + i * 0.1, 0.2 + i * 0.1 + 0.3));
        return (
          <rect key={i} x={120 + i * 36} y={60} width={28} height={28} rx={4} fill="none" stroke={C.caramel} strokeWidth={1.4} opacity={show} />
        );
      })}
      <T x={300} y={130} s={14} a="middle" f={C.latte} o={scheduleK}>a missed pattern's next review:</T>
      {days.map((d, i) => {
        const x = 150 + i * 150;
        const show = easeOutExpo(seg(t, 1.9 + i * 0.3, 1.9 + i * 0.3 + 0.4));
        return (
          <g key={d} opacity={show}>
            <rect x={x - 55} y={160} width={110} height={44} rx={6} fill="none" stroke={C.mocha} strokeWidth={1.2} />
            <T x={x} y={188} s={14} a="middle" f={C.crema}>day {d}</T>
          </g>
        );
      })}
      <T x={300} y={250} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 3.0))}>drill again immediately, or after a growing gap?</T>
    </Svg>
  );
}

export function CourseClose({ t }: StepCtx) {
  const milestones = [
    'Milestone 1 — the vocabulary: structures',
    'Milestone 2 — algorithms that act on it',
    'Milestone 3 — judgement, under a clock',
  ];
  return (
    <Svg label="Three lines naming the course's three milestones settling in order, then a closing line stating this is the end of the syllabus with no next topic." h={360}>
      <T x={300} y={24} s={14} a="middle" f={C.latte}>thirty-eight chapters, one hundred twenty-eight topics</T>
      {milestones.map((m, i) => {
        const show = easeOutExpo(seg(t, 0.3 + i * 0.5, 0.3 + i * 0.5 + 0.4));
        return (
          <T key={m} x={300} y={100 + i * 44} s={16} a="middle" f={C.crema} o={show}>{m}</T>
        );
      })}
      <T x={300} y={280} s={14} a="middle" f={C.caramel} o={easeOut(seg(t, 2.1, 2.5))}>the course that taught them as themselves ends here</T>
      <T x={300} y={310} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 3.0))}>no next topic</T>
    </Svg>
  );
}
