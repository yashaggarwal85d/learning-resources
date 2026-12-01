import type { StepCtx } from '../../../../../reels/types';
import { easeOut, seg } from '../../../../../reels/anim';
import { C, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md visual idea): crema/latte = default nodes and array boxes; caramel =
// the slow/tortoise marker, or the thing to look at; cinnamon = the fast/hare marker, or a second
// distinct pointer role (the "write"-style reset pointer in phase 2); cherry (rare) = the cycle's
// entrance once revealed, the one node every arrow eventually funnels into.
//
// Every number drawn is examples.py's own, independently verified by direct execution: the cyclic
// list L1 = 1,2,3,4,5,6 with node 6's next rewired to node 3 (tail a=2, cycle length L=4, phase 1
// meets at node 5 after 4 steps, phase 2 meets at node 3 after 2 steps); Brent's algorithm on the
// same list (15 function evaluations, vs Floyd's 20 when asked to report both lam and mu);
// middle-of-list on 1,2,3,4,5 (middle 3) and 1,2,3,4,5,6 (middle 4); find-the-duplicate-number on
// nums = 1, 3, 4, 2, 2 (duplicate 2, phase 1 meets at index 4 after 4 steps, phase 2 meets at
// index 2 after 3 steps).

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

/** A straight arrow between two boxes in a row, left to right. */
function RowArrow({ x1, x2, y, o = 1, color = C.taupe }: { x1: number; x2: number; y: number; o?: number; color?: string }) {
  return (
    <g opacity={o}>
      <line x1={x1 + 16} y1={y} x2={x2 - 16} y2={y} stroke={color} strokeWidth={1.6} />
      <polygon points={`${x2 - 16},${y - 4} ${x2 - 16},${y + 4} ${x2 - 8},${y}`} fill={color} />
    </g>
  );
}

// --- L1 node layout (shared by every "list" scene): values 1..6, 0-indexed positions. ---
const L1_VALUES = [1, 2, 3, 4, 5, 6];
const NODE_GAP = 72;
const nodeX = (i: number) => 300 - ((L1_VALUES.length - 1) * NODE_GAP) / 2 + i * NODE_GAP;
const NODE_Y = 90;

// 1 · OpeningProblem. The six-node list, drawn left to right, with the final arrow looping back
// from node 6 under the row into node 3 — drawn last, its own beat.
export function OpeningProblem({ t }: StepCtx) {
  const boxesIn = easeOut(seg(t, 0.1, 0.7));
  const arrowsIn = easeOut(seg(t, 0.8, 1.6));
  const loopIn = easeOut(seg(t, 1.8, 2.6));
  const hashIn = easeOut(seg(t, 2.8, 3.3));
  const strike = easeOut(seg(t, 3.4, 3.7));
  const challenge = easeOut(seg(t, 3.8, 4.2));
  return (
    <Svg label="A linked list with a loop: no second pass, no extra memory" h={320}>
      <g opacity={boxesIn}>
        {L1_VALUES.map((v, i) => (
          <Box key={i} x={nodeX(i)} y={NODE_Y} label={String(v)} s={14} />
        ))}
      </g>
      <g opacity={arrowsIn}>
        {L1_VALUES.slice(0, -1).map((_, i) => (
          <RowArrow key={i} x1={nodeX(i)} x2={nodeX(i + 1)} y={NODE_Y} />
        ))}
      </g>
      <path
        d={`M ${nodeX(5)} ${NODE_Y + 16} C ${nodeX(5)} ${NODE_Y + 70}, ${nodeX(2)} ${NODE_Y + 70}, ${nodeX(2)} ${NODE_Y + 16}`}
        fill="none"
        stroke={C.cinnamon}
        strokeWidth={1.8}
        opacity={loopIn}
      />
      <polygon points={`${nodeX(2) - 6},${NODE_Y + 24} ${nodeX(2) + 6},${NODE_Y + 24} ${nodeX(2)},${NODE_Y + 16}`} fill={C.cinnamon} opacity={loopIn} />
      <g opacity={hashIn}>
        <T x={300} y={200} s={14} f={C.taupe} a="middle">
          naive fix: a hash set of visited nodes, O(n) memory
        </T>
      </g>
      <line x1={190} y1={196} x2={190 + 220 * strike} y2={196} stroke={C.cherryText} strokeWidth={2} opacity={strike > 0 ? 1 : 0} />
      <T x={300} y={240} s={14} f={C.crema} a="middle" o={challenge}>
        the challenge: detect the loop in O(1) space instead
      </T>
    </Svg>
  );
}

// 2 · PredictMeeting. Slow and fast markers both sitting at node 1, before either has moved.
export function PredictMeeting({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  return (
    <Svg label="Will the slow and fast marker ever land on the same node?" h={300}>
      <g opacity={l}>
        {L1_VALUES.map((v, i) => (
          <Box key={i} x={nodeX(i)} y={NODE_Y} label={String(v)} s={14} stroke={i === 0 ? C.caramel : C.taupe} />
        ))}
        {L1_VALUES.slice(0, -1).map((_, i) => (
          <RowArrow key={i} x1={nodeX(i)} x2={nodeX(i + 1)} y={NODE_Y} />
        ))}
      </g>
      <path
        d={`M ${nodeX(5)} ${NODE_Y + 16} C ${nodeX(5)} ${NODE_Y + 70}, ${nodeX(2)} ${NODE_Y + 70}, ${nodeX(2)} ${NODE_Y + 16}`}
        fill="none"
        stroke={C.cinnamon}
        strokeWidth={1.8}
        opacity={l}
      />
      <Pointer x={nodeX(0)} y={NODE_Y} label="slow" color={C.caramel} o={l} />
      <Pointer x={nodeX(0)} y={NODE_Y - 70} label="fast" color={C.cinnamon} o={l} />
      <T x={300} y={230} s={13} f={C.taupe} a="middle" o={l}>
        slow moves 1 step, fast moves 2, every tick
      </T>
      <T x={300} y={258} s={14} f={C.crema} a="middle" o={l}>
        will they ever land on the same node?
      </T>
    </Svg>
  );
}

// --- L1 phase-1 trace, verified in examples.py: meet at node 5 (value 5) after 4 steps. ---
const PHASE1_TRACE: { slow: number; fast: number }[] = [
  { slow: 2, fast: 3 },
  { slow: 3, fast: 5 },
  { slow: 4, fast: 3 },
  { slow: 5, fast: 5 },
];

// 3 · FloydPhase1. The slow/fast markers walking the full 4-step trace to their meeting point.
export function FloydPhase1({ t }: StepCtx) {
  const boxesIn = easeOut(seg(t, 0.05, 0.4));
  const stepCount = PHASE1_TRACE.length;
  const progress = seg(t, 0.6, 3.2) * stepCount;
  const stepIdx = Math.max(0, Math.min(stepCount - 1, Math.floor(progress)));
  const cur = PHASE1_TRACE[stepIdx];
  const met = cur.slow === cur.fast;
  const takeaway = easeOut(seg(t, 3.4, 3.8));
  return (
    <Svg label="Slow +1, fast +2, every tick, until they land on the same node" h={320}>
      <g opacity={boxesIn}>
        {L1_VALUES.map((v, i) => (
          <Box key={i} x={nodeX(i)} y={NODE_Y} label={String(v)} s={14} stroke={met && (i === cur.slow - 1) ? C.cherryText : C.taupe} />
        ))}
        {L1_VALUES.slice(0, -1).map((_, i) => (
          <RowArrow key={i} x1={nodeX(i)} x2={nodeX(i + 1)} y={NODE_Y} />
        ))}
      </g>
      <path
        d={`M ${nodeX(5)} ${NODE_Y + 16} C ${nodeX(5)} ${NODE_Y + 70}, ${nodeX(2)} ${NODE_Y + 70}, ${nodeX(2)} ${NODE_Y + 16}`}
        fill="none"
        stroke={C.cinnamon}
        strokeWidth={1.8}
        opacity={boxesIn}
      />
      <Pointer x={nodeX(cur.slow - 1)} y={NODE_Y} label="slow" color={C.caramel} />
      <Pointer x={nodeX(cur.fast - 1)} y={NODE_Y - 70} label="fast" color={C.cinnamon} />
      <T x={300} y={230} s={13} f={C.crema} a="middle">
        {met ? `met at node ${cur.slow}, step ${stepIdx + 1}` : `step ${stepIdx + 1}: slow=${cur.slow}, fast=${cur.fast}`}
      </T>
      <T x={300} y={262} s={13} f={C.taupe} a="middle" o={takeaway}>
        the meeting point is not the cycle's start
      </T>
    </Svg>
  );
}

// 4 · PredictCycleStart. The two markers frozen at their phase-1 meeting point, node 5.
export function PredictCycleStart({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  return (
    <Svg label="Reset one marker to node 1, walk both by one — where do they meet now?" h={300}>
      <g opacity={l}>
        {L1_VALUES.map((v, i) => (
          <Box key={i} x={nodeX(i)} y={NODE_Y} label={String(v)} s={14} stroke={i === 4 ? C.caramel : C.taupe} />
        ))}
        {L1_VALUES.slice(0, -1).map((_, i) => (
          <RowArrow key={i} x1={nodeX(i)} x2={nodeX(i + 1)} y={NODE_Y} />
        ))}
      </g>
      <path
        d={`M ${nodeX(5)} ${NODE_Y + 16} C ${nodeX(5)} ${NODE_Y + 70}, ${nodeX(2)} ${NODE_Y + 70}, ${nodeX(2)} ${NODE_Y + 16}`}
        fill="none"
        stroke={C.cinnamon}
        strokeWidth={1.8}
        opacity={l}
      />
      <Pointer x={nodeX(4)} y={NODE_Y} label="slow+fast" color={C.caramel} o={l} />
      <T x={300} y={230} s={13} f={C.taupe} a="middle" o={l}>
        both markers meet here, at node 5
      </T>
      <T x={300} y={258} s={14} f={C.crema} a="middle" o={l}>
        reset one to node 1 — where will they meet now?
      </T>
    </Svg>
  );
}

// --- L1 phase-2 trace, verified in examples.py: meet at node 3 (the cycle start) after 2 steps. ---
const PHASE2_TRACE: { slow: number; fast: number }[] = [
  { slow: 2, fast: 6 },
  { slow: 3, fast: 3 },
];

// 5 · FloydPhase2. Reset slow to node 1; both markers walk one step at a time to the entrance.
export function FloydPhase2({ t }: StepCtx) {
  const boxesIn = easeOut(seg(t, 0.05, 0.4));
  const stepCount = PHASE2_TRACE.length;
  const progress = seg(t, 0.6, 2.4) * stepCount;
  const stepIdx = Math.max(0, Math.min(stepCount - 1, Math.floor(progress)));
  const cur = PHASE2_TRACE[stepIdx];
  const met = cur.slow === cur.fast;
  const takeaway = easeOut(seg(t, 2.6, 3.0));
  return (
    <Svg label="Reset, walk together: both markers land on the cycle's entrance" h={320}>
      <g opacity={boxesIn}>
        {L1_VALUES.map((v, i) => (
          <Box key={i} x={nodeX(i)} y={NODE_Y} label={String(v)} s={14} stroke={met && i === 2 ? C.cherryText : C.taupe} />
        ))}
        {L1_VALUES.slice(0, -1).map((_, i) => (
          <RowArrow key={i} x1={nodeX(i)} x2={nodeX(i + 1)} y={NODE_Y} />
        ))}
      </g>
      <path
        d={`M ${nodeX(5)} ${NODE_Y + 16} C ${nodeX(5)} ${NODE_Y + 70}, ${nodeX(2)} ${NODE_Y + 70}, ${nodeX(2)} ${NODE_Y + 16}`}
        fill="none"
        stroke={C.cinnamon}
        strokeWidth={1.8}
        opacity={boxesIn}
      />
      <Pointer x={nodeX(cur.slow - 1)} y={NODE_Y} label="slow" color={C.caramel} />
      <Pointer x={nodeX(cur.fast - 1)} y={NODE_Y - 70} label="fast" color={C.cinnamon} />
      <T x={300} y={230} s={13} f={C.crema} a="middle">
        {met ? `both meet at node ${cur.slow} — the cycle's start` : `step ${stepIdx + 1}: slow=${cur.slow}, fast=${cur.fast}`}
      </T>
      <T x={300} y={262} s={13} f={C.taupe} a="middle" o={takeaway}>
        the same gap argument forces this meeting too
      </T>
    </Svg>
  );
}

// --- Brent's algorithm on L1, verified in examples.py: lam=4, mu=2, 15 evaluations vs Floyd's 20. ---
// 6 · BrentVariant. A side-by-side evaluation-count comparison on the identical list.
export function BrentVariant({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.6));
  const floydBarIn = easeOut(seg(t, 0.8, 1.6));
  const brentBarIn = easeOut(seg(t, 1.8, 2.6));
  const same = easeOut(seg(t, 2.8, 3.2));
  const surprising = easeOut(seg(t, 3.4, 4.0));
  const BAR_Y = 160;
  const SCALE = 4;
  return (
    <Svg label="Same cycle, two rhythms: Floyd's fixed ratio vs Brent's doubling blocks" h={320}>
      <T x={300} y={30} s={13} f={C.latte} a="middle" o={l}>
        both find lam=4, mu=2 on the same list
      </T>
      <g opacity={floydBarIn}>
        <rect x={140} y={BAR_Y - 20 * SCALE} width={40} height={20 * SCALE} fill={C.cocoa} stroke={C.taupe} strokeWidth={1.4} />
        <T x={160} y={BAR_Y + 20} s={13} f={C.crema} a="middle">
          Floyd
        </T>
        <T x={160} y={BAR_Y + 40} s={13} f={C.crema} a="middle">
          20 calls
        </T>
      </g>
      <g opacity={brentBarIn}>
        <rect x={420} y={BAR_Y - 15 * SCALE} width={40} height={15 * SCALE} fill={C.cocoa} stroke={C.caramel} strokeWidth={1.4} />
        <T x={440} y={BAR_Y + 20} s={13} f={C.crema} a="middle">
          Brent
        </T>
        <T x={440} y={BAR_Y + 40} s={13} f={C.crema} a="middle">
          15 calls
        </T>
      </g>
      <T x={300} y={BAR_Y + 70} s={13} f={C.taupe} a="middle" o={same}>
        one instance — fewer calls here, not a proof
      </T>
      <T x={300} y={BAR_Y + 100} s={13} f={C.crema} a="middle" o={surprising}>
        Brent's own paper: ~36% fewer steps on average
      </T>
    </Svg>
  );
}

// --- Middle of list, algo.monster's own two instances, verified in examples.py. ---
const MID_ODD = [1, 2, 3, 4, 5];
const MID_EVEN = [1, 2, 3, 4, 5, 6];
const midX = (i: number, n: number) => 300 - ((n - 1) * 56) / 2 + i * 56;

// 7 · MiddleOfList. The same slow+1/fast+2 shape, no cycle, hunting a middle instead.
export function MiddleOfList({ t }: StepCtx) {
  const oddIn = easeOut(seg(t, 0.1, 0.6));
  const evenIn = easeOut(seg(t, 2.2, 2.8));
  const takeaway = easeOut(seg(t, 3.4, 3.8));
  return (
    <Svg label="Same markers, hunting a middle instead of a cycle: no loop this time" h={320}>
      <g opacity={oddIn}>
        {MID_ODD.map((v, i) => (
          <Box key={i} x={midX(i, 5)} y={100} label={String(v)} s={14} stroke={i === 2 ? C.cherryText : C.taupe} />
        ))}
        <Pointer x={midX(2, 5)} y={100} label="slow" color={C.caramel} />
      </g>
      <T x={300} y={150} s={13} f={C.crema} a="middle" o={oddIn}>
        5 nodes: fast runs off the end, slow lands on 3
      </T>
      <g opacity={evenIn}>
        {MID_EVEN.map((v, i) => (
          <Box key={i} x={midX(i, 6)} y={220} label={String(v)} s={14} stroke={i === 3 ? C.cherryText : C.taupe} />
        ))}
        <Pointer x={midX(3, 6)} y={220} label="slow" color={C.caramel} />
      </g>
      <T x={300} y={270} s={13} f={C.crema} a="middle" o={evenIn}>
        6 nodes: slow lands on 4, the second middle
      </T>
      <T x={300} y={300} s={12} f={C.taupe} a="middle" o={takeaway}>
        no counting pass needed — one pass finds the middle
      </T>
    </Svg>
  );
}

// --- Implicit linked list, nums=[1,3,4,2,2], verified in examples.py: duplicate = 2, phase1 meets
// at index 4 after 4 steps, phase2 meets at index 2 after 3 steps. ---
const DUP_NUMS = [1, 3, 4, 2, 2];
const dupX = (i: number) => 300 - (4 * 64) / 2 + i * 64;
const DUP_PHASE1: { slow: number; fast: number }[] = [
  { slow: 1, fast: 3 },
  { slow: 3, fast: 4 },
  { slow: 2, fast: 4 },
  { slow: 4, fast: 4 },
];
const DUP_PHASE2: { slow: number; fast: number }[] = [
  { slow: 1, fast: 2 },
  { slow: 3, fast: 4 },
  { slow: 2, fast: 2 },
];

// 8 · ImplicitLinkedList. Index boxes 0-4, each arrowed to the index named by its own value; the
// two incoming arrows into index 2 (the duplicate) highlighted once revealed.
export function ImplicitLinkedList({ t }: StepCtx) {
  const boxesIn = easeOut(seg(t, 0.05, 0.5));
  const arrowsIn = easeOut(seg(t, 0.6, 1.2));
  const p1Count = DUP_PHASE1.length;
  const p1Progress = seg(t, 1.4, 2.8) * p1Count;
  const p1Idx = Math.max(0, Math.min(p1Count - 1, Math.floor(p1Progress)));
  const p1 = DUP_PHASE1[p1Idx];
  const p2Started = seg(t, 2.9, 2.95) > 0;
  const p2Count = DUP_PHASE2.length;
  const p2Progress = seg(t, 3.0, 4.2) * p2Count;
  const p2Idx = Math.max(0, Math.min(p2Count - 1, Math.floor(p2Progress)));
  const p2 = DUP_PHASE2[p2Idx];
  const cur = p2Started ? p2 : p1;
  const met = p2Started && cur.slow === cur.fast;
  const takeaway = easeOut(seg(t, 4.4, 4.8));
  return (
    <Svg label="An array as its own linked list: the same markers find the one duplicate" h={340}>
      <g opacity={boxesIn}>
        {DUP_NUMS.map((v, i) => (
          <Box key={i} x={dupX(i)} y={100} label={`${i}:${v}`} s={13} stroke={met && i === 2 ? C.cherryText : C.taupe} />
        ))}
      </g>
      <g opacity={arrowsIn}>
        {DUP_NUMS.map((v, i) => (
          <line key={i} x1={dupX(i)} y1={116} x2={dupX(v)} y2={168} stroke={i === 3 || i === 4 ? C.cinnamon : C.taupe} strokeWidth={1.4} />
        ))}
      </g>
      <Pointer x={dupX(p2Started ? p2.slow : p1.slow)} y={100} label="slow" color={C.caramel} />
      <Pointer x={dupX(p2Started ? p2.fast : p1.fast)} y={30} label="fast" color={C.cinnamon} />
      <T x={300} y={220} s={13} f={C.crema} a="middle">
        {met ? `both meet at index 2 — duplicate = 2` : p2Started ? `phase 2, step ${p2Idx + 1}: slow=${cur.slow}, fast=${cur.fast}` : `phase 1, step ${p1Idx + 1}: slow=${cur.slow}, fast=${cur.fast}`}
      </T>
      <T x={300} y={255} s={12} f={C.taupe} a="middle" o={takeaway}>
        no sorting, no hash set, same cycle machinery
      </T>
    </Svg>
  );
}

// 9 · Recap. Four-card strip: the chapter's four payoffs of one idea.
export function Recap({ t }: StepCtx) {
  const cards = [
    { label: 'detect a cycle', x: 150, y: 80 },
    { label: 'find where it starts', x: 450, y: 80 },
    { label: "find a list's middle", x: 150, y: 180 },
    { label: 'find one duplicate', x: 450, y: 180 },
  ];
  return (
    <Svg label="Four cards: detect, locate, find the middle, find the duplicate" h={300}>
      {cards.map((c, i) => {
        const op = easeOut(seg(t, 0.2 + i * 0.5, 0.6 + i * 0.5));
        return (
          <g key={c.label} opacity={op}>
            <Box x={c.x} y={c.y} label={c.label} s={12} />
          </g>
        );
      })}
      <T x={300} y={250} s={13} f={C.crema} a="middle" o={easeOut(seg(t, 2.4, 2.8))}>
        one forced meeting, four payoffs — next: a window
      </T>
    </Svg>
  );
}
