import type { StepCtx } from '../../../../../reels/types';
import { easeOut, seg } from '../../../../../reels/anim';
import { C, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md visual idea): crema/latte = default array cells; caramel = the
// value or choice being highlighted right now; cinnamon = a second distinct role (the discarded
// run, the minimum trace); cherry = the final answer once revealed.
//
// Every number drawn is examples.py's own, independently verified by direct execution: Kadane's
// trace on arr=[2,3,-8,7,-1,2,3] (running values 2,5,-3,7,6,8,11, answer 11, from [7,-1,2,3]);
// the circular reduction on arr=[8,-8,9,-9,10,-11,12] (total=11, max=12, min=-11, circular=22);
// the 2D reduction on GeeksforGeeks's own 4x5 instance (best submatrix rows[1,3] x cols[1,3] = 29).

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

function Span({ x1, x2, y, color = C.caramel, o = 1 }: { x1: number; x2: number; y: number; color?: string; o?: number }) {
  return <rect x={x1 - 20} y={y - 20} width={x2 - x1 + 40} height={40} rx={8} fill="none" stroke={color} strokeWidth={2} opacity={o} />;
}

// --- Kadane's 1D trace: arr=[2,3,-8,7,-1,2,3], verified in examples.py. ---
const ARR_1D = [2, 3, -8, 7, -1, 2, 3];
const RUN_1D = [2, 5, -3, 7, 6, 8, 11];
const BEST_1D = [2, 5, 5, 7, 7, 8, 11];
const arr1dX = (i: number) => 300 - ((ARR_1D.length - 1) * 60) / 2 + i * 60;

// 1 · OpeningProblem. Several (l, r) pairs checked one by one, each summed from scratch.
export function OpeningProblem({ t }: StepCtx) {
  const boxesIn = easeOut(seg(t, 0.1, 0.5));
  const pairs: [number, number, number][] = [
    [0, 2, -3],
    [3, 6, 11],
    [1, 4, 1],
    [0, 6, 6],
  ];
  const n = pairs.length;
  const progress = seg(t, 0.7, 3.0) * n;
  const idx = Math.max(0, Math.min(n - 1, Math.floor(progress)));
  const [l, r, sum] = pairs[idx];
  const bestIn = easeOut(seg(t, 3.2, 3.6));
  return (
    <Svg label="Every possible subarray checked one by one, each summed from scratch" h={300}>
      <g opacity={boxesIn}>
        {ARR_1D.map((v, i) => (
          <Box key={i} x={arr1dX(i)} y={70} label={String(v)} s={14} />
        ))}
      </g>
      <Span x1={arr1dX(l)} x2={arr1dX(r)} y={70} color={C.caramel} />
      <T x={300} y={130} s={13} f={C.crema} a="middle">
        subarray sum = {sum}
      </T>
      <T x={300} y={200} s={14} f={C.cherryText} a="middle" o={bestIn}>
        best found so far: 11
      </T>
      <T x={300} y={235} s={12} f={C.taupe} a="middle" o={bestIn}>
        every pair re-summed from zero to find it
      </T>
    </Svg>
  );
}

// 2 · PredictState. Index 4 marked; how much of the past does the decision there need?
export function PredictState({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  const markAt = 4;
  return (
    <Svg label="To decide the best subarray ending here, how much of the past do you need?" h={300}>
      <g opacity={l}>
        {ARR_1D.map((v, i) => (
          <Box key={i} x={arr1dX(i)} y={80} label={String(v)} s={14} stroke={i === markAt ? C.caramel : C.taupe} />
        ))}
      </g>
      <T x={arr1dX(markAt)} y={115} s={12} f={C.caramel} a="middle" o={l}>
        here
      </T>
      <T x={300} y={170} s={13} f={C.taupe} a="middle" o={l}>
        the best subarray ending exactly at this index
      </T>
      <T x={300} y={200} s={14} f={C.crema} a="middle" o={l}>
        how much of what came before does that decision need?
      </T>
    </Svg>
  );
}

// 3 · KadaneTrace. The running choice traced left to right: extend, or start fresh.
export function KadaneTrace({ t }: StepCtx) {
  const n = ARR_1D.length;
  const buildProgress = seg(t, 0.1, 3.0) * n;
  const idx = Math.max(0, Math.min(n - 1, Math.floor(buildProgress)));
  const resultIn = easeOut(seg(t, 3.2, 3.6));
  return (
    <Svg label="At each element, extend the running best or start fresh — whichever is larger" h={340}>
      <T x={300} y={30} s={13} f={C.taupe} a="middle">
        arr
      </T>
      {ARR_1D.map((v, i) => (
        <Box key={i} x={arr1dX(i)} y={50} label={String(v)} s={14} stroke={i === idx ? C.caramel : C.taupe} />
      ))}
      <T x={300} y={110} s={13} f={C.taupe} a="middle">
        running best ending here
      </T>
      {ARR_1D.map((_, i) => (
        <Box key={i} x={arr1dX(i)} y={135} label={i <= idx ? String(RUN_1D[i]) : '?'} s={14} stroke={i === idx ? C.caramel : C.taupe} o={i <= idx ? 1 : 0.4} />
      ))}
      <T x={300} y={185} s={13} f={C.taupe} a="middle">
        best overall so far
      </T>
      <T x={300} y={210} s={16} f={C.cherryText} a="middle">
        {BEST_1D[idx]}
      </T>
      <T x={300} y={260} s={13} f={C.crema} a="middle" o={resultIn}>
        final answer: 11, from the subarray 7, -1, 2, 3
      </T>
    </Svg>
  );
}

// 4 · RestartArgument. The one point where extending would have cost more than starting fresh.
export function RestartArgument({ t }: StepCtx) {
  const setupIn = easeOut(seg(t, 0.1, 0.6));
  const dropIn = easeOut(seg(t, 0.8, 1.4));
  const compareIn = easeOut(seg(t, 1.6, 2.2));
  const resultIn = easeOut(seg(t, 2.4, 2.8));
  return (
    <Svg label="A run that has gone net-negative can only drag down whatever follows it" h={320}>
      <g opacity={setupIn}>
        {ARR_1D.slice(0, 4).map((v, i) => (
          <Box key={i} x={arr1dX(i)} y={60} label={String(v)} s={14} stroke={i < 3 ? C.cinnamon : C.caramel} o={i < 3 ? 0.5 : 1} />
        ))}
      </g>
      <T x={arr1dX(1)} y={95} s={12} f={C.cinnamon} a="middle" o={dropIn}>
        2 + 3 - 8 = -3: this run is net-negative
      </T>
      <T x={300} y={150} s={13} f={C.crema} a="middle" o={compareIn}>
        extend it: -3 + 7 = 4
      </T>
      <T x={300} y={178} s={13} f={C.crema} a="middle" o={compareIn}>
        start fresh at 7: just 7
      </T>
      <T x={300} y={225} s={14} f={C.cherryText} a="middle" o={resultIn}>
        7 is larger — drop the negative run, start fresh
      </T>
    </Svg>
  );
}

// 5 · PredictCircular. The array wraps end to start; does the same running choice still work?
export function PredictCircular({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  const cx = 300;
  const cy = 110;
  const radius = 70;
  const n = ARR_1D.length;
  const angle = (i: number) => (i / n) * 2 * Math.PI - Math.PI / 2;
  return (
    <Svg label="The array wraps end to start. Does the same running choice still work?" h={300}>
      <g opacity={l}>
        <circle cx={cx} cy={cy} r={radius} fill="none" stroke={C.taupe} strokeWidth={1.2} strokeDasharray="4 4" />
        {ARR_1D.map((v, i) => {
          const a = angle(i);
          const x = cx + radius * Math.cos(a);
          const y = cy + radius * Math.sin(a);
          const wrapped = i >= 5 || i === 0;
          return <Box key={i} x={x} y={y} label={String(v)} s={13} stroke={wrapped ? C.caramel : C.taupe} />;
        })}
      </g>
      <T x={300} y={220} s={13} f={C.taupe} a="middle" o={l}>
        a subarray can now run off the end and continue from the start
      </T>
      <T x={300} y={250} s={14} f={C.crema} a="middle" o={l}>
        does extend-or-restart still find it?
      </T>
    </Svg>
  );
}

// --- Circular reduction: arr=[8,-8,9,-9,10,-11,12], verified in examples.py. ---
const ARR_C = [8, -8, 9, -9, 10, -11, 12];
const arrCX = (i: number) => 300 - ((ARR_C.length - 1) * 65) / 2 + i * 65;

// 6 · CircularReduction. Both a max-trace and a min-trace, combined into the circular answer.
export function CircularReduction({ t }: StepCtx) {
  const boxesIn = easeOut(seg(t, 0.05, 0.4));
  const totalIn = easeOut(seg(t, 0.6, 1.0));
  const maxIn = easeOut(seg(t, 1.2, 1.8));
  const minIn = easeOut(seg(t, 2.0, 2.6));
  const resultIn = easeOut(seg(t, 2.8, 3.3));
  return (
    <Svg label="Circular max = total sum minus the smallest ordinary subarray sum" h={340}>
      <g opacity={boxesIn}>
        {ARR_C.map((v, i) => (
          <Box key={i} x={arrCX(i)} y={60} label={String(v)} s={13} />
        ))}
      </g>
      <T x={300} y={105} s={13} f={C.crema} a="middle" o={totalIn}>
        total sum = 11
      </T>
      <T x={300} y={140} s={13} f={C.crema} a="middle" o={maxIn}>
        ordinary max subarray = 12
      </T>
      <T x={300} y={170} s={13} f={C.cinnamon} a="middle" o={minIn}>
        minimum subarray = -11
      </T>
      <T x={300} y={215} s={13} f={C.taupe} a="middle" o={resultIn}>
        circular max = total - minimum = 11 - (-11)
      </T>
      <T x={300} y={245} s={16} f={C.cherryText} a="middle" o={resultIn}>
        = 22
      </T>
    </Svg>
  );
}

// --- 2D reduction: GfG's own 4x5 instance, verified in examples.py. ---
const MAT_2D = [
  [1, 2, -1, -4, -20],
  [-8, -3, 4, 2, 1],
  [3, 8, 10, 1, 3],
  [-4, -1, 1, 7, -6],
];
const matX = (j: number) => 150 + j * 48;
const matY = (i: number) => 50 + i * 42;

// 7 · TwoDReduction. The best row range collapsed to column sums, then the 1D pass on that.
export function TwoDReduction({ t }: StepCtx) {
  const matIn = easeOut(seg(t, 0.05, 0.4));
  const rowsIn = easeOut(seg(t, 0.6, 1.0));
  const colSumIn = easeOut(seg(t, 1.2, 1.7));
  const resultIn = easeOut(seg(t, 1.9, 2.4));
  const inBestRows = (i: number) => i >= 1 && i <= 3;
  const inBestCols = (j: number) => j >= 1 && j <= 3;
  const colSums = [-9, 4, 15, 10, -2];
  return (
    <Svg label="Collapse a row range to column sums, then run the 1D pass on that" h={320}>
      <g opacity={matIn}>
        {MAT_2D.map((row, i) =>
          row.map((v, j) => (
            <Box
              key={`${i}-${j}`}
              x={matX(j)}
              y={matY(i)}
              label={String(v)}
              s={11}
              stroke={rowsIn > 0 && inBestRows(i) && inBestCols(j) ? C.cherryText : C.taupe}
              o={rowsIn > 0 && inBestRows(i) ? 1 : 0.5}
            />
          ))
        )}
      </g>
      <T x={150} y={230} s={12} f={C.taupe} a="middle" o={rowsIn}>
        rows 2-4 collapsed to column sums
      </T>
      <g opacity={colSumIn}>
        {colSums.map((v, j) => (
          <Box key={j} x={matX(j)} y={270} label={String(v)} s={12} stroke={inBestCols(j) ? C.caramel : C.taupe} />
        ))}
      </g>
      <T x={300} y={305} s={13} f={C.crema} a="middle" o={resultIn}>
        best run of that column-sum array
      </T>
      <T x={430} y={270} s={16} f={C.cherryText} a="middle" o={resultIn}>
        = 29
      </T>
    </Svg>
  );
}

// 8 · SegmentTreeDeclared. What a segment tree node would need to store for a changing array.
export function SegmentTreeDeclared({ t }: StepCtx) {
  const nodesIn = easeOut(seg(t, 0.1, 0.6));
  const mergeIn = easeOut(seg(t, 0.9, 1.5));
  const fields = ['total', 'best prefix', 'best suffix', 'best subarray'];
  return (
    <Svg label="A segment tree node for this query needs four stored values, not one" h={320}>
      <g opacity={nodesIn}>
        <rect x={90} y={50} width={160} height={110} rx={8} fill="none" stroke={C.taupe} strokeWidth={1.4} />
        <rect x={350} y={50} width={160} height={110} rx={8} fill="none" stroke={C.taupe} strokeWidth={1.4} />
        {fields.map((f, i) => (
          <T key={`l${i}`} x={170} y={75 + i * 24} s={12} f={C.crema} a="middle">
            {f}
          </T>
        ))}
        {fields.map((f, i) => (
          <T key={`r${i}`} x={430} y={75 + i * 24} s={12} f={C.crema} a="middle">
            {f}
          </T>
        ))}
      </g>
      <T x={170} y={180} s={11} f={C.taupe} a="middle" o={nodesIn}>
        left child
      </T>
      <T x={430} y={180} s={11} f={C.taupe} a="middle" o={nodesIn}>
        right child
      </T>
      <g opacity={mergeIn}>
        <path d="M 170 195 L 300 230 L 430 195" fill="none" stroke={C.caramel} strokeWidth={1.6} />
        <rect x={220} y={230} width={160} height={30} rx={6} fill={C.cocoa} stroke={C.caramel} strokeWidth={1.4} />
        <T x={300} y={250} s={12} f={C.crema} a="middle">
          parent: merges a suffix with a prefix
        </T>
      </g>
      <T x={300} y={295} s={12} f={C.taupe} a="middle" o={mergeIn}>
        updates land between queries; this answers the same question anyway
      </T>
    </Svg>
  );
}

// 9 · Recap. Four cards: the DP view, the circular reduction, the 2D reduction, the segment tree.
export function Recap({ t }: StepCtx) {
  const cards = [
    { label: 'DP: extend or restart', x: 150, y: 80 },
    { label: 'circular: total - minimum', x: 450, y: 80 },
    { label: '2D: collapse rows, run 1D', x: 150, y: 180 },
    { label: 'changing array: segment tree', x: 450, y: 180 },
  ];
  return (
    <Svg label="Four cards: the DP view, the circular reduction, the 2D reduction, the changing-array pointer" h={300}>
      {cards.map((c, i) => {
        const op = easeOut(seg(t, 0.2 + i * 0.5, 0.6 + i * 0.5));
        return (
          <g key={c.label} opacity={op}>
            <Box x={c.x} y={c.y} label={c.label} s={12} />
          </g>
        );
      })}
      <T x={300} y={250} s={13} f={C.crema} a="middle" o={easeOut(seg(t, 2.4, 2.8))}>
        one running choice, four jobs — next: a new assumption
      </T>
    </Svg>
  );
}
