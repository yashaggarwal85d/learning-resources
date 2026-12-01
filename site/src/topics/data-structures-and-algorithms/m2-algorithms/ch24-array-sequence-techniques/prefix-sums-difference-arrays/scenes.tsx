import type { StepCtx } from '../../../../../reels/types';
import { easeOut, seg } from '../../../../../reels/anim';
import { C, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md visual idea): crema/latte = default array/matrix cells; caramel =
// the value being highlighted or the running total; cinnamon = a second distinct role (the hash
// map / the helper difference array); cherry (rare) = the final answer once revealed.
//
// Every number drawn is examples.py's own, independently verified by direct execution: the 1D
// prefix sum on ARR=[4,2,1,-1,3] (PRE=[4,6,7,6,9], query[1,3]=2); the 2D prefix sum on the GfG
// 4x4 instance (full table verified, submatrix query (1,1)-(2,2)=34, correcting a broken worked
// line in the source itself); prefix XOR on arr=[1,2,1,2,5] (prefixXor=[1,3,2,0,5], range XOR
// query[1,3]=1); subarray-sum-equals-k on arr=[10,2,-2,-20,10], k=-10 (count=3); the 1D difference
// array on arr=[1,2,3,4,5] with ops=[(1,3,10),(2,4,-5)] (final=[1,12,8,9,0]); the 2D difference
// array on a 3x3 zero matrix with one rectangle update v=1 over (0,0)-(1,1) (final has a 2x2 block
// of 1s in the top-left corner).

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

/** A translucent rounded rect behind a span of cells, marking a query or update range. */
function Span({ x1, x2, y, color = C.caramel, o = 1 }: { x1: number; x2: number; y: number; color?: string; o?: number }) {
  return <rect x={x1 - 22} y={y - 20} width={x2 - x1 + 44} height={40} rx={8} fill="none" stroke={color} strokeWidth={2} opacity={o} />;
}

// --- 1D prefix sum: ARR=[4,2,1,-1,3], verified in examples.py. ---
const ARR_1D = [4, 2, 1, -1, 3];
const arr1dX = (i: number) => 300 - ((ARR_1D.length - 1) * 70) / 2 + i * 70;

// 1 · OpeningProblem. Several range-sum queries, each re-summed from scratch.
export function OpeningProblem({ t }: StepCtx) {
  const boxesIn = easeOut(seg(t, 0.1, 0.6));
  const q1 = easeOut(seg(t, 0.8, 1.4));
  const q2 = easeOut(seg(t, 1.8, 2.4));
  const costIn = easeOut(seg(t, 2.6, 3.2));
  return (
    <Svg label="Range-sum queries answered by re-summing the same array from scratch" h={320}>
      <g opacity={boxesIn}>
        {ARR_1D.map((v, i) => (
          <Box key={i} x={arr1dX(i)} y={90} label={String(v)} s={14} />
        ))}
      </g>
      <Span x1={arr1dX(0)} x2={arr1dX(2)} y={90} color={C.caramel} o={q1 > 0 && q1 < 1 ? q1 : q1 >= 1 && q2 === 0 ? 1 : 0} />
      <Span x1={arr1dX(1)} x2={arr1dX(4)} y={90} color={C.cinnamon} o={q2 > 0 && q2 < 1 ? q2 : q2 >= 1 ? 1 : 0} />
      <T x={300} y={150} s={13} f={C.crema} a="middle" o={q1}>
        query [0,2]: add 4+2+1 again -&gt; 7
      </T>
      <T x={300} y={178} s={13} f={C.crema} a="middle" o={q2}>
        query [1,4]: add 2+1-1+3 again -&gt; 5
      </T>
      <T x={300} y={225} s={13} f={C.taupe} a="middle" o={costIn}>
        every query re-adds its own elements from zero
      </T>
    </Svg>
  );
}

// 2 · PredictQuerySpeed. A prefix array already built, asking how fast a query is now.
export function PredictQuerySpeed({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  const PRE = [4, 6, 7, 6, 9];
  return (
    <Svg label="A running total array is already built. How fast can a range query answer now?" h={300}>
      <g opacity={l}>
        {PRE.map((v, i) => (
          <Box key={i} x={arr1dX(i)} y={90} label={String(v)} s={14} stroke={C.caramel} />
        ))}
      </g>
      <T x={300} y={150} s={13} f={C.taupe} a="middle" o={l}>
        PRE[i] = running total up to index i
      </T>
      <T x={300} y={185} s={14} f={C.crema} a="middle" o={l}>
        how fast can each query answer now?
      </T>
    </Svg>
  );
}

// 3 · PrefixSum1D. Building PRE left to right, then answering a query by subtraction.
export function PrefixSum1D({ t }: StepCtx) {
  const n = ARR_1D.length;
  const buildProgress = seg(t, 0.1, 2.2) * n;
  const buildIdx = Math.max(0, Math.min(n - 1, Math.floor(buildProgress)));
  const PRE = [4, 6, 7, 6, 9];
  const queryIn = easeOut(seg(t, 2.4, 2.8));
  const resultIn = easeOut(seg(t, 3.0, 3.4));
  return (
    <Svg label="PRE[i] = PRE[i-1] + ARR[i]: each range sum becomes one subtraction" h={340}>
      <T x={300} y={30} s={13} f={C.taupe} a="middle">
        ARR
      </T>
      {ARR_1D.map((v, i) => (
        <Box key={i} x={arr1dX(i)} y={50} label={String(v)} s={14} />
      ))}
      <T x={300} y={110} s={13} f={C.taupe} a="middle">
        PRE
      </T>
      {ARR_1D.map((_, i) => (
        <Box key={i} x={arr1dX(i)} y={130} label={i <= buildIdx ? String(PRE[i]) : '?'} s={14} stroke={i === buildIdx ? C.caramel : C.taupe} o={i <= buildIdx ? 1 : 0.4} />
      ))}
      <Span x1={arr1dX(1)} x2={arr1dX(3)} y={130} color={C.cinnamon} o={queryIn} />
      <T x={300} y={200} s={13} f={C.crema} a="middle" o={queryIn}>
        query [1,3]: PRE[3] - PRE[0] = 6 - 4
      </T>
      <T x={300} y={230} s={14} f={C.cherryText} a="middle" o={resultIn}>
        = 2
      </T>
    </Svg>
  );
}

// --- 2D prefix sum: GfG's own 4x4 instance, verified in examples.py. ---
const MAT_2D = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
  [13, 14, 15, 16],
];
const PRE_2D = [
  [1, 3, 6, 10],
  [6, 14, 24, 36],
  [15, 33, 54, 78],
  [28, 60, 96, 136],
];
const matX = (j: number) => 90 + j * 50;
const preX = (j: number) => 350 + j * 50;
const cellY = (i: number) => 60 + i * 44;

// 4 · PrefixSum2D. The matrix building its prefix-sum table, then a submatrix query.
export function PrefixSum2D({ t }: StepCtx) {
  const matIn = easeOut(seg(t, 0.05, 0.5));
  const n = 4;
  const total = n * n;
  const buildProgress = seg(t, 0.7, 2.6) * total;
  const builtCount = Math.max(0, Math.min(total, Math.floor(buildProgress)));
  const queryIn = easeOut(seg(t, 2.8, 3.3));
  const resultIn = easeOut(seg(t, 3.5, 3.9));
  return (
    <Svg label="prefix[i][j] = arr[i][j] + top + left - top-left: any rectangle's sum in O(1)" h={360}>
      <g opacity={matIn}>
        {MAT_2D.map((row, i) =>
          row.map((v, j) => <Box key={`${i}-${j}`} x={matX(j)} y={cellY(i)} label={String(v)} s={12} />)
        )}
      </g>
      {PRE_2D.map((row, i) =>
        row.map((v, j) => {
          const idx = i * n + j;
          const built = idx < builtCount;
          const inQuery = i >= 1 && i <= 2 && j >= 1 && j <= 2;
          return (
            <Box
              key={`p${i}-${j}`}
              x={preX(j)}
              y={cellY(i)}
              label={built ? String(v) : '?'}
              s={12}
              o={built ? 1 : 0.3}
              stroke={queryIn > 0 && inQuery ? C.cherryText : idx === builtCount ? C.caramel : C.taupe}
            />
          );
        })
      )}
      <T x={165} y={260} s={12} f={C.taupe} a="middle">
        matrix
      </T>
      <T x={425} y={260} s={12} f={C.taupe} a="middle">
        prefix sums
      </T>
      <T x={300} y={300} s={13} f={C.crema} a="middle" o={queryIn}>
        rows[1,2] x cols[1,2]: 54 - 6 - 15 + 1
      </T>
      <T x={300} y={330} s={14} f={C.cherryText} a="middle" o={resultIn}>
        = 34
      </T>
    </Svg>
  );
}

// 5 · PredictXor. Asking whether the same trick carries over to an operation with no subtraction.
export function PredictXor({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  return (
    <Svg label="XOR has no subtraction. Does the same precompute-and-cancel trick still work?" h={300}>
      <g opacity={l}>
        <Box x={300} y={90} label="PRE[R] - PRE[L-1]" s={14} stroke={C.caramel} />
      </g>
      <T x={300} y={150} s={13} f={C.taupe} a="middle" o={l}>
        subtraction undoes addition
      </T>
      <T x={300} y={185} s={14} f={C.crema} a="middle" o={l}>
        is there a version of this for XOR?
      </T>
    </Svg>
  );
}

// --- Prefix XOR: arr=[1,2,1,2,5], verified in examples.py. ---
const ARR_XOR = [1, 2, 1, 2, 5];
const arrXorX = (i: number) => 300 - ((ARR_XOR.length - 1) * 70) / 2 + i * 70;

// 6 · PrefixXor. Building prefixXor left to right, then a range XOR query.
export function PrefixXor({ t }: StepCtx) {
  const n = ARR_XOR.length;
  const buildProgress = seg(t, 0.1, 2.2) * n;
  const buildIdx = Math.max(0, Math.min(n - 1, Math.floor(buildProgress)));
  const PX = [1, 3, 2, 0, 5];
  const queryIn = easeOut(seg(t, 2.4, 2.8));
  const resultIn = easeOut(seg(t, 3.0, 3.4));
  return (
    <Svg label="prefixXor[i] = prefixXor[i-1] XOR arr[i]: the identical construction, a XOR a = 0" h={340}>
      <T x={300} y={30} s={13} f={C.taupe} a="middle">
        arr
      </T>
      {ARR_XOR.map((v, i) => (
        <Box key={i} x={arrXorX(i)} y={50} label={String(v)} s={14} />
      ))}
      <T x={300} y={110} s={13} f={C.taupe} a="middle">
        prefixXor
      </T>
      {ARR_XOR.map((_, i) => (
        <Box key={i} x={arrXorX(i)} y={130} label={i <= buildIdx ? String(PX[i]) : '?'} s={14} stroke={i === buildIdx ? C.caramel : C.taupe} o={i <= buildIdx ? 1 : 0.4} />
      ))}
      <Span x1={arrXorX(1)} x2={arrXorX(3)} y={130} color={C.cinnamon} o={queryIn} />
      <T x={300} y={200} s={13} f={C.crema} a="middle" o={queryIn}>
        query [1,3]: Xor[3] XOR Xor[0] = 0 XOR 3
      </T>
      <T x={300} y={230} s={14} f={C.cherryText} a="middle" o={resultIn}>
        = 1
      </T>
    </Svg>
  );
}

// --- Subarray sum equals k: arr=[10,2,-2,-20,10], k=-10, verified in examples.py. ---
const ARR_K = [10, 2, -2, -20, 10];
const arrKX = (i: number) => 300 - ((ARR_K.length - 1) * 70) / 2 + i * 70;
const K_TRACE: { cur: number; found: number; map: string }[] = [
  { cur: 10, found: 0, map: '{0:1, 10:1}' },
  { cur: 12, found: 0, map: '{0:1, 10:1, 12:1}' },
  { cur: 10, found: 0, map: '{0:1, 10:2, 12:1}' },
  { cur: -10, found: 1, map: '{0:1, 10:2, 12:1, -10:1}' },
  { cur: 0, found: 3, map: '{0:2, 10:2, 12:1, -10:1}' },
];

// 7 · SubarraySumK. The running sum traced index by index with a hash map of frequencies.
export function SubarraySumK({ t }: StepCtx) {
  const boxesIn = easeOut(seg(t, 0.05, 0.4));
  const n = K_TRACE.length;
  const progress = seg(t, 0.6, 3.6) * n;
  const idx = Math.max(0, Math.min(n - 1, Math.floor(progress)));
  const cur = K_TRACE[idx];
  const takeaway = easeOut(seg(t, 3.8, 4.2));
  return (
    <Svg label="A hash map of prefix-sum frequencies counts subarrays summing to k, even with negatives" h={340}>
      <g opacity={boxesIn}>
        {ARR_K.map((v, i) => (
          <Box key={i} x={arrKX(i)} y={90} label={String(v)} s={13} stroke={i === idx ? C.caramel : C.taupe} />
        ))}
      </g>
      <T x={300} y={150} s={13} f={C.crema} a="middle">
        k = -10, running sum = {cur.cur}
      </T>
      <T x={300} y={180} s={12} f={C.taupe} a="middle">
        map: {cur.map}
      </T>
      <T x={300} y={215} s={14} f={C.cherryText} a="middle">
        subarrays found so far: {cur.found}
      </T>
      <T x={300} y={255} s={13} f={C.taupe} a="middle" o={takeaway}>
        a sliding window needs a monotonic sum — negatives take that away
      </T>
    </Svg>
  );
}

// --- 1D difference array: arr=[1,2,3,4,5], ops=[(1,3,10),(2,4,-5)], verified in examples.py. ---
const ARR_D = [1, 2, 3, 4, 5];
const arrDX = (i: number) => 300 - ((ARR_D.length - 1) * 70) / 2 + i * 70;
const FINAL_D = [1, 12, 8, 9, 0];

// 8 · DifferenceArray1D. Two range updates marked on a helper array, then resolved by one pass.
export function DifferenceArray1D({ t }: StepCtx) {
  const boxesIn = easeOut(seg(t, 0.05, 0.4));
  const op1 = easeOut(seg(t, 0.6, 1.2));
  const op2 = easeOut(seg(t, 1.4, 2.0));
  const resolve = easeOut(seg(t, 2.2, 3.2));
  const takeaway = easeOut(seg(t, 3.4, 3.8));
  return (
    <Svg label="Mark where a range update starts and stops; one prefix-sum pass resolves all of them" h={340}>
      <g opacity={boxesIn}>
        {ARR_D.map((v, i) => (
          <Box key={i} x={arrDX(i)} y={60} label={String(v)} s={14} />
        ))}
      </g>
      <T x={300} y={100} s={12} f={C.taupe} a="middle" o={op1}>
        add 10 to [1,3]: mark +10 at index 1, -10 at index 4
      </T>
      <T x={300} y={125} s={12} f={C.taupe} a="middle" o={op2}>
        add -5 to [2,4]: mark -5 at index 2, +5 at index 5 (off the end)
      </T>
      {ARR_D.map((_, i) => (
        <Box key={i} x={arrDX(i)} y={200} label={resolve > 0 ? String(FINAL_D[i]) : '?'} s={14} stroke={resolve > 0 ? C.cherryText : C.taupe} o={resolve > 0 ? resolve : 0.4} />
      ))}
      <T x={300} y={240} s={13} f={C.crema} a="middle" o={resolve}>
        final array: [1, 12, 8, 9, 0]
      </T>
      <T x={300} y={275} s={13} f={C.taupe} a="middle" o={takeaway}>
        each update costs O(1); the batch resolves in one O(n) pass
      </T>
    </Svg>
  );
}

// --- 2D difference array: one rectangle update on a 3x3 grid, verified in examples.py. ---
const GRID_SIZE = 3;
const gridX = (j: number) => 300 - (GRID_SIZE * 50) / 2 + j * 50 + 25;
const gridY = (i: number) => 90 + i * 50;
const FINAL_2D = [
  [1, 1, 0],
  [1, 1, 0],
  [0, 0, 0],
];

// 9 · DifferenceArray2D. A rectangle update applied as four corner marks, resolved by one pass.
export function DifferenceArray2D({ t }: StepCtx) {
  const gridIn = easeOut(seg(t, 0.05, 0.4));
  const marksIn = easeOut(seg(t, 0.6, 1.4));
  const resolve = easeOut(seg(t, 1.6, 2.8));
  return (
    <Svg label="The same four corners, one dimension up: a rectangle update in O(1)" h={320}>
      <g opacity={gridIn * (1 - resolve)}>
        {Array.from({ length: GRID_SIZE }).map((_, i) =>
          Array.from({ length: GRID_SIZE }).map((_, j) => <Box key={`${i}-${j}`} x={gridX(j)} y={gridY(i)} label="0" s={13} />)
        )}
      </g>
      <g opacity={marksIn}>
        <T x={gridX(0)} y={gridY(0) - 28} s={13} f={C.caramel} a="middle">
          +1
        </T>
        <T x={gridX(2)} y={gridY(0) - 28} s={13} f={C.cinnamon} a="middle">
          -1
        </T>
        <T x={gridX(0)} y={gridY(2) + 38} s={13} f={C.cinnamon} a="middle">
          -1
        </T>
        <T x={gridX(2)} y={gridY(2) + 38} s={13} f={C.caramel} a="middle">
          +1
        </T>
      </g>
      {resolve > 0 && (
        <g opacity={resolve}>
          {FINAL_2D.map((row, i) =>
            row.map((v, j) => <Box key={`r${i}-${j}`} x={gridX(j)} y={gridY(i)} label={String(v)} s={13} stroke={v === 1 ? C.cherryText : C.taupe} fill={v === 1 ? C.panel : C.cocoa} />)
          )}
        </g>
      )}
      <T x={300} y={275} s={13} f={C.crema} a="middle" o={resolve}>
        rectangle (0,0)-(1,1) now holds +1, everywhere else untouched
      </T>
    </Svg>
  );
}

// 10 · Recap. Four-card strip: the chapter's four payoffs of the running-total idea.
export function Recap({ t }: StepCtx) {
  const cards = [
    { label: 'prefix sum: range sum', x: 150, y: 80 },
    { label: 'prefix XOR: range XOR', x: 450, y: 80 },
    { label: 'hash map: count subarrays', x: 150, y: 180 },
    { label: 'difference array: batch updates', x: 450, y: 180 },
  ];
  return (
    <Svg label="Four cards: prefix sum, prefix XOR, subarray-sum-k, difference array" h={300}>
      {cards.map((c, i) => {
        const op = easeOut(seg(t, 0.2 + i * 0.5, 0.6 + i * 0.5));
        return (
          <g key={c.label} opacity={op}>
            <Box x={c.x} y={c.y} label={c.label} s={12} />
          </g>
        );
      })}
      <T x={300} y={250} s={13} f={C.crema} a="middle" o={easeOut(seg(t, 2.4, 2.8))}>
        one running total, four jobs — next: the best subarray
      </T>
    </Svg>
  );
}
