import type { StepCtx } from '../../../../../reels/types';
import { easeOut, seg } from '../../../../../reels/anim';
import { C, Draw, Reticle, Svg, T } from '../../../../../reels/kit';

// Colour grammar (DESIGN.md): crema = settled/default label; latte = secondary label; caramel =
// the thing being highlighted right now (the pile that just changed, the traced backward-walk
// path, the chosen anchor chain); cherryText = the wrong answer being corrected (the pile-tops
// misconception).
//
// Every number drawn is this topic's own examples.py, independently cross-checked against
// cp-algorithms.com's own worked trace for a = 8,3,4,6,5,2,0,7,9,1: final tails[] = [0,1,5,7,9],
// per-card pile positions p = [0,0,1,2,2,0,0,3,4,1], and the reconstructed LIS = [3,4,5,7,9].

type Pt = readonly [number, number];

const BOX_H = 26;
const CHAR_W = 0.62;

function boxWidth(label: string, s: number): number {
  return Math.max(30, label.length * s * CHAR_W + 14);
}

/** A rounded box node, centered at (x, y), sized to fit its own label. */
function Box({ x, y, label, stroke = C.taupe, fill = C.cocoa, textColor = C.crema, s = 14, o = 1, dashed = false }: { x: number; y: number; label: string; stroke?: string; fill?: string; textColor?: string; s?: number; o?: number; dashed?: boolean }) {
  const w = boxWidth(label, s);
  return (
    <g opacity={o}>
      <rect x={x - w / 2} y={y - BOX_H / 2} width={w} height={BOX_H} rx={5} fill={fill} stroke={stroke} strokeWidth={1.4} strokeDasharray={dashed ? '3 3' : undefined} />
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

// a = 8,3,4,6,5,2,0,7,9,1 — cp-algorithms.com's own worked example, reused exactly.
const VALUES = [8, 3, 4, 6, 5, 2, 0, 7, 9, 1];
// p[i]: the pile each card lands on, from examples.py's lis_reconstruct bookkeeping. Also, since
// tails[p[i]] is set to VALUES[i] at that exact moment, this doubles as the tails[]-update trace.
const PILE_OF = [0, 0, 1, 2, 2, 0, 0, 3, 4, 1];

const CARD_X = [60, 114, 168, 222, 276, 330, 384, 438, 492, 546];
const CARD_Y = 70;

function currentTop(col: number, t: number, start: number, beat: number): number | null {
  let val: number | null = null;
  for (let i = 0; i < VALUES.length; i++) {
    const landed = start + i * beat + beat;
    if (PILE_OF[i] === col && t >= landed) val = VALUES[i];
  }
  return val;
}

function filledCols(t: number, start: number, beat: number): number {
  let maxCol = -1;
  for (let i = 0; i < VALUES.length; i++) {
    const landed = start + i * beat + beat;
    if (t >= landed) maxCol = Math.max(maxCol, PILE_OF[i]);
  }
  return maxCol + 1;
}

// 1 · OpeningProblem. Ten boxes draw in; pairwise comparison lines accumulate into a tangle.
export function OpeningProblem({ t }: StepCtx) {
  const boxesOp = easeOut(seg(t, 0.1, 0.6));
  const label = easeOut(seg(t, 3.3, 3.7));
  const pairs: [number, number][] = [];
  for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) pairs.push([i, j]);
  return (
    <Svg label="Ten values; checking every pair to find an increasing run becomes a tangle" h={300}>
      <g opacity={boxesOp}>
        {VALUES.map((v, i) => (
          <Box key={i} x={CARD_X[i]} y={CARD_Y} label={String(v)} s={13} />
        ))}
      </g>
      {pairs.map(([i, j], k) => {
        const from = 0.7 + k * 0.034;
        const to = from + 0.08;
        const mid: Pt = [(CARD_X[i] + CARD_X[j]) / 2, 170 + Math.abs(j - i) * 6];
        return (
          <Draw
            key={`p${i}-${j}`}
            pts={[[CARD_X[i], CARD_Y + 14], mid, [CARD_X[j], CARD_Y + 14]]}
            t={t}
            from={from}
            to={to}
            stroke={C.taupe}
            w={0.8}
            pen={false}
            o={0.5}
          />
        );
      })}
      <T x={300} y={280} s={13} f={C.crema} a="middle" o={label}>
        is there a longest increasing run hiding in here, without checking every pair?
      </T>
    </Svg>
  );
}

// 2 · PredictLength. The same ten boxes, plain, with the question.
export function PredictLength({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  return (
    <Svg label="What's the length of the longest increasing subsequence hiding in this array?" h={220}>
      <g opacity={l}>
        {VALUES.map((v, i) => (
          <Box key={i} x={CARD_X[i]} y={90} label={String(v)} s={13} />
        ))}
      </g>
      <T x={300} y={150} s={13} f={C.taupe} a="middle" o={l}>
        8, 3, 4, 6, 5, 2, 0, 7, 9, 1 —
      </T>
      <T x={300} y={172} s={13} f={C.crema} a="middle" o={l}>
        what's the length of the longest increasing run hiding in here?
      </T>
    </Svg>
  );
}

const PILE_X = [120, 210, 300, 390, 480];
const PILE_Y = 230;
const DECK_X = 300;
const DECK_Y = 40;
const DEAL_START = 0.6;
const DEAL_BEAT = 0.42;

// 3 · PatiencePiles. Cards deal one at a time onto a row of piles; five piles at the end.
export function PatiencePiles({ t }: StepCtx) {
  const rule = easeOut(seg(t, 0.05, 0.4));
  const answer = easeOut(seg(t, 5.2, 5.6));
  return (
    <Svg label="Deal each card onto the leftmost pile it can beat — five piles form" h={320}>
      <T x={300} y={20} s={13} f={C.latte} a="middle" o={rule}>
        leftmost pile whose top card it can beat — else start a new pile
      </T>
      {VALUES.map((v, i) => {
        const from = DEAL_START + i * DEAL_BEAT;
        const to = from + DEAL_BEAT * 0.85;
        return (
          <Draw
            key={`deal${i}`}
            pts={[[DECK_X, DECK_Y], [PILE_X[PILE_OF[i]], PILE_Y]]}
            t={t}
            from={from}
            to={to}
            stroke={C.taupe}
            w={1.6}
          />
        );
      })}
      {PILE_X.map((x, col) => {
        const val = currentTop(col, t, DEAL_START, DEAL_BEAT);
        const visible = val !== null;
        return (
          <g key={col}>
            {!visible && <Box x={x} y={PILE_Y} label="" stroke={C.mocha} fill={C.cocoa} s={13} dashed />}
            {visible && <Box x={x} y={PILE_Y} label={String(val)} s={14} />}
            <T x={x} y={PILE_Y + 34} s={12} f={C.taupe} a="middle">
              {`pile ${col}`}
            </T>
          </g>
        );
      })}
      <T x={300} y={295} s={13} f={C.caramel} a="middle" o={answer}>
        five piles — the LIS length is five
      </T>
    </Svg>
  );
}

// 4 · SortedInvariant. The same tails[] trace, redrawn with a sortedness check between slots.
export function SortedInvariant({ t }: StepCtx) {
  const start = 0.4;
  const beat = 0.3;
  const label = easeOut(seg(t, 4.3, 4.7));
  return (
    <Svg label="tails[] stays sorted at every step, and each card changes only one entry" h={260}>
      {PILE_X.map((x, col) => {
        const val = currentTop(col, t, start, beat);
        const visible = val !== null;
        const n = filledCols(t, start, beat);
        return (
          <g key={col}>
            {!visible && <Box x={x} y={120} label="" stroke={C.mocha} fill={C.cocoa} s={13} dashed />}
            {visible && (
              <Box
                x={x}
                y={120}
                label={String(val)}
                s={14}
                stroke={col === n - 1 ? C.caramel : C.taupe}
                textColor={col === n - 1 ? C.caramel : C.crema}
              />
            )}
            {col > 0 && visible && currentTop(col - 1, t, start, beat) !== null && (
              <T x={x - 45} y={125} s={13} f={C.taupe} a="middle">
                {'<'}
              </T>
            )}
            <T x={x} y={154} s={12} f={C.taupe} a="middle">
              {`tails[${col}]`}
            </T>
          </g>
        );
      })}
      <T x={300} y={200} s={13} f={C.crema} a="middle" o={label}>
        tails[] always stays sorted, and each new card changes only one entry
      </T>
    </Svg>
  );
}

// 5 · BinarySearch. Zoom on card value=7 landing: tails = [0,4,5] narrows to a reticle on slot 3.
export function BinarySearch({ t }: StepCtx) {
  const row = easeOut(seg(t, 0.1, 0.5));
  const cmp1 = easeOut(seg(t, 0.8, 1.2));
  const cmp2 = easeOut(seg(t, 1.8, 2.2));
  const landOp = easeOut(seg(t, 3.0, 3.2));
  const ROW_X = [150, 240, 330];
  const APPEND_X = 420;
  const ROW_Y = 110;
  return (
    <Svg label="Placing the card 7: binary search over the sorted tails row [0, 4, 5]" h={260}>
      <g opacity={row}>
        <Box x={ROW_X[0]} y={ROW_Y} label="0" s={14} />
        <Box x={ROW_X[1]} y={ROW_Y} label="4" s={14} />
        <Box x={ROW_X[2]} y={ROW_Y} label="5" s={14} />
      </g>
      <T x={300} y={60} s={14} f={C.caramel} a="middle" o={row}>
        placing card: 7
      </T>
      <Reticle x={ROW_X[2]} y={ROW_Y} w={boxWidth('5', 14)} h={BOX_H} t={t} at={0.8} />
      <T x={300} y={165} s={13} f={C.taupe} a="middle" o={cmp1}>
        compare 7 to 5 — 7 is bigger, nothing here to beat
      </T>
      <T x={300} y={188} s={13} f={C.taupe} a="middle" o={cmp2}>
        no pile's top is big enough — start a new pile
      </T>
      <g opacity={landOp}>
        <Box x={APPEND_X} y={ROW_Y} label="7" s={14} stroke={C.caramel} textColor={C.caramel} />
      </g>
      <T x={300} y={230} s={13} f={C.caramel} a="middle" o={landOp}>
        one comparison, not a scan — O(log n) per card
      </T>
    </Svg>
  );
}

// 6 · PredictPilesGiveSequence. The five pile tops, laid out as if they might be the answer.
export function PredictPilesGiveSequence({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  const FINAL = [0, 1, 5, 7, 9];
  return (
    <Svg label="Do these five top cards already form a valid increasing subsequence?" h={220}>
      <g opacity={l}>
        {FINAL.map((v, i) => (
          <Box key={i} x={PILE_X[i]} y={90} label={String(v)} s={14} />
        ))}
      </g>
      <T x={300} y={150} s={13} f={C.taupe} a="middle" o={l}>
        read left to right: 0, 1, 5, 7, 9 — already increasing —
      </T>
      <T x={300} y={172} s={13} f={C.crema} a="middle" o={l}>
        is this already a valid increasing subsequence of the original array?
      </T>
    </Svg>
  );
}

// 7 · Reconstruction. Backward walk from pile 4 to pile 0, tracing the real LIS.
const PATH_IDX = [8, 7, 4, 2, 1]; // indices in VALUES, walked backward (pile 4 -> pile 0)

export function Reconstruction({ t }: StepCtx) {
  const cardsOp = easeOut(seg(t, 0.05, 0.4));
  const wrongOp = easeOut(seg(t, 0.6, 1.0));
  const walkStart = 1.4;
  const walkBeat = 0.5;
  const finalOp = easeOut(seg(t, walkStart + PATH_IDX.length * walkBeat + 0.2, walkStart + PATH_IDX.length * walkBeat + 0.6));
  return (
    <Svg label="Walking backward through p[i], picking pile 4 down to pile 0, recovers 3, 4, 5, 7, 9" h={320}>
      <g opacity={cardsOp}>
        {VALUES.map((v, i) => (
          <g key={i}>
            <Box x={CARD_X[i]} y={70} label={String(v)} s={13} />
            <T x={CARD_X[i]} y={98} s={11} f={C.taupe} a="middle">
              {`p=${PILE_OF[i]}`}
            </T>
          </g>
        ))}
      </g>
      <T x={300} y={135} s={13} f={C.cherryText} a="middle" o={wrongOp}>
        the pile tops alone [0, 1, 5, 7, 9] are not this chain — wrong
      </T>
      {PATH_IDX.map((idx, k) => {
        if (k === 0) return null;
        const prevIdx = PATH_IDX[k - 1];
        const from = walkStart + (k - 1) * walkBeat;
        const to = from + walkBeat * 0.8;
        return (
          <Draw
            key={`walk${k}`}
            pts={boxEdge([CARD_X[prevIdx], 70], [CARD_X[idx], 70], boxWidth(String(VALUES[prevIdx]), 13), boxWidth(String(VALUES[idx]), 13))}
            t={t}
            from={from}
            to={to}
            stroke={C.caramel}
            w={2.2}
          />
        );
      })}
      <T x={300} y={200} s={13} f={C.crema} a="middle" o={easeOut(seg(t, walkStart, walkStart + 0.4))}>
        walk backward: the last card at pile 4, then pile 3, pile 2, pile 1, pile 0
      </T>
      <T x={300} y={280} s={14} f={C.caramel} a="middle" o={finalOp}>
        3, 4, 5, 7, 9 — the real longest increasing subsequence
      </T>
    </Svg>
  );
}

// 8 · PatienceDiffBridge. The diff-algorithms topic's foo/bar/extra anchors, solved as an LIS on positions.
const ANCHOR_IA = [0, 1, 3, 4]; // positions in SNIPPET_A, in order
const ANCHOR_IB = [6, 7, 3, 4]; // matching positions in SNIPPET_B
const ANCHOR_LABEL = ['foo(x):', 'return x+1', 'bar(y):', 'return y+2'];
const CHOSEN = [0, 1]; // indices into ANCHOR_* chosen as the increasing chain (foo's pair)

export function PatienceDiffBridge({ t }: StepCtx) {
  const dotsOp = easeOut(seg(t, 0.1, 0.5));
  const chainOp = easeOut(seg(t, 1.0, 1.6));
  const closeOp = easeOut(seg(t, 2.2, 2.6));
  const X0 = 110;
  const DX = 110;
  const Y = 120;
  return (
    <Svg label="The diff-algorithms topic's once-only anchors, solved as an LIS on their matched-line positions" h={260}>
      <T x={300} y={30} s={13} f={C.latte} a="middle">
        once-only lines, by position in file A, with their matched position in file B
      </T>
      <g opacity={dotsOp}>
        {ANCHOR_IA.map((ia, i) => (
          <g key={i}>
            <Box x={X0 + i * DX} y={Y} label={`${ANCHOR_LABEL[i]} → ${ANCHOR_IB[i]}`} s={11} />
          </g>
        ))}
      </g>
      {CHOSEN.map((i, k) => {
        if (k === 0) return null;
        const prev = CHOSEN[k - 1];
        return (
          <Draw
            key={k}
            pts={boxEdge([X0 + prev * DX, Y], [X0 + i * DX, Y], boxWidth('x', 11), boxWidth('x', 11))}
            t={t}
            from={1.0}
            to={1.5}
            stroke={C.caramel}
            w={2.2}
          />
        );
      })}
      <T x={300} y={170} s={13} f={C.caramel} a="middle" o={chainOp}>
        foo's two lines: positions 6 then 7 — increasing, so they can anchor together
      </T>
      <T x={300} y={220} s={13} f={C.crema} a="middle" o={closeOp}>
        this is the same algorithm, run on matched-line positions instead of array values
      </T>
    </Svg>
  );
}

// 9 · Recap. Four techniques on one problem; handoff to interval DP.
export function Recap({ t }: StepCtx) {
  const l1 = easeOut(seg(t, 0.1, 0.5));
  const l2 = easeOut(seg(t, 0.6, 1.0));
  const l3 = easeOut(seg(t, 1.1, 1.5));
  const l4 = easeOut(seg(t, 1.6, 2.0));
  const preview = easeOut(seg(t, 2.2, 2.6));
  const rows: [string, string][] = [
    ['DP by position', 'O(n^2): extend any earlier, smaller-ending run'],
    ['DP by value', 'tails[l] = the smallest tail of length l so far'],
    ['binary search', 'tails[] is sorted — O(log n) per card'],
    ['predecessor walk', 'p[i] recovers the actual subsequence'],
  ];
  const opac = [l1, l2, l3, l4];
  return (
    <Svg label="One problem, four techniques" h={320}>
      {rows.map(([k, v], i) => (
        <g key={k} opacity={opac[i]}>
          <T x={60} y={55 + i * 55} s={14} f={C.caramel} w={600}>
            {k}
          </T>
          <T x={60} y={77 + i * 55} s={13} f={C.latte} w={600}>
            {v}
          </T>
        </g>
      ))}
      <T x={300} y={300} s={12} f={C.taupe} a="middle" o={preview}>
        next: a DP state that's a whole interval, not a single index
      </T>
    </Svg>
  );
}
