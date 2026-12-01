import type { StepCtx } from '../../../../../reels/types';
import { easeOut, seg } from '../../../../../reels/anim';
import { C, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md visual idea): crema/taupe = default array cells; caramel = the
// slot or value being acted on right now; cinnamon = a second distinct role (the wrong trace, the
// count being decoded); cherry = the final answer or the duplicate once revealed.
//
// Every number drawn is examples.py's own, independently verified by direct execution: the hook
// array arr = [3, 1, 2, 5, 3, 7, 6] (missing 4, duplicate 3); GfG's own single-missing instance
// arr = [2, -3, 4, 1, 1, 7] (answer 3) and multi instance arr = [1, 1, 2, 3, 3, 5] (missing 4, 6;
// duplicate 1, 3); the wrong-vs-right swap condition on arr = [2, 1, 2] (wrong condition loops
// forever, right condition finishes in one swap); GfG's sign-marking instance arr = [1, 3, 2, 1]
// (duplicate 1); the modular-encoding walk on a small slot, decoded via % n and // n.

const BOX_H = 26;
const CHAR_W = 0.62;

function boxWidth(label: string, s: number): number {
  return Math.max(30, label.length * s * CHAR_W + 14);
}

function Box({ x, y, label, stroke = C.taupe, fill = C.cocoa, textColor = C.crema, s = 14, o = 1 }: { x: number; y: number; label: string; stroke?: string; fill?: string; textColor?: string; s?: number; o?: number }) {
  const w = boxWidth(label, s);
  return (
    <g opacity={o}>
      <rect x={x - w / 2} y={y - BOX_H / 2} width={w} height={BOX_H} rx={5} fill={fill} stroke={stroke} strokeWidth={1.4} />
      <T x={x} y={y + 4} s={s} f={textColor} a="middle">
        {label}
      </T>
    </g>
  );
}

// --- Hook array: arr = [3, 1, 2, 5, 3, 7, 6], missing 4, duplicate 3, verified in examples.py. ---
const HOOK = [3, 1, 2, 5, 3, 7, 6];
const hookX = (i: number) => 300 - ((HOOK.length - 1) * 60) / 2 + i * 60;

// 1 · ShuffledHome. A shuffled 1..n array, one value missing, one doubled, no spare array.
export function ShuffledHome({ t }: StepCtx) {
  const boxesIn = easeOut(seg(t, 0.1, 0.6));
  const idxIn = easeOut(seg(t, 0.8, 1.2));
  const questionIn = easeOut(seg(t, 1.6, 2.2));
  return (
    <Svg label="A shuffled permutation with one value missing and one repeated, no spare array" h={300}>
      <g opacity={boxesIn}>
        {HOOK.map((v, i) => (
          <Box key={i} x={hookX(i)} y={80} label={String(v)} s={14} />
        ))}
      </g>
      <g opacity={idxIn}>
        {HOOK.map((_, i) => (
          <T key={i} x={hookX(i)} y={115} s={13} f={C.taupe} a="middle">
            {i}
          </T>
        ))}
      </g>
      <T x={300} y={170} s={13} f={C.crema} a="middle" o={questionIn}>
        one value is missing, one value shows up twice
      </T>
      <T x={300} y={200} s={14} f={C.cherryText} a="middle" o={questionIn}>
        find both — without allocating a second array
      </T>
    </Svg>
  );
}

// 2 · PredictApproach. Three ways to spend the budget: sort, hash, or use the array itself.
export function PredictApproach({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  const rows = ['sort it, then scan for the break', 'hash every value as seen', 'swap each value toward its own slot'];
  return (
    <Svg label="Which of these spends no extra time and no extra memory?" h={300}>
      <g opacity={l}>
        {rows.map((r, i) => (
          <Box key={i} x={300} y={70 + i * 50} label={r} s={13} stroke={i === 2 ? C.caramel : C.taupe} />
        ))}
      </g>
      <T x={300} y={250} s={13} f={C.taupe} a="middle" o={l}>
        every value already names a slot — can the array itself be the hash set?
      </T>
    </Svg>
  );
}

// --- Cyclic-sort trace on the hook array. ---
// 3 · CyclicSortTrace. Values visibly walk to their home cells over the full pass.
export function CyclicSortTrace({ t }: StepCtx) {
  // Hand-traced swap sequence for [3,1,2,5,3,7,6] under arr[i] != arr[arr[i]-1]:
  // i=0: a[0]=3 -> home idx2, a[2]=2 -> swap: [2,1,3,5,3,7,6]
  // i=0: a[0]=2 -> home idx1, a[1]=1 -> swap: [1,2,3,5,3,7,6]
  // i=0: a[0]=1 == a[0] home -> advance; i=1: a[1]=2 home -> advance
  // i=2: a[2]=3 home -> advance; i=3: a[3]=5 -> home idx4, a[4]=3 -> swap: [1,2,3,3,5,7,6]
  // i=3: a[3]=3 == a[2]=3 -> advance (duplicate settles here); i=4: a[4]=5 home -> advance
  // i=5: a[5]=7 -> home idx6, a[6]=6 -> swap: [1,2,3,3,5,6,7]
  // i=5: a[5]=6 home -> advance; i=6: a[6]=7 home -> advance. Final: [1,2,3,3,5,6,7]
  const frames = [
    [3, 1, 2, 5, 3, 7, 6],
    [2, 1, 3, 5, 3, 7, 6],
    [1, 2, 3, 5, 3, 7, 6],
    [1, 2, 3, 3, 5, 7, 6],
    [1, 2, 3, 3, 5, 6, 7],
  ];
  const n = frames.length;
  const progress = seg(t, 0.1, 3.4) * n;
  const idx = Math.max(0, Math.min(n - 1, Math.floor(progress)));
  const resultIn = easeOut(seg(t, 3.6, 4.0));
  return (
    <Svg label="Swap each value toward the slot that already matches it" h={300}>
      {frames[idx].map((v, i) => (
        <Box key={i} x={hookX(i)} y={70} label={String(v)} s={14} stroke={v === i + 1 ? C.taupe : C.caramel} />
      ))}
      <T x={300} y={115} s={12} f={C.taupe} a="middle">
        a box matching its own index is home
      </T>
      <T x={300} y={170} s={13} f={C.crema} a="middle" o={resultIn}>
        settled: 1, 2, 3, 3, 5, 6, 7 — index 3 still holds 3, not 4
      </T>
    </Svg>
  );
}

// 4 · AmortizedSwapCount. A running tally of values seated, never exceeding n.
export function AmortizedSwapCount({ t }: StepCtx) {
  const tallySeq = [0, 1, 2, 3, 4, 5, 6]; // 6 swaps/settles across the hook trace, bounded by n=7
  const n = tallySeq.length;
  const progress = seg(t, 0.1, 3.2) * n;
  const idx = Math.max(0, Math.min(n - 1, Math.floor(progress)));
  const resultIn = easeOut(seg(t, 3.4, 3.8));
  const barW = 220;
  const fillW = (tallySeq[idx] / 7) * barW;
  return (
    <Svg label="Every swap seats one value home for good, so the whole pass still costs a single pass" h={260}>
      <rect x={190} y={100} width={barW} height={22} rx={5} fill="none" stroke={C.taupe} strokeWidth={1.4} />
      <rect x={190} y={100} width={fillW} height={22} rx={5} fill={C.caramel} opacity={0.85} />
      <T x={300} y={145} s={13} f={C.crema} a="middle">
        values seated so far: {tallySeq[idx]} of 7
      </T>
      <T x={300} y={195} s={13} f={C.taupe} a="middle" o={resultIn}>
        a while-loop inside a for-loop, but the tally never exceeds n
      </T>
    </Svg>
  );
}

// --- Step 5: wrong vs right swap condition, arr = [2, 1, 2], verified in examples.py. ---
// 5 · SwapConditionCompare. The wrong condition loops forever; the right one finishes in one swap.
export function SwapConditionCompare({ t }: StepCtx) {
  const setupIn = easeOut(seg(t, 0.1, 0.6));
  const wrongIn = easeOut(seg(t, 0.8, 2.2));
  const rightIn = easeOut(seg(t, 2.4, 3.0));
  const arrX = (i: number) => 220 + i * 70;
  return (
    <Svg label="Compare against what the target slot already holds, never against where you're standing" h={320}>
      <g opacity={setupIn}>
        {[2, 1, 2].map((v, i) => (
          <Box key={i} x={arrX(i)} y={50} label={String(v)} s={14} />
        ))}
      </g>
      <T x={300} y={90} s={11} f={C.taupe} a="middle" o={setupIn}>
        value 2 already sits at its own home, index 1
      </T>
      <T x={300} y={135} s={12} f={C.cinnamon} a="middle" o={wrongIn}>
        arr[i] != i+1
      </T>
      <T x={300} y={160} s={12} f={C.cinnamon} a="middle" o={wrongIn}>
        at index 2: swaps 2 with itself, forever
      </T>
      <T x={300} y={210} s={12} f={C.caramel} a="middle" o={rightIn}>
        arr[i] != arr[arr[i]-1]
      </T>
      <T x={300} y={235} s={12} f={C.caramel} a="middle" o={rightIn}>
        at index 2: sees a[2]==a[1], advances in one swap
      </T>
      <T x={300} y={280} s={13} f={C.cherryText} a="middle" o={rightIn}>
        compare to the slot's value, never to the position alone
      </T>
    </Svg>
  );
}

// 6 · PredictFinalScan. One broken slot: does it name one fact, or two?
export function PredictFinalScan({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  const settled = [1, 2, 3, 3, 5, 6, 7];
  const brokenIdx = 3;
  return (
    <Svg label="One broken slot: does it name one fact, or two?" h={280}>
      <g opacity={l}>
        {settled.map((v, i) => (
          <Box key={i} x={hookX(i)} y={70} label={String(v)} s={14} stroke={i === brokenIdx ? C.caramel : C.taupe} />
        ))}
      </g>
      <T x={hookX(brokenIdx)} y={105} s={11} f={C.caramel} a="middle" o={l}>
        index 3 holds 3, not 4
      </T>
      <T x={300} y={175} s={13} f={C.crema} a="middle" o={l}>
        what does that one slot actually tell you?
      </T>
    </Svg>
  );
}

// --- Step 7: sign marking, GfG instance arr = [1, 3, 2, 1], verified in examples.py. ---
// 7 · SignMarking. Negate the slot a value points to; a negative hit reveals the repeat.
export function SignMarking({ t }: StepCtx) {
  const SM = [1, 3, 2, 1];
  const smX = (i: number) => 240 + i * 55;
  const frames = [
    [1, 3, 2, 1],
    [-1, 3, 2, 1],
    [-1, 3, -2, 1],
    [-1, -3, -2, 1],
  ];
  const n = frames.length;
  const progress = seg(t, 0.1, 2.6) * n;
  const idx = Math.max(0, Math.min(n - 1, Math.floor(progress)));
  const hitIn = easeOut(seg(t, 2.8, 3.3));
  return (
    <Svg label="Negate the slot a value points to — no swap, just a sign flipped in passing" h={300}>
      {SM.map((_, i) => (
        <Box key={i} x={smX(i)} y={70} label={String(frames[idx][i])} s={14} stroke={frames[idx][i] < 0 ? C.cinnamon : C.taupe} />
      ))}
      <T x={300} y={115} s={12} f={C.taupe} a="middle">
        visiting value v negates slot v-1
      </T>
      <T x={300} y={170} s={13} f={C.cherryText} a="middle" o={hitIn}>
        already-negative slot hit again: duplicate is 1
      </T>
    </Svg>
  );
}

// 8 · ModularEncode. One slot zoomed in, decoded as a remainder and a quotient.
export function ModularEncode({ t }: StepCtx) {
  const n = 6;
  const steps = [0, 1, 2]; // count climbs 0 -> 1 -> 2 as the slot is hit twice
  const progress = seg(t, 0.1, 2.6) * steps.length;
  const idx = Math.max(0, Math.min(steps.length - 1, Math.floor(progress)));
  const count = steps[idx];
  const encoded = 4 + count * n; // slot holds value 4, visited `count` times
  const resultIn = easeOut(seg(t, 2.8, 3.3));
  return (
    <Svg label="When one sign can't carry a count, let the slot carry a count too" h={300}>
      <rect x={250} y={60} width={100} height={BOX_H} rx={5} fill={C.cocoa} stroke={C.caramel} strokeWidth={1.4} />
      <T x={300} y={78} s={16} f={C.crema} a="middle">
        {encoded}
      </T>
      <T x={300} y={115} s={12} f={C.taupe} a="middle">
        slot incremented by n = {n} on every visit
      </T>
      <T x={300} y={160} s={13} f={C.crema} a="middle" o={resultIn}>
        {encoded} % {n} = 4 (the value)
      </T>
      <T x={300} y={190} s={13} f={C.cherryText} a="middle" o={resultIn}>
        {encoded} // {n} = {count} (how many times seen)
      </T>
    </Svg>
  );
}

// 9 · Recap. Three cards: move it, mark it, encode it.
export function Recap({ t }: StepCtx) {
  const cards = [
    { label: 'cyclic sort: swap to home', x: 150, y: 80 },
    { label: 'sign marking: negate to flag', x: 450, y: 80 },
    { label: 'modular encoding: pack a count', x: 300, y: 170 },
  ];
  return (
    <Svg label="Move it, mark it, or encode it: one fact, three different costs" h={280}>
      {cards.map((c, i) => {
        const op = easeOut(seg(t, 0.2 + i * 0.5, 0.6 + i * 0.5));
        return (
          <g key={c.label} opacity={op}>
            <Box x={c.x} y={c.y} label={c.label} s={12} />
          </g>
        );
      })}
      <T x={300} y={230} s={13} f={C.crema} a="middle" o={easeOut(seg(t, 1.8, 2.2))}>
        same fact, three tools — next: bits inside one word
      </T>
    </Svg>
  );
}
