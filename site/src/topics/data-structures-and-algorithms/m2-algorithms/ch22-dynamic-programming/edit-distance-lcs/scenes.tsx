import type { StepCtx } from '../../../../../reels/types';
import { easeOut, seg } from '../../../../../reels/anim';
import { C, Draw, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md visual idea): crema = settled/default label; latte = secondary
// label; caramel = the thing being highlighted right now (the transition being read, the traced
// path, the correct branch); cherry/cherryText = the wrong, already-seen answer being corrected
// (the position-by-position mismatch in step 1, the band's wrong answer in step 7).
//
// Every number drawn is this topic's own examples.py, independently verified against brute force:
// SATURDAY -> SUNDAY has edit distance three (delete A, delete T, substitute R for N), the same
// table Hirschberg's split reaches at row four / column two, and the same row Myers' bit-vector
// scan reproduces exactly. The longer pair (twenty-character strings differing by one deletion
// and one insertion) has distance two: a band of width two finds it in ninety-nine cells against
// the full table's four hundred forty-one; a band of width zero returns ten, a wrong answer.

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

const A = 'SATURDAY';
const B = 'SUNDAY';
// The full table (row i = A[0..i], col j = B[0..j]); verified against examples.py.
const TABLE = [
  [0, 1, 2, 3, 4, 5, 6],
  [1, 0, 1, 2, 3, 4, 5],
  [2, 1, 1, 2, 3, 3, 4],
  [3, 2, 2, 2, 3, 4, 4],
  [4, 3, 2, 3, 3, 4, 5],
  [5, 4, 3, 3, 4, 4, 5],
  [6, 5, 4, 4, 3, 4, 5],
  [7, 6, 5, 5, 4, 3, 4],
  [8, 7, 6, 6, 5, 4, 3],
];
const PATH: Pt[] = [[0, 0], [1, 1], [2, 1], [3, 1], [4, 2], [5, 3], [6, 4], [7, 5], [8, 6]];
const CELL_W = 34;
const CELL_H = 23;
const GRID_X0 = 190;
const GRID_Y0 = 50;
const cellCx = (j: number) => GRID_X0 + j * CELL_W + CELL_W / 2;
const cellCy = (i: number) => GRID_Y0 + i * CELL_H + CELL_H / 2;

// 1 · OpeningProblem. Position-by-position comparison mostly fails because the strings slip.
export function OpeningProblem({ t }: StepCtx) {
  const draw = easeOut(seg(t, 0.1, 0.9));
  const lines = easeOut(seg(t, 1.1, 2.3));
  const label = easeOut(seg(t, 2.5, 2.9));
  const topLetters = A.split('');
  const botLetters = B.split('');
  const colX = (i: number) => 90 + i * 55;
  return (
    <Svg label="SATURDAY and SUNDAY, lined up by position — most positions disagree, because the strings slip" h={260}>
      <g opacity={draw}>
        {topLetters.map((ch, i) => (
          <Box key={`a${i}`} x={colX(i)} y={60} label={ch} s={14} />
        ))}
        {botLetters.map((ch, i) => (
          <Box key={`b${i}`} x={colX(i)} y={150} label={ch} s={14} />
        ))}
      </g>
      {topLetters.map((ch, i) => {
        const match = i < botLetters.length && ch === botLetters[i];
        const op = easeOut(seg(t, 1.1 + i * 0.12, 1.3 + i * 0.12));
        return (
          <Draw
            key={`l${i}`}
            pts={boxEdge([colX(i), 60], [colX(i), 150], boxWidth(ch, 14), boxWidth(ch, 14))}
            t={t}
            from={1.1 + i * 0.12}
            to={1.3 + i * 0.12}
            stroke={match ? C.caramel : C.cherryText}
            w={1.6}
            opacity={lines ? undefined : op}
          />
        );
      })}
      <T x={300} y={218} s={14} f={C.crema} a="middle" o={label}>
        one match out of eight —
      </T>
      <T x={300} y={242} s={14} f={C.crema} a="middle" o={label}>
        what's the right way to compare sequences that slip?
      </T>
    </Svg>
  );
}

// 2 · PredictEditCount. The question frame.
export function PredictEditCount({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  return (
    <Svg label="How many single edits turn SATURDAY into SUNDAY?" h={240}>
      <g opacity={l}>
        <Box x={180} y={90} label="SATURDAY" s={14} />
        <Box x={420} y={90} label="SUNDAY" s={14} stroke={C.caramel} textColor={C.caramel} />
      </g>
      <T x={300} y={148} s={13} f={C.taupe} a="middle" o={l}>
        insert, delete, or substitute —
      </T>
      <T x={300} y={170} s={13} f={C.taupe} a="middle" o={l}>
        fewest edits to turn one into the other?
      </T>
    </Svg>
  );
}

// 3 · StateAndTable. State: a pair of indices. Transition: three options, take the minimum.
export function StateAndTable({ t }: StepCtx) {
  const state = easeOut(seg(t, 0.1, 0.6));
  const trans = easeOut(seg(t, 0.8, 1.6));
  return (
    <Svg label="State: a pair of indices into two strings. Transition: match, insert, or delete." h={280}>
      <T x={300} y={30} s={13} f={C.latte} a="middle" o={state}>
        state: how far through each string (i, j)
      </T>
      <g opacity={trans}>
        <Box x={450} y={110} label="d(i,j)" stroke={C.caramel} textColor={C.caramel} />
        <Box x={150} y={70} label="delete: d(i-1,j)+1" s={12} />
        <Box x={150} y={150} label="insert: d(i,j-1)+1" s={12} />
        <Box x={300} y={200} label="match/sub: d(i-1,j-1)+cost" s={12} />
        <Draw pts={boxEdge([450, 110], [150, 70], boxWidth('d(i,j)', 14), boxWidth('delete: d(i-1,j)+1', 12))} t={t} from={1.0} to={1.3} stroke={C.caramel} w={1.4} />
        <Draw pts={boxEdge([450, 110], [150, 150], boxWidth('d(i,j)', 14), boxWidth('insert: d(i,j-1)+1', 12))} t={t} from={1.0} to={1.3} stroke={C.caramel} w={1.4} />
        <Draw pts={boxEdge([450, 110], [300, 200], boxWidth('d(i,j)', 14), boxWidth('match/sub: d(i-1,j-1)+cost', 12))} t={t} from={1.0} to={1.3} stroke={C.caramel} w={1.4} />
      </g>
      <T x={300} y={250} s={13} f={C.taupe} a="middle" o={easeOut(seg(t, 1.8, 2.2))}>
        two indices, into two different strings
      </T>
    </Svg>
  );
}

// 4 · TableFilled. The full 9x7 table, filled; traceback path drawn through it.
export function TableFilled({ t }: StepCtx) {
  const headers = easeOut(seg(t, 0.05, 0.4));
  return (
    <Svg label="The full table, filled; the traceback path reaches the final cell, three" h={320}>
      <g opacity={headers}>
        <T x={GRID_X0 - 30} y={GRID_Y0 - 14} s={11} f={C.taupe} a="middle">
          ''
        </T>
        {B.split('').map((ch, j) => (
          <T key={`h${j}`} x={cellCx(j)} y={GRID_Y0 - 14} s={12} f={C.latte} a="middle">
            {ch}
          </T>
        ))}
        {('' + A).split('').map((ch, i) => (
          <T key={`r${i}`} x={GRID_X0 - 18} y={cellCy(i) + 4} s={12} f={C.latte} a="middle">
            {i === 0 ? '' : ch}
          </T>
        ))}
      </g>
      {TABLE.map((row, i) =>
        row.map((v, j) => {
          const idx = i * row.length + j;
          const op = easeOut(seg(t, 0.4 + idx * 0.02, 0.5 + idx * 0.02));
          const onPath = PATH.some(([pi, pj]) => pi === i && pj === j);
          const isFinal = i === TABLE.length - 1 && j === row.length - 1;
          return (
            <g key={`${i}-${j}`} opacity={op}>
              <rect x={GRID_X0 + j * CELL_W} y={GRID_Y0 + i * CELL_H} width={CELL_W - 2} height={CELL_H - 2} fill={onPath ? C.roast : C.cocoa} stroke={isFinal ? C.caramel : C.mocha} strokeWidth={isFinal ? 1.8 : 0.8} />
              <T x={cellCx(j)} y={cellCy(i) + 4} s={11} f={onPath ? C.caramel : C.crema} a="middle">
                {String(v)}
              </T>
            </g>
          );
        }),
      )}
      <T x={300} y={300} s={13} f={C.caramel} a="middle" o={easeOut(seg(t, 2.6, 3.0))}>
        three: delete A, delete T, substitute R for N
      </T>
    </Svg>
  );
}

// 5 · PredictHirschbergCost. A balance-scale motif: space drops, does time rise?
export function PredictHirschbergCost({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  return (
    <Svg label="Hirschberg's trick cuts the table's space to a sliver. What does that cost in time?" h={260}>
      <g opacity={l}>
        <T x={180} y={70} s={13} f={C.latte} a="middle">
          space
        </T>
        <rect x={110} y={85} width={140} height={60} fill="none" stroke={C.taupe} strokeWidth={1.2} />
        <rect x={110} y={85} width={140} height={60} fill={C.cocoa} />
        <rect x={170} y={85} width={14} height={60} fill={C.caramel} opacity={0.85} />
        <T x={420} y={70} s={13} f={C.latte} a="middle">
          time
        </T>
        <Box x={420} y={140} label="O(nm)?" stroke={C.caramel} textColor={C.caramel} />
      </g>
      <T x={300} y={210} s={14} f={C.crema} a="middle" o={l}>
        a free cut, or a trade?
      </T>
    </Svg>
  );
}

// 6 · Reconstruction. Forward and backward half-tables meet at the split column.
export function Reconstruction({ t }: StepCtx) {
  const fwd = easeOut(seg(t, 0.1, 1.0));
  const bwd = easeOut(seg(t, 1.1, 2.0));
  const meet = easeOut(seg(t, 2.2, 2.8));
  const FWD = [4, 3, 2, 3, 3, 4, 5];
  const BWD = [3, 2, 1, 1, 2, 3, 4];
  const colX = (j: number) => 110 + j * 58;
  return (
    <Svg label="A forward half-table and a backward half-table meet at column two" h={300}>
      <T x={300} y={25} s={12} f={C.taupe} a="middle">
        split row: SATU | RDAY
      </T>
      <g opacity={fwd}>
        <T x={60} y={75} s={12} f={C.latte}>
          fwd
        </T>
        {FWD.map((v, j) => (
          <Box key={`f${j}`} x={colX(j)} y={75} label={String(v)} s={12} stroke={j === 2 ? C.caramel : C.taupe} textColor={j === 2 ? C.caramel : C.crema} />
        ))}
      </g>
      <g opacity={bwd}>
        <T x={60} y={140} s={12} f={C.latte}>
          bwd
        </T>
        {BWD.map((v, j) => (
          <Box key={`b${j}`} x={colX(j)} y={140} label={String(v)} s={12} stroke={j === 2 ? C.caramel : C.taupe} textColor={j === 2 ? C.caramel : C.crema} />
        ))}
      </g>
      <g opacity={meet}>
        <Draw pts={[[colX(2), 90], [colX(2), 125]]} t={t} from={2.2} to={2.5} stroke={C.caramel} w={1.6} />
        <T x={colX(2)} y={190} s={13} f={C.caramel} a="middle">
          two plus one: three
        </T>
      </g>
      <T x={300} y={260} s={12} f={C.taupe} a="middle" o={meet}>
        split there; recurse on each quarter-size half
      </T>
    </Svg>
  );
}

// 7 · Banded. A stripe of width two finds the true distance; width zero is wrong.
export function Banded({ t }: StepCtx) {
  const full = easeOut(seg(t, 0.1, 0.6));
  const band = easeOut(seg(t, 0.8, 1.8));
  const bad = easeOut(seg(t, 2.0, 2.8));
  const N = 11;
  const cellS = 15;
  const gx = 160;
  const gy = 40;
  return (
    <Svg label="A band of width two reaches the true distance two; a band of width zero is wrong" h={300}>
      <T x={300} y={20} s={12} f={C.taupe} a="middle">
        two twenty-character strings, distance two
      </T>
      {Array.from({ length: N }).map((_, i) =>
        Array.from({ length: N }).map((_, j) => {
          const inBand = Math.abs(i - j) <= 2;
          return (
            <rect
              key={`${i}-${j}`}
              x={gx + j * cellS}
              y={gy + i * cellS}
              width={cellS - 1}
              height={cellS - 1}
              fill={inBand ? C.caramel : 'none'}
              fillOpacity={inBand ? 0.85 : 1}
              stroke={inBand ? C.ink : C.mocha}
              strokeWidth={inBand ? 1.2 : 0.6}
              opacity={inBand ? band : full}
            />
          );
        }),
      )}
      <T x={300} y={gy + N * cellS + 30} s={14} f={C.caramel} a="middle" o={band}>
        band of two: ninety-nine cells, still reaches two
      </T>
      <T x={300} y={gy + N * cellS + 55} s={14} f={C.cherryText} a="middle" o={bad}>
        band of zero: ten — wrong, and silent about it
      </T>
    </Svg>
  );
}

// 8 · BitParallel. Myers' bit-vector packing: one column's deltas as two bit patterns.
export function BitParallel({ t }: StepCtx) {
  const bits = easeOut(seg(t, 0.1, 1.0));
  const ops = easeOut(seg(t, 1.2, 2.0));
  const match = easeOut(seg(t, 2.2, 2.8));
  const PV = [1, 0, 1, 1, 0, 1, 1, 0];
  const MV = [0, 1, 0, 0, 1, 0, 0, 1];
  const bitX = (k: number) => 190 + k * 28;
  return (
    <Svg label="One column's deltas packed into two bit-vectors, updated by bitwise operations" h={280}>
      <g opacity={bits}>
        <T x={120} y={55} s={12} f={C.latte}>
          Pv
        </T>
        {PV.map((b, k) => (
          <rect key={`pv${k}`} x={bitX(k) - 11} y={40} width={22} height={22} fill={C.cocoa} stroke={C.taupe} strokeWidth={1} />
        ))}
        {PV.map((b, k) => (
          <T key={`pvt${k}`} x={bitX(k)} y={55} s={12} f={C.crema} a="middle">
            {String(b)}
          </T>
        ))}
        <T x={120} y={95} s={12} f={C.latte}>
          Mv
        </T>
        {MV.map((b, k) => (
          <rect key={`mv${k}`} x={bitX(k) - 11} y={80} width={22} height={22} fill={C.cocoa} stroke={C.taupe} strokeWidth={1} />
        ))}
        {MV.map((b, k) => (
          <T key={`mvt${k}`} x={bitX(k)} y={95} s={12} f={C.crema} a="middle">
            {String(b)}
          </T>
        ))}
      </g>
      <T x={300} y={140} s={12} f={C.taupe} a="middle" o={ops}>
        Ph = Mv or not (Xh or Pv); Mv = (Ph shift one) and Xv
      </T>
      <T x={300} y={165} s={12} f={C.taupe} a="middle" o={ops}>
        one word-wide step advances the whole column
      </T>
      <T x={300} y={220} s={14} f={C.caramel} a="middle" o={match}>
        the same row the full table computed — independent of k
      </T>
    </Svg>
  );
}

// 9 · Recap. Four techniques on one table; handoff to the diff-as-shortest-path topic.
export function Recap({ t }: StepCtx) {
  const l1 = easeOut(seg(t, 0.1, 0.5));
  const l2 = easeOut(seg(t, 0.6, 1.0));
  const l3 = easeOut(seg(t, 1.1, 1.5));
  const l4 = easeOut(seg(t, 1.6, 2.0));
  const preview = easeOut(seg(t, 2.2, 2.6));
  const rows: [string, string][] = [
    ['Wagner-Fischer', 'fill the whole table'],
    ['Hirschberg', 'never build it in full'],
    ['banded', 'fill a stripe, when sound'],
    ['Myers', 'pack a column into a word'],
  ];
  const opac = [l1, l2, l3, l4];
  return (
    <Svg label="Four techniques on one two-index table" h={320}>
      {rows.map(([k, v], i) => (
        <g key={k} opacity={opac[i]}>
          <T x={80} y={55 + i * 55} s={14} f={C.caramel} w={600}>
            {k}
          </T>
          <T x={80} y={77 + i * 55} s={13} f={C.latte} w={600}>
            {v}
          </T>
        </g>
      ))}
      <T x={300} y={300} s={12} f={C.taupe} a="middle" o={preview}>
        next: the same table, redrawn as a graph of moves
      </T>
    </Svg>
  );
}
