import type { StepCtx } from '../../../../../reels/types';
import { easeOut, seg } from '../../../../../reels/anim';
import { C, Draw, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md visual idea): crema = settled/default label; latte = secondary
// label; caramel = the thing being highlighted right now (a correct match, the traced frontier
// path, the once-only anchors); cherryText = the wrong answer being corrected (the cross-matched
// brace in the patience-diff motivation).
//
// Every number drawn is this topic's own examples.py, independently cross-checked: A = abcabba,
// B = cbabac has fourteen match points, a longest common subsequence of length four, and Myers'
// D (insert/delete-only) of five, reached on a path with exactly five non-diagonal edges. The
// foo/bar/extra snippet's plain LCS backtrack cross-matches foo's closing brace onto extra's;
// patience's once-only-line anchors never can, since every brace repeats across the snippet.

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

const A = 'abcabba';
const B = 'cbabac';

// Match points (1-indexed vertex coordinates; diagonal edge runs (x-1,y-1) -> (x,y)), verified
// in examples.py's match_points(A, B) — fourteen of them.
const MATCH_POINTS: Pt[] = [
  [1, 3], [1, 5], [2, 2], [2, 4], [3, 1], [3, 6], [4, 3], [4, 5],
  [5, 2], [5, 4], [6, 2], [6, 4], [7, 3], [7, 5],
];

// The frontier's valid (in-grid) furthest-reaching points per round D, from examples.py's
// myers_d_and_frontier(A, B) — out-of-grid bookkeeping artifacts (y > 6 or x > 7) filtered out.
const ROUNDS: Pt[][] = [
  [[0, 0]],
  [[0, 1], [1, 0]],
  [[2, 4], [2, 2], [3, 1]],
  [[3, 6], [4, 5], [5, 4], [5, 2]],
  [[4, 6], [5, 5], [7, 5], [7, 3]],
  [[5, 6], [7, 6]],
];

// A full D-path (0,0) -> (7,6) with exactly five non-diagonal edges, from examples.py's
// myers_path(A, B).
const D_PATH: Pt[] = [
  [0, 0], [1, 0], [1, 1], [2, 2], [3, 2], [4, 3], [5, 3], [6, 4], [7, 5], [7, 6],
];

const GRID_X0 = 150;
const GRID_Y0 = 46;
const CELL_W = 38;
const CELL_H = 32;
const vx = (x: number) => GRID_X0 + x * CELL_W;
const vy = (y: number) => GRID_Y0 + y * CELL_H;

function Lattice() {
  const lines: Array<[Pt, Pt]> = [];
  for (let y = 0; y <= 6; y++) lines.push([[0, y], [7, y]]);
  for (let x = 0; x <= 7; x++) lines.push([[x, 0], [x, 6]]);
  return (
    <g opacity={0.35}>
      {lines.map(([p1, p2], i) => (
        <line key={i} x1={vx(p1[0])} y1={vy(p1[1])} x2={vx(p2[0])} y2={vy(p2[1])} stroke={C.taupe} strokeWidth={0.6} />
      ))}
    </g>
  );
}

// 1 · OpeningProblem. foo moves after bar, extra is added — a minimal diff still tangles lines.
export function OpeningProblem({ t }: StepCtx) {
  const draw = easeOut(seg(t, 0.1, 0.6));
  const lines = easeOut(seg(t, 0.8, 1.0));
  const label = easeOut(seg(t, 3.2, 3.6));
  const LX = 120;
  const RX = 470;
  return (
    <Svg label="foo moves after bar and extra is added — the connectors still cross" h={320}>
      <g opacity={draw}>
        <Box x={LX} y={55} label="foo(x)" s={13} />
        <Box x={LX} y={90} label="}" s={13} />
        <Box x={LX} y={160} label="bar(y)" s={13} />
        <Box x={LX} y={195} label="}" s={13} />
        <Box x={RX} y={40} label="extra(w)" s={13} />
        <Box x={RX} y={75} label="}" s={13} />
        <Box x={RX} y={140} label="bar(y)" s={13} />
        <Box x={RX} y={175} label="}" s={13} />
        <Box x={RX} y={245} label="foo(x)" s={13} />
        <Box x={RX} y={280} label="}" s={13} />
      </g>
      <Draw pts={boxEdge([LX, 160], [RX, 140], boxWidth('bar(y)', 13), boxWidth('bar(y)', 13))} t={t} from={0.8} to={1.2} stroke={C.taupe} w={1.4} />
      <Draw pts={boxEdge([LX, 195], [RX, 175], boxWidth('}', 13), boxWidth('}', 13))} t={t} from={1.4} to={1.8} stroke={C.taupe} w={1.4} />
      <Draw pts={boxEdge([LX, 55], [RX, 245], boxWidth('foo(x)', 13), boxWidth('foo(x)', 13))} t={t} from={2.0} to={2.6} stroke={C.taupe} w={1.4} />
      <Draw pts={boxEdge([LX, 90], [RX, 75], boxWidth('}', 13), boxWidth('}', 13))} t={t} from={2.8} to={3.1} stroke={C.taupe} w={1.4} />
      <T x={300} y={310} s={13} f={C.crema} a="middle" o={label}>
        every pair looks matched — but is every pair right?
      </T>
    </Svg>
  );
}

// 2 · PredictFrontier. The question frame.
export function PredictFrontier({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  return (
    <Svg label="How many non-diagonal moves does the shortest edit from abcabba to cbabac take?" h={220}>
      <g opacity={l}>
        <Box x={180} y={90} label="abcabba" s={14} />
        <Box x={420} y={90} label="cbabac" s={14} stroke={C.caramel} textColor={C.caramel} />
      </g>
      <T x={300} y={150} s={13} f={C.taupe} a="middle" o={l}>
        insert or delete only — no substitution edge exists —
      </T>
      <T x={300} y={172} s={13} f={C.taupe} a="middle" o={l}>
        how many non-diagonal moves does the shortest edit take?
      </T>
    </Svg>
  );
}

// 3 · EditGraph. The lattice, with diagonal match edges lighting up one at a time.
export function EditGraph({ t }: StepCtx) {
  const grid = easeOut(seg(t, 0.05, 0.4));
  return (
    <Svg label="The edit graph for abcabba and cbabac: diagonal edges sit at every match point" h={290}>
      <g opacity={grid}>
        <Lattice />
      </g>
      {MATCH_POINTS.map(([x, y], i) => {
        const from = 0.5 + i * 0.16;
        const to = from + 0.3;
        return (
          <Draw
            key={`m${i}`}
            pts={[[vx(x - 1), vy(y - 1)], [vx(x), vy(y)]]}
            t={t}
            from={from}
            to={to}
            stroke={C.caramel}
            w={2.2}
          />
        );
      })}
      <T x={300} y={270} s={13} f={C.crema} a="middle" o={easeOut(seg(t, 3.0, 3.4))}>
        every diagonal is a place the strings already agree
      </T>
    </Svg>
  );
}

// 4 · FurthestReaching. Rounds D = 0..5, one furthest point per diagonal, growing outward.
export function FurthestReaching({ t }: StepCtx) {
  const grid = easeOut(seg(t, 0.05, 0.3));
  const roundStarts = [0.4, 0.8, 1.2, 1.7, 2.3, 3.0];
  const pathOp = easeOut(seg(t, 3.9, 4.5));
  return (
    <Svg label="Each round's furthest-reaching points, growing outward from the corner to the corner" h={290}>
      <g opacity={grid}>
        <Lattice />
      </g>
      {ROUNDS.map((pts, d) =>
        pts.map(([x, y], i) => {
          const op = easeOut(seg(t, roundStarts[d], roundStarts[d] + 0.35));
          return (
            <circle key={`d${d}-${i}`} cx={vx(x)} cy={vy(y)} r={5} fill={d === 5 ? C.caramel : C.latte} opacity={op} />
          );
        }),
      )}
      <g opacity={pathOp}>
        <Draw pts={D_PATH.map(([x, y]) => [vx(x), vy(y)] as Pt)} t={t} from={3.9} to={4.5} stroke={C.caramel} w={2.4} dash="4 3" />
      </g>
      <T x={300} y={270} s={13} f={C.caramel} a="middle" o={pathOp}>
        five rounds, five non-diagonal edges — the shortest edit script
      </T>
    </Svg>
  );
}

// 5 · PredictGitDefault. Three named algorithms, one terminal prompt.
export function PredictGitDefault({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  return (
    <Svg label="Which of these does git diff actually run with no flags?" h={240}>
      <g opacity={l}>
        <Box x={140} y={80} label="Myers (greedy)" s={13} />
        <Box x={320} y={80} label="patience" s={13} />
        <Box x={470} y={80} label="histogram" s={13} />
      </g>
      <T x={300} y={150} s={13} f={C.taupe} a="middle" o={l}>
        $ git diff
      </T>
      <T x={300} y={180} s={13} f={C.crema} a="middle" o={l}>
        which one runs, with no flags at all?
      </T>
    </Svg>
  );
}

// 6 · WhyGreedy. The outer-loop pseudocode, decoded line by line.
export function WhyGreedy({ t }: StepCtx) {
  const l1 = easeOut(seg(t, 0.2, 0.7));
  const l2 = easeOut(seg(t, 0.9, 1.4));
  const l3 = easeOut(seg(t, 1.6, 2.1));
  const l4 = easeOut(seg(t, 2.3, 2.8));
  const stop = easeOut(seg(t, 3.0, 3.5));
  const lineY = 70;
  return (
    <Svg label="Try D in order, check every reachable diagonal, stop the moment the corner is reached" h={260}>
      <T x={60} y={lineY} s={13} f={C.latte} w={500} o={l1}>
        for D from zero upward
      </T>
      <T x={60} y={lineY + 30} s={13} f={C.latte} w={500} o={l2}>
        {'  for each reachable diagonal k'}
      </T>
      <T x={60} y={lineY + 60} s={13} f={C.latte} w={500} o={l3}>
        {'    extend last round\'s furthest point'}
      </T>
      <T x={60} y={lineY + 90} s={13} f={C.caramel} w={500} o={l4}>
        {'    if the far corner is reached:'}
      </T>
      <T x={60} y={lineY + 120} s={14} f={C.caramel} w={600} o={stop}>
        {'      stop — D is the answer'}
      </T>
      <T x={300} y={240} s={13} f={C.crema} a="middle" o={stop}>
        work done is proportional to D, not to the strings' length
      </T>
    </Svg>
  );
}

// 7 · PatienceMotivation. The wrong brace match named and highlighted.
export function PatienceMotivation({ t }: StepCtx) {
  const draw = easeOut(seg(t, 0.1, 0.6));
  const wrong = easeOut(seg(t, 0.8, 1.3));
  const right = easeOut(seg(t, 1.5, 2.0));
  const LX = 140;
  const RX = 460;
  return (
    <Svg label="foo's closing brace is cross-matched to extra's — the braces all look the same" h={300}>
      <g opacity={draw}>
        <Box x={LX} y={60} label="foo(x) {" s={13} />
        <Box x={LX} y={100} label="}" s={13} fill={C.cocoa} />
        <Box x={RX} y={40} label="extra(w) {" s={13} />
        <Box x={RX} y={80} label="}" s={13} fill={C.cocoa} />
        <Box x={RX} y={230} label="foo(x) {" s={13} />
        <Box x={RX} y={270} label="}" s={13} fill={C.cocoa} />
      </g>
      <Draw pts={boxEdge([LX, 100], [RX, 80], boxWidth('}', 13), boxWidth('}', 13))} t={t} from={0.8} to={1.2} stroke={C.cherryText} w={2.2} />
      <T x={300} y={150} s={13} f={C.cherryText} a="middle" o={wrong}>
        wrong: foo's brace matched to extra's brace
      </T>
      <Draw pts={boxEdge([LX, 60], [RX, 230], boxWidth('foo(x) {', 13), boxWidth('foo(x) {', 13))} t={t} from={1.5} to={1.9} stroke={C.caramel} w={2.2} />
      <T x={300} y={298} s={13} f={C.caramel} a="middle" o={right}>
        right: foo's signature is unique — it can only match itself
      </T>
    </Svg>
  );
}

// 8 · PatienceAlgorithm. The four-step recipe; once-only anchors drawn as an increasing chain.
export function PatienceAlgorithm({ t }: StepCtx) {
  const steps = easeOut(seg(t, 0.1, 1.0));
  const chain = easeOut(seg(t, 1.3, 2.3));
  const bridge = easeOut(seg(t, 2.6, 3.0));
  const rows: [string, string][] = [
    ['1', 'match identical lines from the start'],
    ['2', 'match identical lines from the end'],
    ['3', 'anchor on lines occurring exactly once on both sides'],
    ['4', 'recurse steps one and two between anchors'],
  ];
  return (
    <Svg label="Patience diff's four-step recipe, with once-only anchors drawn as an increasing chain" h={320}>
      <g opacity={steps}>
        {rows.map(([n, text], i) => (
          <g key={n}>
            <T x={50} y={40 + i * 28} s={13} f={C.latte}>
              {n}
            </T>
            <T x={70} y={40 + i * 28} s={13} f={C.crema}>
              {text}
            </T>
          </g>
        ))}
      </g>
      <g opacity={chain}>
        <Box x={160} y={220} label="foo(x):" s={12} stroke={C.caramel} textColor={C.caramel} />
        <Box x={160} y={255} label="return x+1" s={12} stroke={C.caramel} textColor={C.caramel} />
        <Box x={420} y={220} label="foo(x):" s={12} stroke={C.caramel} textColor={C.caramel} />
        <Box x={420} y={255} label="return x+1" s={12} stroke={C.caramel} textColor={C.caramel} />
        <Draw pts={boxEdge([160, 220], [420, 220], boxWidth('foo(x):', 12), boxWidth('foo(x):', 12))} t={t} from={1.5} to={1.9} stroke={C.caramel} w={1.8} />
        <Draw pts={boxEdge([160, 255], [420, 255], boxWidth('return x+1', 12), boxWidth('return x+1', 12))} t={t} from={2.0} to={2.4} stroke={C.caramel} w={1.8} />
      </g>
      <T x={300} y={300} s={13} f={C.crema} a="middle" o={bridge}>
        an increasing run of anchors — a longest increasing subsequence
      </T>
    </Svg>
  );
}

// 9 · Recap. Four ideas on one graph; handoff to longest increasing subsequence.
export function Recap({ t }: StepCtx) {
  const l1 = easeOut(seg(t, 0.1, 0.5));
  const l2 = easeOut(seg(t, 0.6, 1.0));
  const l3 = easeOut(seg(t, 1.1, 1.5));
  const l4 = easeOut(seg(t, 1.6, 2.0));
  const preview = easeOut(seg(t, 2.2, 2.6));
  const rows: [string, string][] = [
    ['edit graph', 'the DP table, redrawn as a DAG'],
    ["Myers' frontier", "git's default — fast, minimal"],
    ['patience', 'anchor on once-only lines'],
    ['histogram', 'anchor on rare, not just unique, lines'],
  ];
  const opac = [l1, l2, l3, l4];
  return (
    <Svg label="One edit graph, two ideas of a good diff" h={320}>
      {rows.map(([k, v], i) => (
        <g key={k} opacity={opac[i]}>
          <T x={70} y={55 + i * 55} s={14} f={C.caramel} w={600}>
            {k}
          </T>
          <T x={70} y={77 + i * 55} s={13} f={C.latte} w={600}>
            {v}
          </T>
        </g>
      ))}
      <T x={300} y={300} s={12} f={C.taupe} a="middle" o={preview}>
        next: patience's anchor step gets its own algorithm
      </T>
    </Svg>
  );
}
