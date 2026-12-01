import type { StepCtx } from '../../../../../reels/types';
import { easeOut, seg } from '../../../../../reels/anim';
import { C, Draw, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md visual idea): crema = settled/default label; latte = secondary
// label; caramel = the transition being read right now (the one or two cells a cell's value is
// computed from, the traced path, the narrowed search window); cinnamon = the alternative split
// considered and rejected; cherry/cherryText = unused here (no "wrong, already-seen answer" to
// correct in this topic — step 1's two parenthesizations are both valid, just differently costly).
//
// Every number drawn is examples.py's own, independently verified against brute force: the
// 3-matrix Wikipedia instance ((AB)C = 4,500, A(BC) = 27,000); the chapter's 4-matrix DIMS
// instance (m[1][4] = 5,000, winning split s[1][4] = 2, between the 2nd and 3rd matrix); the
// optimal-BST FREQ instance (e[1][4] = 26, root[1][4] = 3, the 3rd key); and the Knuth-speedup
// split counts on a 60-element synthetic instance (naive 35,990 vs restricted 3,598).

type Pt = readonly [number, number];

const BOX_H = 26;
const CHAR_W = 0.62;

function boxWidth(label: string, s: number): number {
  return Math.max(30, label.length * s * CHAR_W + 14);
}

/** A rounded box node, centered at (x, y), sized to fit its own label. */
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

function boxEdge(p1: Pt, p2: Pt, w1: number, w2: number): [Pt, Pt] {
  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const exitDist = (w: number) => {
    const ex = Math.abs(ux) > 1e-6 ? w / 2 / Math.abs(ux) : Infinity;
    const ey = Math.abs(uy) > 1e-6 ? BOX_H / 2 / Math.abs(uy) : Infinity;
    return Math.min(ex, ey, len / 2);
  };
  const pull1 = exitDist(w1);
  const pull2 = exitDist(w2);
  return [
    [p1[0] + ux * pull1, p1[1] + uy * pull1],
    [p2[0] - ux * pull2, p2[1] - uy * pull2],
  ];
}

// --- Grid helpers for the interval table (shared by FillTheTable and OptimalBST) ---
const CELL_W = 66;
const CELL_H = 42;
const GRID_X0 = 135;
const GRID_Y0 = 55;
const cellCx = (col: number) => GRID_X0 + col * CELL_W + CELL_W / 2;
const cellCy = (row: number) => GRID_Y0 + row * CELL_H + CELL_H / 2;
// row index r = length-1 (0 for singletons, up to 3 for the full chain), col index c = i-1.

// 1 · OpeningProblem. Topic 73's own closing question, restated: the three Wikipedia matrices,
// two parenthesizations, wildly different costs, before any table appears.
export function OpeningProblem({ t }: StepCtx) {
  const draw = easeOut(seg(t, 0.1, 0.7));
  const ab = easeOut(seg(t, 0.9, 1.6));
  const abc = easeOut(seg(t, 1.7, 2.2));
  const abcTotal = easeOut(seg(t, 2.3, 2.6));
  const bc = easeOut(seg(t, 0.9, 1.6));
  const a_bc = easeOut(seg(t, 1.7, 2.2));
  const a_bcTotal = easeOut(seg(t, 2.3, 2.6));
  const caption = easeOut(seg(t, 2.8, 3.3));
  return (
    <Svg label="Three matrices, two parenthesizations: (AB)C costs 4,500, A(BC) costs 27,000" h={280}>
      <g opacity={draw}>
        <Box x={110} y={40} label="A: 10x30" s={13} />
        <Box x={260} y={40} label="B: 30x5" s={13} />
        <Box x={410} y={40} label="C: 5x60" s={13} />
      </g>
      <T x={110} y={90} s={13} f={C.latte} a="middle">
        (AB)C
      </T>
      <g opacity={ab}>
        <Box x={110} y={120} label="AB: 1,500" s={12} stroke={C.caramel} textColor={C.caramel} />
      </g>
      <g opacity={abc}>
        <Box x={110} y={160} label="(AB)C: +3,000" s={12} stroke={C.caramel} textColor={C.caramel} />
      </g>
      <T x={110} y={200} s={15} f={C.crema} a="middle" o={abcTotal}>
        total: 4,500
      </T>
      <T x={450} y={90} s={13} f={C.latte} a="middle">
        A(BC)
      </T>
      <g opacity={bc}>
        <Box x={450} y={120} label="BC: 9,000" s={12} stroke={C.cinnamon} textColor={C.cinnamon} />
      </g>
      <g opacity={a_bc}>
        <Box x={450} y={160} label="A(BC): +18,000" s={12} stroke={C.cinnamon} textColor={C.cinnamon} />
      </g>
      <T x={450} y={200} s={15} f={C.crema} a="middle" o={a_bcTotal}>
        total: 27,000
      </T>
      <T x={280} y={245} s={14} f={C.crema} a="middle" o={caption}>
        six times apart — which order, and how would you find it?
      </T>
    </Svg>
  );
}

// 2 · PredictOptimalSplit. The chapter's 4-matrix chain, three candidate splits marked.
export function PredictOptimalSplit({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  const names = ['A1', 'A2', 'A3', 'A4'];
  const colX = (i: number) => 110 + i * 130;
  return (
    <Svg label="Four matrices; where should the first split go to multiply them most cheaply?" h={240}>
      <g opacity={l}>
        {names.map((n, i) => (
          <Box key={n} x={colX(i)} y={90} label={n} s={14} />
        ))}
        {[0, 1, 2].map((i) => (
          <T key={i} x={(colX(i) + colX(i + 1)) / 2} y={60} s={16} f={C.taupe} a="middle">
            ?
          </T>
        ))}
      </g>
      <T x={300} y={160} s={13} f={C.taupe} a="middle" o={l}>
        split into two sub-chains, solve each, combine —
      </T>
      <T x={300} y={182} s={13} f={C.taupe} a="middle" o={l}>
        where's the cheapest place to cut?
      </T>
    </Svg>
  );
}

// --- The 4-matrix chain's full m[i,j] table (DIMS = 10, 30, 5, 60, 10), verified in examples.py.
// Keyed by [row=length-1][col=i-1]; only col <= 3-row is a real cell (upper-triangular, drawn as
// a staircase: row 0 is every length-1 interval, row 3 is the single length-4 interval).
const M_TABLE: { i: number; j: number; val: number; k: number }[] = [
  { i: 1, j: 1, val: 0, k: 0 },
  { i: 2, j: 2, val: 0, k: 0 },
  { i: 3, j: 3, val: 0, k: 0 },
  { i: 4, j: 4, val: 0, k: 0 },
  { i: 1, j: 2, val: 1500, k: 1 },
  { i: 2, j: 3, val: 9000, k: 2 },
  { i: 3, j: 4, val: 3000, k: 3 },
  { i: 1, j: 3, val: 4500, k: 2 },
  { i: 2, j: 4, val: 4500, k: 2 },
  { i: 1, j: 4, val: 5000, k: 2 },
];
const mRow = (i: number, j: number) => j - i; // 0..3
const mCol = (i: number) => i - 1; // 0..3

// 3 · FillTheTable. The m[i,j] table, filled shortest-interval first; the final cell's own split
// scan zoomed in, comparing k=1 (rejected), k=2 (winning), k=3 (rejected).
export function FillTheTable({ t }: StepCtx) {
  return (
    <Svg label="The table is indexed by interval, filled shortest-interval first" h={320}>
      <T x={300} y={25} s={12} f={C.taupe} a="middle">
        evaluation order: length 1, then 2, then 3, then 4
      </T>
      {M_TABLE.map(({ i, j, val, k }) => {
        const row = mRow(i, j);
        const col = mCol(i);
        const fillAt = 0.2 + row * 0.5;
        const filled = easeOut(seg(t, fillAt, fillAt + 0.3));
        const isFinal = i === 1 && j === 4;
        const zoom = easeOut(seg(t, 2.3, 2.7));
        return (
          <g key={`${i}-${j}`}>
            <rect
              x={cellCx(col) - CELL_W / 2 + 3}
              y={cellCy(row) - CELL_H / 2 + 3}
              width={CELL_W - 6}
              height={CELL_H - 6}
              rx={5}
              fill={C.cocoa}
              stroke={isFinal && zoom > 0.3 ? C.caramel : C.mocha}
              strokeWidth={isFinal && zoom > 0.3 ? 1.8 : 0.9}
              opacity={filled}
            />
            <T x={cellCx(col)} y={cellCy(row) - 7} s={12} f={C.taupe} a="middle" o={filled}>
              {i},{j}
            </T>
            <T x={cellCx(col)} y={cellCy(row) + 11} s={13} f={C.crema} a="middle" o={filled}>
              {val}
            </T>
            {row >= 1 &&
              (() => {
                const leftPt: Pt = [cellCx(mCol(i)), cellCy(k - i)];
                const rightPt: Pt = [cellCx(mCol(k + 1)), cellCy(j - (k + 1))];
                const show = isFinal ? zoom : filled;
                return (
                  <g opacity={show}>
                    <Draw pts={boxEdge([cellCx(col), cellCy(row)], leftPt, CELL_W - 10, CELL_W - 10)} t={t} from={fillAt} to={fillAt + 0.1} stroke={C.caramel} w={1.3} />
                    <Draw pts={boxEdge([cellCx(col), cellCy(row)], rightPt, CELL_W - 10, CELL_W - 10)} t={t} from={fillAt} to={fillAt + 0.1} stroke={C.caramel} w={1.3} />
                  </g>
                );
              })()}
          </g>
        );
      })}
      <g opacity={easeOut(seg(t, 2.3, 2.7))}>
        <T x={300} y={cellCy(3) + 42} s={12} f={C.cinnamon} a="middle">
          k=1: 7,500
        </T>
        <T x={300} y={cellCy(3) + 62} s={12} f={C.caramel} a="middle">
          k=2: 5,000 (winning)
        </T>
        <T x={300} y={cellCy(3) + 82} s={12} f={C.cinnamon} a="middle">
          k=3: 10,500
        </T>
      </g>
    </Svg>
  );
}

// 4 · Reconstruction. The recorded splits walked recursively into the actual parenthesization.
export function Reconstruction({ t }: StepCtx) {
  const top = easeOut(seg(t, 0.2, 0.8));
  const left = easeOut(seg(t, 1.0, 1.6));
  const right = easeOut(seg(t, 1.0, 1.6));
  const leftLeaf = easeOut(seg(t, 1.8, 2.3));
  const rightLeaf = easeOut(seg(t, 1.8, 2.3));
  return (
    <Svg label="The split at each cell, walked recursively, rebuilds the actual parenthesization" h={300}>
      <g opacity={top}>
        <Box x={300} y={50} label="A1..A4, split at k=2" s={13} stroke={C.caramel} textColor={C.caramel} />
      </g>
      <g opacity={left}>
        <Draw pts={boxEdge([300, 50], [170, 130], boxWidth('A1..A4, split at k=2', 13), boxWidth('A1 A2', 13))} t={t} from={1.0} to={1.3} stroke={C.caramel} w={1.4} />
        <Box x={170} y={130} label="A1 A2" s={13} />
      </g>
      <g opacity={right}>
        <Draw pts={boxEdge([300, 50], [430, 130], boxWidth('A1..A4, split at k=2', 13), boxWidth('A3 A4', 13))} t={t} from={1.0} to={1.3} stroke={C.caramel} w={1.4} />
        <Box x={430} y={130} label="A3 A4" s={13} />
      </g>
      <g opacity={leftLeaf}>
        <Box x={110} y={210} label="A1" s={13} />
        <Box x={230} y={210} label="A2" s={13} />
      </g>
      <g opacity={rightLeaf}>
        <Box x={370} y={210} label="A3" s={13} />
        <Box x={490} y={210} label="A4" s={13} />
      </g>
      <T x={300} y={260} s={14} f={C.crema} a="middle" o={easeOut(seg(t, 2.5, 2.9))}>
        ((A1 A2)(A3 A4)) — cost 5,000
      </T>
    </Svg>
  );
}

// --- The optimal-BST table on FREQ = 4, 2, 6, 3, verified in examples.py: e[1][4] = 26, root = 3.
const E_TABLE: { i: number; j: number; val: number; r: number }[] = [
  { i: 1, j: 1, val: 4, r: 1 },
  { i: 2, j: 2, val: 2, r: 2 },
  { i: 3, j: 3, val: 6, r: 3 },
  { i: 4, j: 4, val: 3, r: 4 },
  { i: 1, j: 2, val: 8, r: 1 },
  { i: 2, j: 3, val: 10, r: 3 },
  { i: 3, j: 4, val: 12, r: 3 },
  { i: 1, j: 3, val: 20, r: 3 },
  { i: 2, j: 4, val: 16, r: 3 },
  { i: 1, j: 4, val: 26, r: 3 },
];

// 5 · OptimalBST. The same staircase fill, reused beat for beat, but a root choice instead of a
// split point, and an access weight instead of a multiplication count.
export function OptimalBST({ t }: StepCtx) {
  const keys = easeOut(seg(t, 0.05, 0.4));
  return (
    <Svg label="The same interval table, now choosing a root instead of a split point" h={320}>
      <g opacity={keys}>
        {[4, 2, 6, 3].map((f, idx) => (
          <T key={idx} x={cellCx(idx)} y={25} s={11} f={C.latte} a="middle">
            k{idx + 1}
          </T>
        ))}
      </g>
      <T x={300} y={42} s={11} f={C.taupe} a="middle" o={keys}>
        frequencies: 4, 2, 6, 3
      </T>
      {E_TABLE.map(({ i, j, val }) => {
        const row = mRow(i, j);
        const col = mCol(i);
        const fillAt = 0.3 + row * 0.5;
        const filled = easeOut(seg(t, fillAt, fillAt + 0.3));
        const isFinal = i === 1 && j === 4;
        const zoom = easeOut(seg(t, 2.3, 2.7));
        return (
          <g key={`${i}-${j}`}>
            <rect
              x={cellCx(col) - CELL_W / 2 + 3}
              y={cellCy(row) - CELL_H / 2 + 3}
              width={CELL_W - 6}
              height={CELL_H - 6}
              rx={5}
              fill={C.cocoa}
              stroke={isFinal && zoom > 0.3 ? C.caramel : C.mocha}
              strokeWidth={isFinal && zoom > 0.3 ? 1.8 : 0.9}
              opacity={filled}
            />
            <T x={cellCx(col)} y={cellCy(row) - 7} s={12} f={C.taupe} a="middle" o={filled}>
              {i},{j}
            </T>
            <T x={cellCx(col)} y={cellCy(row) + 11} s={13} f={C.crema} a="middle" o={filled}>
              {val}
            </T>
          </g>
        );
      })}
      <T x={300} y={cellCy(3) + 42} s={13} f={C.caramel} a="middle" o={easeOut(seg(t, 2.3, 2.7))}>
        root of the whole tree: key 3
      </T>
    </Svg>
  );
}

// 6 · PredictBSTRoot. The four keys and their frequencies, plain.
export function PredictBSTRoot({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  const freqs = [4, 2, 6, 3];
  const colX = (i: number) => 110 + i * 130;
  return (
    <Svg label="Four keys, their access frequencies — which one should be the whole tree's root?" h={240}>
      <g opacity={l}>
        {freqs.map((f, i) => (
          <Box key={i} x={colX(i)} y={90} label={`key ${i + 1}: ${f}`} s={13} />
        ))}
      </g>
      <T x={300} y={160} s={13} f={C.taupe} a="middle" o={l}>
        to minimize expected search cost,
      </T>
      <T x={300} y={182} s={13} f={C.taupe} a="middle" o={l}>
        which key is the best root?
      </T>
    </Svg>
  );
}

// 7 · NaiveCost. The O(n^2)-cell grid, each cell doing an O(n) sweep: O(n^3) total.
export function NaiveCost({ t }: StepCtx) {
  const grid = easeOut(seg(t, 0.1, 0.9));
  return (
    <Svg label="Every interval scans every split point: intervals squared, times a linear scan" h={320}>
      <g opacity={grid}>
        {M_TABLE.map(({ i, j }) => {
          const row = mRow(i, j);
          const col = mCol(i);
          const sweepAt = 1.0 + (row * 4 + col) * 0.12;
          const sweep = easeOut(seg(t, sweepAt, sweepAt + 0.3));
          return (
            <g key={`${i}-${j}`}>
              <rect x={cellCx(col) - CELL_W / 2 + 3} y={cellCy(row) - CELL_H / 2 + 3} width={CELL_W - 6} height={CELL_H - 6} rx={5} fill={C.cocoa} stroke={C.mocha} strokeWidth={0.9} />
              <rect x={cellCx(col) - CELL_W / 2 + 5} y={cellCy(row) - 4} width={(CELL_W - 10) * sweep} height={8} fill={C.caramel} opacity={0.6} />
            </g>
          );
        })}
      </g>
      <T x={300} y={cellCy(3) + 42} s={14} f={C.crema} a="middle" o={easeOut(seg(t, 2.6, 3.0))}>
        n^2 intervals x O(n) each = O(n^3) total
      </T>
    </Svg>
  );
}

// 8 · KnuthSpeedup. The same grid, each cell's scan narrowed to the window bounded by its two
// already-filled neighbors; a split-check counter races the naive sweep against the restricted
// one on a 60-element synthetic instance.
export function KnuthSpeedup({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  const race = easeOut(seg(t, 1.0, 3.2));
  const naiveCount = Math.round(35990 * race);
  const knuthCount = Math.round(3598 * Math.min(1, race * 10));
  return (
    <Svg label="opt(i,j-1) <= opt(i,j) <= opt(i+1,j): the window narrows, far fewer checks" h={300}>
      <g opacity={l}>
        <Box x={150} y={50} label="opt(i,j-1)" s={12} stroke={C.caramel} textColor={C.caramel} />
        <Box x={450} y={50} label="opt(i+1,j)" s={12} stroke={C.caramel} textColor={C.caramel} />
        <T x={300} y={50} s={13} f={C.crema} a="middle">
          window for opt(i,j)
        </T>
        <Draw pts={boxEdge([150, 50], [300, 50], boxWidth('opt(i,j-1)', 12), 0)} t={t} from={0.1} to={0.4} stroke={C.caramel} w={1.4} />
        <Draw pts={boxEdge([450, 50], [300, 50], boxWidth('opt(i+1,j)', 12), 0)} t={t} from={0.1} to={0.4} stroke={C.caramel} w={1.4} />
      </g>
      <T x={150} y={150} s={13} f={C.latte} a="middle">
        naive sweep (60 elements)
      </T>
      <rect x={60} y={165} width={180} height={16} fill={C.cocoa} stroke={C.mocha} />
      <rect x={60} y={165} width={180 * race} height={16} fill={C.cinnamon} opacity={0.7} />
      <T x={150} y={198} s={13} f={C.crema} a="middle">
        {naiveCount.toLocaleString()} split checks
      </T>
      <T x={450} y={150} s={13} f={C.latte} a="middle">
        restricted sweep
      </T>
      <rect x={360} y={165} width={180} height={16} fill={C.cocoa} stroke={C.mocha} />
      <rect x={360} y={165} width={180 * Math.min(1, race * 10)} height={16} fill={C.caramel} opacity={0.85} />
      <T x={450} y={198} s={13} f={C.crema} a="middle">
        {knuthCount.toLocaleString()} split checks
      </T>
      <T x={300} y={240} s={14} f={C.crema} a="middle" o={easeOut(seg(t, 3.0, 3.4))}>
        same answer, a tenth of the work
      </T>
    </Svg>
  );
}

// 9 · Recap. Four-card strip: interval DP's shape, matrix chain, optimal BST, Knuth's speedup.
export function Recap({ t }: StepCtx) {
  const cards = [
    { label: 'interval DP: shortest first', x: 170, y: 70 },
    { label: 'matrix chain: split point', x: 430, y: 70 },
    { label: 'optimal BST: root choice', x: 170, y: 150 },
    { label: "Knuth's speedup: n^3 to n^2", x: 430, y: 150 },
  ];
  return (
    <Svg label="Four cards: interval DP's shape, matrix chain, optimal BST, Knuth's speedup" h={260}>
      {cards.map((c, i) => {
        const op = easeOut(seg(t, 0.2 + i * 0.5, 0.6 + i * 0.5));
        return (
          <g key={c.label} opacity={op}>
            <Box x={c.x} y={c.y} label={c.label} s={12} />
          </g>
        );
      })}
      <T x={300} y={220} s={13} f={C.crema} a="middle" o={easeOut(seg(t, 2.4, 2.8))}>
        one table shape, two problems — next: backtracking
      </T>
    </Svg>
  );
}
