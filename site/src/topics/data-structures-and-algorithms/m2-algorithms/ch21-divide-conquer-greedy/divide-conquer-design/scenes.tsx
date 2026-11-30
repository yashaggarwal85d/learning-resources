import type { StepCtx } from '../../../../../reels/types';
import { clamp, easeOut, lerp, seg } from '../../../../../reels/anim';
import { C, Draw, Reticle, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md): crema = the current recursive call or tree node; latte = secondary
// labels (a count, a weight); taupe = a call not yet active; caramel = the thing to look at (the
// combine step closing a recursion); cinnamon (rare) = the alternative being compared; cherryText
// = unused in this topic (no failure case here).
//
// Every printed number is examples.py's: the 16-key deck's 48 comparisons at depth 4; the
// 12-element array's 4 iterations landing on index 7; the master theorem's case 2 for both
// recurrences. The deck and array values shown moving are the exact ones in examples.py.

const DECK = [7, 3, 9, 3, 1, 12, 5, 6, 8, 9, 10, 11, 4, 2, 3, 13];
const ARRAY = [1, 3, 3, 3, 5, 7, 7, 9, 11, 11, 13, 15];

// 1 · Opening. Merge sort's 16-key deck and binary search's 12-element array each draw their
// first two levels of splits on the same beat, side by side, before anything is named.
export function Opening({ t }: StepCtx) {
  const l1 = easeOut(seg(t, 0.2, 1.0));
  const l2 = easeOut(seg(t, 1.0, 1.8));
  return (
    <Svg label="Merge sort's sixteen-key deck and binary search's twelve-element array each split in half, twice, on the same beat, before either algorithm is named" h={300}>
      <T x={40} y={28} s={12} f={C.latte}>merge sort — 16 keys</T>
      <rect x={40} y={44} width={220} height={26} fill="none" stroke={C.crema} strokeWidth={1.4} />
      <g opacity={l1}>
        <rect x={40} y={82} width={108} height={22} fill="none" stroke={C.crema} strokeWidth={1.2} />
        <rect x={152} y={82} width={108} height={22} fill="none" stroke={C.crema} strokeWidth={1.2} />
      </g>
      <g opacity={l2}>
        <rect x={40} y={116} width={52} height={20} fill="none" stroke={C.line} strokeWidth={1} />
        <rect x={96} y={116} width={52} height={20} fill="none" stroke={C.line} strokeWidth={1} />
        <rect x={152} y={116} width={52} height={20} fill="none" stroke={C.line} strokeWidth={1} />
        <rect x={208} y={116} width={52} height={20} fill="none" stroke={C.line} strokeWidth={1} />
      </g>
      <T x={330} y={28} s={12} f={C.latte}>binary search — 12 keys</T>
      <rect x={330} y={44} width={220} height={26} fill="none" stroke={C.crema} strokeWidth={1.4} />
      <g opacity={l1}>
        <rect x={330} y={82} width={108} height={22} fill="none" stroke={C.taupe} strokeWidth={1} />
        <rect x={442} y={82} width={108} height={22} fill="none" stroke={C.caramel} strokeWidth={1.4} />
      </g>
      <g opacity={l2}>
        <rect x={442} y={116} width={52} height={20} fill="none" stroke={C.taupe} strokeWidth={1} />
        <rect x={498} y={116} width={52} height={20} fill="none" stroke={C.caramel} strokeWidth={1.4} />
      </g>
      <T x={300} y={270} s={13} f={C.crema} a="middle" o={l2}>both split in half before doing anything else</T>
    </Svg>
  );
}

// 2 · PredictShape. The question frame: both trees shown mid-split, no answer yet.
export function PredictShape({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.9));
  return (
    <Svg label="Both algorithms split their input in half. What is the one sentence that describes what both of them do next?" h={300}>
      <g opacity={l}>
        <rect x={120} y={60} width={360} height={30} fill="none" stroke={C.crema} strokeWidth={1.4} />
        <rect x={120} y={110} width={176} height={26} fill="none" stroke={C.line} strokeWidth={1.1} />
        <rect x={304} y={110} width={176} height={26} fill="none" stroke={C.line} strokeWidth={1.1} />
      </g>
      <T x={300} y={200} s={14} f={C.crema} a="middle" o={l}>split in half — then what?</T>
    </Svg>
  );
}

// 3 · MergeSortTemplate. The 16-key deck's recursion unwinds: base cases at depth 4, merges
// drawing bottom-up with each merge's own comparison count printed beside it.
export function MergeSortTemplate({ t }: StepCtx) {
  const depth4 = easeOut(seg(t, 0.1, 0.7));
  const mergeUp1 = easeOut(seg(t, 0.8, 1.6)); // 8 merges of 2 -> 4 of 4
  const mergeUp2 = easeOut(seg(t, 1.7, 2.5)); // 4 merges of 4 -> 2 of 8
  const mergeUp3 = easeOut(seg(t, 2.6, 3.4)); // 2 merges of 8 -> 1 of 16
  const total = Math.round(lerp(0, 48, clamp((t - 0.8) / 2.6)));
  return (
    <Svg label="Merge sort's sixteen-key deck splits down to single elements, then merges back up level by level, each level's total comparison count counting toward forty-eight" h={320}>
      <T x={40} y={24} s={12} f={C.latte}>16 single-element base cases, then merge upward</T>
      {DECK.map((v, i) => (
        <g key={i} opacity={depth4}>
          <rect x={40 + i * 33} y={40} width={29} height={22} fill="none" stroke={C.line} strokeWidth={1} />
          <T x={40 + i * 33 + 14.5} y={55} s={13} f={C.taupe} a="middle">{v}</T>
        </g>
      ))}
      <g opacity={mergeUp1}>
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={40 + i * 66} y={84} width={62} height={20} fill="none" stroke={C.crema} strokeWidth={1.1} />
        ))}
      </g>
      <g opacity={mergeUp2}>
        {Array.from({ length: 4 }, (_, i) => (
          <rect key={i} x={40 + i * 132} y={120} width={128} height={20} fill="none" stroke={C.crema} strokeWidth={1.2} />
        ))}
      </g>
      <g opacity={mergeUp3}>
        <rect x={40} y={156} width={264} height={22} fill="none" stroke={C.caramel} strokeWidth={1.6} />
        <rect x={312} y={156} width={264} height={22} fill="none" stroke={C.caramel} strokeWidth={1.6} />
      </g>
      <T x={40} y={210} s={13} f={C.crema} o={mergeUp3}>{`running total: ${total} comparisons, depth 4`}</T>
      <T x={40} y={232} s={13} f={C.quiet} o={mergeUp3}>combine does real work at every level</T>
    </Svg>
  );
}

// 4 · BinarySearchTemplate. The 12-element array's live range halves each beat, searching for 9,
// landing on index 7 after 4 iterations; combine is just returning the recursive half's answer.
export function BinarySearchTemplate({ t }: StepCtx) {
  // Real trace for target 9 on ARRAY, lo/hi narrowing (half-open [lo, hi)).
  const trace: [number, number][] = [[0, 12], [7, 12], [7, 8], [7, 8]];
  const idx = Math.max(0, Math.min(trace.length - 1, Math.floor(seg(t, 0.2, 3.0) * trace.length)));
  const [lo, hi] = trace[idx];
  const reveal = easeOut(seg(t, 0.1, 0.5));
  const found = t > 3.1;
  return (
    <Svg label="Binary search's twelve-element array narrows its live range by half each beat, landing on index seven after four iterations; combine is only returning what the recursive half found" h={300}>
      <T x={40} y={24} s={12} f={C.latte}>12-element array, searching for 9</T>
      {ARRAY.map((v, i) => (
        <g key={i} opacity={reveal}>
          <rect x={40 + i * 44} y={40} width={40} height={26} fill="none" stroke={i >= lo && i < hi ? C.caramel : C.taupe} strokeWidth={i >= lo && i < hi ? 1.6 : 1} />
          <T x={40 + i * 44 + 20} y={57} s={13} f={found && v === 9 ? C.caramel : C.crema} a="middle">{v}</T>
        </g>
      ))}
      <T x={40} y={100} s={13} f={C.crema} o={reveal}>{`iteration ${idx}, live range [${lo}, ${hi})`}</T>
      {found && <T x={40} y={124} s={13} f={C.caramel}>found at index 7 in 4 iterations</T>}
    </Svg>
  );
}

// 5 · RecurrenceReveal. The two recurrences side by side, each landing on master-theorem case 2,
// with the resulting bound locking on.
export function RecurrenceReveal({ t }: StepCtx) {
  const lockL = seg(t, 1.6, 2.0);
  const lockR = seg(t, 2.6, 3.0);
  return (
    <Svg label="Merge sort's recurrence, two T of n over two plus theta of n, and binary search's recurrence, T of n over two plus theta of one, each land in the master theorem's case two" h={300}>
      <T x={40} y={40} s={13} f={C.crema} serif italic>T(n) = 2T(n/2) + Θ(n)</T>
      <T x={40} y={68} s={12} f={C.latte}>case 2: a·f(n/b) = f(n)</T>
      <Reticle x={110} y={108} w={170} h={34} t={t} at={1.6} color={C.caramel} />
      <T x={40} y={114} s={14} f={C.caramel} o={easeOut(lockL)}>Θ(n log n)</T>

      <T x={340} y={40} s={13} f={C.crema} serif italic>T(n) = T(n/2) + Θ(1)</T>
      <T x={340} y={68} s={12} f={C.latte}>case 2: a·f(n/b) = f(n)</T>
      <Reticle x={420} y={108} w={170} h={34} t={t} at={2.6} color={C.caramel} />
      <T x={340} y={114} s={14} f={C.caramel} o={easeOut(lockR)}>Θ(log n)</T>

      <T x={300} y={180} s={12} f={C.quiet} a="middle" o={easeOut(seg(t, 3.1, 3.6))}>same case, read off the theorem, not re-derived</T>
    </Svg>
  );
}

// 6 · DepthCompare. Both trees' depths (4 and 4) side by side, with their total-cost counters
// landing far apart: 48 against 4.
export function DepthCompare({ t }: StepCtx) {
  const count1 = Math.round(lerp(0, 48, easeOut(seg(t, 0.3, 2.2))));
  const count2 = Math.round(lerp(0, 4, easeOut(seg(t, 0.3, 2.2))));
  return (
    <Svg label="Both recursions are four levels deep; merge sort's total comparison count reaches forty-eight while binary search's reaches four, because the combine step, not the depth, decides the total" h={280}>
      <T x={40} y={30} s={12} f={C.latte}>depth 4</T>
      <T x={340} y={30} s={12} f={C.latte}>depth 4</T>
      <Bar4 x={40} t={t} color={C.crema} />
      <Bar4 x={340} t={t} color={C.cinnamon} />
      <T x={40} y={210} s={22} f={C.caramel} serif>{count1}</T>
      <T x={340} y={210} s={22} f={C.caramel} serif>{count2}</T>
      <T x={40} y={232} s={13} f={C.quiet}>total comparisons</T>
      <T x={340} y={232} s={13} f={C.quiet}>total comparisons</T>
    </Svg>
  );
}

function Bar4({ x, t, color }: { x: number; t: number; color: string }) {
  return (
    <>
      {[0, 1, 2, 3].map((d) => {
        const o = easeOut(seg(t, 0.1 + d * 0.15, 0.4 + d * 0.15));
        return <rect key={d} x={x + d * 40} y={50} width={34} height={24} fill="none" stroke={color} strokeWidth={1.2} opacity={o} />;
      })}
    </>
  );
}

// 7 · Recap. Both trees collapse to one line each, then the two recurrences fade in beneath.
export function Recap({ t }: StepCtx) {
  const l1 = easeOut(seg(t, 0.2, 1.0));
  const l2 = easeOut(seg(t, 1.1, 1.9));
  const l3 = easeOut(seg(t, 2.1, 3.0));
  return (
    <Svg label="Split, solve, combine applies to both merge sort and binary search; the two recurrences fade in beneath, and the next habit this chapter names does not shrink the problem at all" h={280}>
      <T x={300} y={70} s={16} f={C.crema} serif a="middle" o={l1}>split, solve, combine</T>
      <T x={300} y={110} s={13} f={C.latte} a="middle" o={l2}>merge sort — Θ(n log n) · binary search — Θ(log n)</T>
      <T x={300} y={170} s={13} f={C.caramel} a="middle" o={l3}>the next habit does not shrink the problem at all</T>
    </Svg>
  );
}
