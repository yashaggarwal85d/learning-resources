import type { StepCtx } from '../../../../../reels/types';
import { easeOut, seg } from '../../../../../reels/anim';
import { C, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md visual idea): crema/latte = default array/string cells; caramel =
// the "right" pointer, or the thing to look at; cinnamon = the "left" pointer, or a second
// distinct pointer role; cherry (rare) = the best/final window once revealed.
//
// Every number drawn is examples.py's own, independently verified by direct execution: the fixed
// window max-sum on arr=[5,2,-1,0,3], k=3 (max 6) and arr=[1,4,2,10,23,3,1,0,20], k=4 (max 39);
// the variable window on "eceba", k=2 (longest valid window "ece", length 3); the total pointer
// movement bound (<= 2n); and the window-maximum instance reused from dsa.monotonic-stacks-queues
// (nums=[1,3,-1,-3,5,3,6,7], k=3 -> [3,3,5,5,6,7]).

const BOX_H = 26;
const CHAR_W = 0.62;

function boxWidth(label: string, s: number): number {
  return Math.max(30, label.length * s * CHAR_W + 14);
}

/** A rounded box cell, centered at (x, y), sized to fit its own label. */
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

/** A pointer marker: a small triangle below a box, pointing up at it, with a one-word label. */
function Pointer({ x, y, label, color = C.caramel, o = 1 }: { x: number; y: number; label: string; color?: string; o?: number }) {
  return (
    <g opacity={o}>
      <polygon points={`${x - 6},${y + 16} ${x + 6},${y + 16} ${x},${y + 4}`} fill={color} />
      <T x={x} y={y + 34} s={13} f={color} a="middle">
        {label}
      </T>
    </g>
  );
}

/** A translucent rounded rect behind a span of cells, marking the current window. */
function WindowSpan({ x1, x2, y, color = C.caramel, o = 1 }: { x1: number; x2: number; y: number; color?: string; o?: number }) {
  return <rect x={x1 - 22} y={y - 20} width={x2 - x1 + 44} height={40} rx={8} fill="none" stroke={color} strokeWidth={2} opacity={o} />;
}

// --- Fixed window: arr=[5,2,-1,0,3], k=3, verified in examples.py: window sums 6,1,2; max 6. ---
const FIXED_ARR = [5, 2, -1, 0, 3];
const FIXED_K = 3;
const fixedX = (i: number) => 300 - ((FIXED_ARR.length - 1) * 70) / 2 + i * 70;
const FIXED_WINDOWS = [
  { left: 0, right: 2, sum: 6 },
  { left: 1, right: 3, sum: 1 },
  { left: 2, right: 4, sum: 2 },
];

// 1 · OpeningProblem. The naive approach: each window of size k re-summed from zero.
export function OpeningProblem({ t }: StepCtx) {
  const boxesIn = easeOut(seg(t, 0.1, 0.6));
  const w1 = easeOut(seg(t, 0.8, 1.4));
  const w2 = easeOut(seg(t, 1.8, 2.4));
  const costIn = easeOut(seg(t, 2.6, 3.2));
  const challenge = easeOut(seg(t, 3.4, 3.9));
  return (
    <Svg label="Maximum sum of 3 consecutive numbers, recomputed from scratch every time" h={320}>
      <g opacity={boxesIn}>
        {FIXED_ARR.map((v, i) => (
          <Box key={i} x={fixedX(i)} y={90} label={String(v)} s={14} />
        ))}
      </g>
      <WindowSpan x1={fixedX(0)} x2={fixedX(2)} y={90} color={C.caramel} o={w1 > 0 && w1 < 1 ? w1 : w1 >= 1 && w2 === 0 ? 1 : 0} />
      <WindowSpan x1={fixedX(1)} x2={fixedX(3)} y={90} color={C.cinnamon} o={w2 > 0 && w2 < 1 ? w2 : w2 >= 1 ? 1 : 0} />
      <T x={300} y={150} s={13} f={C.crema} a="middle" o={w1}>
        window [5,2,-1]: add all 3 again -&gt; sum 6
      </T>
      <T x={300} y={178} s={13} f={C.crema} a="middle" o={w2}>
        window [2,-1,0]: add all 3 again -&gt; sum 1
      </T>
      <T x={300} y={225} s={13} f={C.taupe} a="middle" o={costIn}>
        every slide redoes all k additions from zero
      </T>
      <T x={300} y={255} s={14} f={C.cherryText} a="middle" o={challenge}>
        can a slide reuse the previous window instead?
      </T>
    </Svg>
  );
}

// 2 · PredictSlideWork. The window at rest, asking what one slide should cost.
export function PredictSlideWork({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  return (
    <Svg label="Only one element leaves and one enters on each slide. How much work is that?" h={300}>
      <g opacity={l}>
        {FIXED_ARR.map((v, i) => (
          <Box key={i} x={fixedX(i)} y={90} label={String(v)} s={14} stroke={i <= 2 ? C.caramel : C.taupe} />
        ))}
      </g>
      <WindowSpan x1={fixedX(0)} x2={fixedX(2)} y={90} color={C.caramel} o={l} />
      <T x={300} y={150} s={13} f={C.taupe} a="middle" o={l}>
        sliding right by one drops the 5, adds the 0
      </T>
      <T x={300} y={185} s={14} f={C.crema} a="middle" o={l}>
        how much work should one slide cost?
      </T>
    </Svg>
  );
}

// 3 · FixedWindowTrace. The three windows traced with real running sums, max highlighted.
export function FixedWindowTrace({ t }: StepCtx) {
  const boxesIn = easeOut(seg(t, 0.05, 0.4));
  const stepCount = FIXED_WINDOWS.length;
  const progress = seg(t, 0.6, 3.0) * stepCount;
  const stepIdx = Math.max(0, Math.min(stepCount - 1, Math.floor(progress)));
  const cur = FIXED_WINDOWS[stepIdx];
  const takeaway = easeOut(seg(t, 3.2, 3.6));
  return (
    <Svg label="Each slide subtracts the outgoing element and adds the incoming one" h={320}>
      <g opacity={boxesIn}>
        {FIXED_ARR.map((v, i) => (
          <Box key={i} x={fixedX(i)} y={90} label={String(v)} s={14} stroke={i === cur.left - 1 ? C.cherryText : C.taupe} />
        ))}
      </g>
      <WindowSpan x1={fixedX(cur.left)} x2={fixedX(cur.right)} y={90} color={C.caramel} />
      <T x={300} y={150} s={14} f={C.crema} a="middle">
        window [{cur.left},{cur.right}]: sum = {cur.sum}
      </T>
      <T x={300} y={182} s={13} f={C.taupe} a="middle">
        running max so far: {Math.max(...FIXED_WINDOWS.slice(0, stepIdx + 1).map((w) => w.sum))}
      </T>
      <T x={300} y={220} s={13} f={C.taupe} a="middle" o={takeaway}>
        reuse the previous window's sum — don't resum from scratch
      </T>
    </Svg>
  );
}

// --- Variable window: "eceba", k=2, verified in examples.py: longest valid window "ece" (len 3). ---
const VAR_STR = ['e', 'c', 'e', 'b', 'a'];
const varX = (i: number) => 300 - ((VAR_STR.length - 1) * 70) / 2 + i * 70;

// 4 · VariableWindowSetup. The target "ece" contrasted with the invalid "eceb".
export function VariableWindowSetup({ t }: StepCtx) {
  const charsIn = easeOut(seg(t, 0.1, 0.6));
  const validIn = easeOut(seg(t, 0.8, 1.4));
  const invalidIn = easeOut(seg(t, 1.8, 2.4));
  const point = easeOut(seg(t, 2.6, 3.1));
  return (
    <Svg label='"eceba", at most 2 distinct characters: "ece" works, "eceb" does not' h={320}>
      <g opacity={charsIn}>
        {VAR_STR.map((c, i) => (
          <Box key={i} x={varX(i)} y={90} label={c} s={14} />
        ))}
      </g>
      <WindowSpan x1={varX(0)} x2={varX(2)} y={90} color={C.cherryText} o={validIn} />
      <T x={300} y={150} s={13} f={C.crema} a="middle" o={validIn}>
        "ece": 2 distinct characters ('e','c') — valid, length 3
      </T>
      <WindowSpan x1={varX(0)} x2={varX(3)} y={90} color={C.cinnamon} o={invalidIn} />
      <T x={300} y={180} s={13} f={C.crema} a="middle" o={invalidIn}>
        "eceb": 3 distinct characters — too many
      </T>
      <T x={300} y={230} s={14} f={C.taupe} a="middle" o={point}>
        no formula gives the window's size in advance
      </T>
    </Svg>
  );
}

// 5 · PredictShrink. The window at "ece" + "b", 3 distinct — which pointer fixes it.
export function PredictShrink({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  return (
    <Svg label="The window now holds 3 distinct characters. Which pointer moves?" h={300}>
      <g opacity={l}>
        {VAR_STR.map((c, i) => (
          <Box key={i} x={varX(i)} y={90} label={c} s={14} stroke={i <= 3 ? C.cinnamon : C.taupe} />
        ))}
      </g>
      <WindowSpan x1={varX(0)} x2={varX(3)} y={90} color={C.cinnamon} o={l} />
      <Pointer x={varX(0)} y={90} label="left" color={C.caramel} o={l} />
      <Pointer x={varX(3)} y={90 - 70} label="right" color={C.cinnamon} o={l} />
      <T x={300} y={150} s={13} f={C.taupe} a="middle" o={l}>
        "eceb" has 3 distinct characters — one too many for k=2
      </T>
      <T x={300} y={185} s={14} f={C.crema} a="middle" o={l}>
        which pointer moves to fix it?
      </T>
    </Svg>
  );
}

// --- Variable window full trace on "eceba", k=2: left/right positions by step, verified in
// examples.py. right visits 0,1,2,3,4; left starts 0 and jumps to 2 only when right=3. ---
const VAR_TRACE: { left: number; right: number; distinct: number }[] = [
  { left: 0, right: 0, distinct: 1 },
  { left: 0, right: 1, distinct: 2 },
  { left: 0, right: 2, distinct: 2 },
  { left: 2, right: 3, distinct: 2 },
  { left: 3, right: 4, distinct: 2 },
];

// 6 · VariableWindowTrace. Right expands, left shrinks only when the invariant breaks.
export function VariableWindowTrace({ t }: StepCtx) {
  const boxesIn = easeOut(seg(t, 0.05, 0.4));
  const stepCount = VAR_TRACE.length;
  const progress = seg(t, 0.6, 3.6) * stepCount;
  const stepIdx = Math.max(0, Math.min(stepCount - 1, Math.floor(progress)));
  const cur = VAR_TRACE[stepIdx];
  const isBest = cur.right - cur.left + 1 === 3;
  const takeaway = easeOut(seg(t, 3.8, 4.2));
  return (
    <Svg label="Right expands the window; left shrinks it only when there are too many distinct characters" h={320}>
      <g opacity={boxesIn}>
        {VAR_STR.map((c, i) => (
          <Box key={i} x={varX(i)} y={90} label={c} s={14} stroke={isBest && i >= cur.left && i <= cur.right ? C.cherryText : C.taupe} />
        ))}
      </g>
      <WindowSpan x1={varX(cur.left)} x2={varX(cur.right)} y={90} color={isBest ? C.cherryText : C.caramel} />
      <Pointer x={varX(cur.left)} y={90} label="left" color={C.caramel} />
      <Pointer x={varX(cur.right)} y={90 - 70} label="right" color={C.cinnamon} />
      <T x={300} y={150} s={14} f={C.crema} a="middle">
        window [{cur.left},{cur.right}]: {cur.distinct} distinct, length {cur.right - cur.left + 1}
      </T>
      <T x={300} y={185} s={13} f={C.taupe} a="middle" o={takeaway}>
        shrinking is the only fix — left never needs to move back
      </T>
    </Svg>
  );
}

// 7 · PointerBound. left/right positions over the 5 steps, both strictly non-decreasing.
export function PointerBound({ t }: StepCtx) {
  const axisIn = easeOut(seg(t, 0.1, 0.5));
  const n = VAR_TRACE.length;
  const stepX = (i: number) => 90 + i * 100;
  const posY = (pos: number) => 230 - pos * 40;
  const progress = seg(t, 0.6, 3.4) * n;
  const visibleCount = Math.max(1, Math.min(n, Math.ceil(progress)));
  const moveCount = VAR_TRACE.slice(0, visibleCount).reduce((acc, cur, i) => {
    if (i === 0) return 1;
    const prev = VAR_TRACE[i - 1];
    return acc + (cur.right - prev.right) + (cur.left - prev.left);
  }, 0);
  const countIn = easeOut(seg(t, 3.6, 4.0));
  return (
    <Svg label="Left and right positions over time: both only ever increase" h={320}>
      <g opacity={axisIn}>
        <line x1={70} y1={230} x2={70} y2={30} stroke={C.mocha} strokeWidth={1.4} />
        <line x1={70} y1={230} x2={70 + (n - 1) * 100 + 20} y2={230} stroke={C.mocha} strokeWidth={1.4} />
        <T x={40} y={30} s={12} f={C.taupe} a="end">
          pos
        </T>
        <T x={300} y={265} s={12} f={C.taupe} a="middle">
          step (right pointer's index)
        </T>
      </g>
      {VAR_TRACE.slice(0, visibleCount).map((pt, i) => (
        <g key={`r${i}`}>
          <circle cx={stepX(i)} cy={posY(pt.right)} r={5} fill={C.cinnamon} />
          {i > 0 && <line x1={stepX(i - 1)} y1={posY(VAR_TRACE[i - 1].right)} x2={stepX(i)} y2={posY(pt.right)} stroke={C.cinnamon} strokeWidth={1.6} />}
        </g>
      ))}
      {VAR_TRACE.slice(0, visibleCount).map((pt, i) => (
        <g key={`l${i}`}>
          <circle cx={stepX(i)} cy={posY(pt.left)} r={5} fill={C.caramel} />
          {i > 0 && <line x1={stepX(i - 1)} y1={posY(VAR_TRACE[i - 1].left)} x2={stepX(i)} y2={posY(pt.left)} stroke={C.caramel} strokeWidth={1.6} />}
        </g>
      ))}
      <T x={300} y={300} s={13} f={C.crema} a="middle" o={countIn}>
        total pointer moves so far: {moveCount} (at most 2n = {2 * n})
      </T>
    </Svg>
  );
}

// --- Window maximum, reused from dsa.monotonic-stacks-queues: nums=[1,3,-1,-3,5,3,6,7], k=3 ->
// [3,3,5,5,6,7], verified again in this topic's own examples.py. ---
const WMAX_NUMS = [1, 3, -1, -3, 5, 3, 6, 7];
const WMAX_K = 3;
const WMAX_OUT = [3, 3, 5, 5, 6, 7];
const wmaxX = (i: number) => 300 - ((WMAX_NUMS.length - 1) * 56) / 2 + i * 56;

// 8 · WindowMaxReuse. The array with a sliding window span, and the output row filling in.
export function WindowMaxReuse({ t }: StepCtx) {
  const boxesIn = easeOut(seg(t, 0.05, 0.4));
  const windowCount = WMAX_OUT.length;
  const progress = seg(t, 0.6, 3.4) * windowCount;
  const idx = Math.max(0, Math.min(windowCount - 1, Math.floor(progress)));
  const takeaway = easeOut(seg(t, 3.6, 4.0));
  return (
    <Svg label="Window maximum reuses the monotonic deque from Chapter 2, not a new structure" h={340}>
      <g opacity={boxesIn}>
        {WMAX_NUMS.map((v, i) => (
          <Box key={i} x={wmaxX(i)} y={80} label={String(v)} s={13} stroke={i >= idx && i <= idx + WMAX_K - 1 ? C.caramel : C.taupe} />
        ))}
      </g>
      <T x={300} y={150} s={13} f={C.taupe} a="middle">
        window [{idx},{idx + WMAX_K - 1}] max = {WMAX_OUT[idx]} (via the Ch.2 monotonic deque)
      </T>
      <g>
        {WMAX_OUT.map((v, i) => (
          <Box key={i} x={wmaxX(i) + 28} y={220} label={String(v)} s={13} o={i <= idx ? 1 : 0.15} stroke={i === idx ? C.cherryText : C.taupe} />
        ))}
      </g>
      <T x={300} y={260} s={12} f={C.taupe} a="middle">
        output: [3, 3, 5, 5, 6, 7]
      </T>
      <T x={300} y={295} s={13} f={C.taupe} a="middle" o={takeaway}>
        sum is invertible; max isn't — that's why the deque exists
      </T>
    </Svg>
  );
}

// 9 · Recap. Three-card strip: the chapter's three payoffs of one idea.
export function Recap({ t }: StepCtx) {
  const cards = [
    { label: 'fixed window: O(1) slide', x: 150, y: 80 },
    { label: 'variable window: shrink-only', x: 450, y: 80 },
    { label: 'window max: reuse the deque', x: 300, y: 170 },
  ];
  return (
    <Svg label="Three cards: fixed window, variable window, window maximum" h={280}>
      {cards.map((c, i) => {
        const op = easeOut(seg(t, 0.2 + i * 0.5, 0.6 + i * 0.5));
        return (
          <g key={c.label} opacity={op}>
            <Box x={c.x} y={c.y} label={c.label} s={12} />
          </g>
        );
      })}
      <T x={300} y={230} s={13} f={C.crema} a="middle" o={easeOut(seg(t, 1.8, 2.2))}>
        one window, two invariants — next: many queries, one pass
      </T>
    </Svg>
  );
}
