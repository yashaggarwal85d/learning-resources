import type { StepCtx } from '../../../../../reels/types';
import { easeOut, lerp, seg } from '../../../../../reels/anim';
import { Bar, C, Draw, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md visual idea): caramel = safe / optimal / the thing to look at;
// cherry/cherryText = the stuck flow, and a rejected (would-cycle) edge; cinnamon (rare) = the
// greedy path that turns out worse, in the two counter-examples. crema/latte/taupe as usual.
//
// Every number drawn is reused or computed truth: 7 and 9 are dsa.max-flow-min-cut's own
// stuck/true-max flow values; the six-vertex graph and its weights are dsa.cut-property-kruskal-s's
// own edge list (examples.py re-verifies Kruskal's own 11-weight, 5-edge result on it); the coin
// and knapsack numbers are this topic's own examples.py (brute-force checked).

type Pt = readonly [number, number];

const ANGLE: Record<string, number> = { A: -90, B: -30, C: 30, D: 90, E: 150, F: 210 };
function hex(cx: number, cy: number, r: number): Record<string, Pt> {
  const pt: Record<string, Pt> = {};
  for (const v of ['A', 'B', 'C', 'D', 'E', 'F']) {
    const a = (ANGLE[v] * Math.PI) / 180;
    pt[v] = [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  }
  return pt;
}

// dsa.cut-property-kruskal-s's own 6-vertex graph (the A-B multi-edge's duplicate, weight 7,
// is left undrawn: it is never a candidate once the lighter A-B(4) has already been rejected).
const UEDGES: [string, string, number][] = [
  ['A', 'B', 4],
  ['A', 'C', 2],
  ['B', 'C', 3],
  ['B', 'D', 5],
  ['C', 'D', 1],
  ['C', 'E', 6],
  ['D', 'E', 2],
  ['D', 'F', 8],
  ['E', 'F', 3],
];
// Kruskal's own acceptance order on that graph (weight ascending, ties by original list order).
const MST_ORDER: [string, string, number][] = [
  ['C', 'D', 1],
  ['A', 'C', 2],
  ['D', 'E', 2],
  ['B', 'C', 3],
  ['E', 'F', 3],
];
// The same run, every edge in order, marked accept/reject by the cycle test -- the graphic
// matroid's own independence check, replayed.
const ALL_SORTED: [string, string, number, boolean][] = [
  ['C', 'D', 1, true],
  ['A', 'C', 2, true],
  ['D', 'E', 2, true],
  ['B', 'C', 3, true],
  ['E', 'F', 3, true],
  ['A', 'B', 4, false],
  ['B', 'D', 5, false],
  ['C', 'E', 6, false],
  ['D', 'F', 8, false],
];

// 1 · Opening. The stuck flow (dsa.max-flow-min-cut's own 7-of-9) beside Kruskal's own tree,
// its five safe edges accepted one at a time.
export function Opening({ t }: StepCtx) {
  const barDraw = easeOut(seg(t, 0.1, 1.0));
  const stuckFlash = easeOut(seg(t, 1.0, 1.3));
  const possibleFade = easeOut(seg(t, 1.5, 2.0));
  const flowNow = lerp(0, 7, barDraw);
  const P = hex(450, 185, 85);
  const settle = easeOut(seg(t, 2.0, 2.4));
  return (
    <Svg label="A network flow stuck at seven units out of nine possible, drawn beside Kruskal's own spanning tree on the same six vertices, which always reaches the optimum" h={340}>
      <T x={150} y={28} s={13} f={C.latte} a="middle">
        the flow, routed greedily
      </T>
      <rect x={60} y={190} width={180} height={18} rx={3} fill={C.cocoa} />
      <rect x={60} y={190} width={Math.max(3, 180 * (flowNow / 9))} height={18} rx={3} fill={C.cherry} />
      <line x1={60 + 180 * (7 / 9)} y1={178} x2={60 + 180 * (7 / 9)} y2={216} stroke={C.cherryText} strokeWidth={1.2} opacity={stuckFlash} />
      <T x={60 + 180 * (7 / 9)} y={236} s={14} f={C.cherryText} a="middle" o={stuckFlash}>
        stuck at 7
      </T>
      <line x1={240} y1={178} x2={240} y2={216} stroke={C.taupe} strokeWidth={1} strokeDasharray="3 3" opacity={possibleFade} />
      <T x={240} y={256} s={13} f={C.taupe} a="middle" o={possibleFade}>
        9 possible
      </T>

      <T x={450} y={28} s={13} f={C.latte} a="middle">
        Kruskal's tree, every edge safe
      </T>
      {UEDGES.map(([u, v], i) => (
        <line key={i} x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]} stroke={C.line} strokeWidth={1} opacity={0.5} />
      ))}
      {MST_ORDER.map(([u, v], i) => (
        <Draw key={i} pts={[P[u], P[v]]} t={t} from={0.3 + i * 0.35} to={0.3 + i * 0.35 + 0.3} stroke={C.caramel} w={2.6} pen={false} />
      ))}
      {Object.entries(P).map(([v, [x, y]]) => (
        <circle key={v} cx={x} cy={y} r={4} fill={C.crema} />
      ))}
      <T x={420} y={310} s={13} f={C.caramel} a="middle" o={settle}>
        reaches 11 —
      </T>
      <T x={420} y={330} s={13} f={C.caramel} a="middle" o={settle}>
        the true optimum
      </T>
    </Svg>
  );
}

// 2 · PredictSafety. The question frame: same habit, one stuck and one always safe.
export function PredictSafety({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.9));
  return (
    <Svg label="What property makes Kruskal's greedy choice always safe, when the flow's greedy choice got stuck?" h={300}>
      <g opacity={l}>
        <rect x={120} y={70} width={150} height={60} fill="none" stroke={C.cherryText} strokeWidth={1.4} />
        <T x={195} y={106} s={16} f={C.cherryText} a="middle">
          stuck
        </T>
        <rect x={330} y={70} width={150} height={60} fill="none" stroke={C.caramel} strokeWidth={1.4} />
        <T x={405} y={106} s={16} f={C.caramel} a="middle">
          always safe
        </T>
      </g>
      <T x={300} y={200} s={14} f={C.crema} a="middle" o={l}>
        same habit — what's the difference?
      </T>
    </Svg>
  );
}

// 3 · ExchangeArgument. A dimmed alternative spanning tree swaps two edges, one at a time, for
// Kruskal's own, ending identical to it (the 3 edges the two trees already share never move).
export function ExchangeArgument({ t }: StepCtx) {
  const P = hex(300, 185, 135);
  const base = easeOut(seg(t, 0, 0.3));
  const swap1Out = 1 - easeOut(seg(t, 0.5, 0.9));
  const swap2Out = 1 - easeOut(seg(t, 1.3, 1.7));
  const final = easeOut(seg(t, 1.9, 2.3));
  const shared: [string, string][] = [
    ['B', 'C'],
    ['D', 'E'],
    ['E', 'F'],
  ];
  return (
    <Svg label="A dimmed alternative spanning tree swaps two of its edges, one at a time, for Kruskal's own, ending identical to Kruskal's tree" h={360}>
      {shared.map(([u, v], i) => (
        <line key={i} x1={P[u][0]} y1={P[u][1]} x2={P[v][0]} y2={P[v][1]} stroke={C.caramel} strokeWidth={2.2} opacity={base} />
      ))}
      <line x1={P.A[0]} y1={P.A[1]} x2={P.B[0]} y2={P.B[1]} stroke={C.taupe} strokeWidth={1.4} strokeDasharray="3 3" opacity={base * swap1Out} />
      <Draw pts={[P.A, P.C]} t={t} from={0.5} to={0.9} stroke={C.caramel} w={2.2} pen={false} />
      <line x1={P.B[0]} y1={P.B[1]} x2={P.D[0]} y2={P.D[1]} stroke={C.taupe} strokeWidth={1.4} strokeDasharray="3 3" opacity={base * swap2Out} />
      <Draw pts={[P.C, P.D]} t={t} from={1.3} to={1.7} stroke={C.caramel} w={2.2} pen={false} />
      {Object.entries(P).map(([v, [x, y]]) => (
        <circle key={v} cx={x} cy={y} r={4} fill={C.crema} />
      ))}
      <T x={300} y={340} s={14} f={C.caramel} a="middle" o={final}>
        identical to Kruskal's own tree — never a worse total
      </T>
    </Svg>
  );
}

// 4 · MatroidDefinition. A ground set, a nested independent-set family, and the three axioms.
export function MatroidDefinition({ t }: StepCtx) {
  const dotsIn = easeOut(seg(t, 0.1, 0.6));
  const blobIn = easeOut(seg(t, 0.7, 1.3));
  const ax1 = easeOut(seg(t, 1.4, 1.7));
  const ax2 = easeOut(seg(t, 1.8, 2.1));
  const ax3 = easeOut(seg(t, 2.2, 2.6));
  const pts: Pt[] = [
    [180, 110],
    [230, 90],
    [280, 120],
    [220, 150],
    [260, 160],
    [320, 100],
  ];
  return (
    <Svg label="A ground set of elements, a nested family of independent subsets, and the three axioms: non-emptiness, heredity, and exchange" h={410}>
      <T x={300} y={28} s={13} f={C.latte} a="middle">
        ground set
      </T>
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={5} fill={C.crema} opacity={dotsIn} />
      ))}
      <ellipse cx={240} cy={125} rx={110} ry={70} fill="none" stroke={C.caramel} strokeWidth={1.6} opacity={blobIn} />
      <T x={240} y={222} s={13} f={C.caramel} a="middle" o={blobIn}>
        independent sets
      </T>
      <g opacity={ax1}>
        <T x={60} y={262} s={14} f={C.crema}>
          non-empty —
        </T>
        <T x={60} y={284} s={14} f={C.crema}>
          the empty set counts
        </T>
      </g>
      <g opacity={ax2}>
        <T x={60} y={312} s={14} f={C.crema}>
          heredity — shrink one,
        </T>
        <T x={60} y={334} s={14} f={C.crema}>
          stay independent
        </T>
      </g>
      <g opacity={ax3}>
        <T x={60} y={362} s={14} f={C.caramel} w={600}>
          exchange — a smaller one
        </T>
        <T x={60} y={384} s={14} f={C.caramel} w={600}>
          can borrow from a bigger one
        </T>
      </g>
    </Svg>
  );
}

// 5 · GraphicMatroid. Kruskal's own cycle test, replayed edge by edge in weight order.
export function GraphicMatroid({ t }: StepCtx) {
  const P = hex(300, 170, 140);
  const beat = 0.35;
  return (
    <Svg label="Kruskal's own cycle test, replayed edge by edge in weight order: accept if no cycle, reject if one, exactly the graphic matroid's independence check" h={380}>
      {ALL_SORTED.map(([u, v, , ok], i) => {
        const start = 0.2 + i * beat;
        const k = easeOut(seg(t, start, start + beat * 0.8));
        const settle = ok ? 1 : lerp(1, 0.3, easeOut(seg(t, start + beat * 0.8, start + beat * 1.6)));
        if (k <= 0) return null;
        return (
          <line
            key={i}
            x1={P[u][0]}
            y1={P[u][1]}
            x2={P[v][0]}
            y2={P[v][1]}
            stroke={ok ? C.caramel : C.cherryText}
            strokeWidth={ok ? 2.6 : 1.6}
            opacity={k * settle}
          />
        );
      })}
      {Object.entries(P).map(([v, [x, y]]) => (
        <circle key={v} cx={x} cy={y} r={5} fill={C.crema} />
      ))}
      <T x={300} y={345} s={14} f={C.crema} a="middle">
        accept if no cycle, reject if one — the independence test
      </T>
    </Svg>
  );
}

// 6 · GreedyMatroidTheorem. The general rule, with Kruskal named as one instance of it.
export function GreedyMatroidTheorem({ t }: StepCtx) {
  const l1 = easeOut(seg(t, 0.1, 0.6));
  const l2 = easeOut(seg(t, 0.8, 1.3));
  const l3 = easeOut(seg(t, 1.5, 2.0));
  return (
    <Svg label="The general rule: sort by weight, keep what stays independent. Kruskal's own run is one instance of it, on the graphic matroid" h={320}>
      <rect x={90} y={50} width={420} height={70} rx={6} fill="none" stroke={C.caramel} strokeWidth={1.6} opacity={l1} />
      <T x={300} y={82} s={15} f={C.caramel} a="middle" w={600} o={l1}>
        sort by weight, keep what stays independent
      </T>
      <T x={300} y={104} s={12} f={C.latte} a="middle" o={l1}>
        optimal on any matroid, any weight function
      </T>
      <g opacity={l2}>
        <T x={120} y={180} s={13} f={C.crema}>
          graphic matroid
        </T>
        <T x={120} y={202} s={12} f={C.latte}>
          + ascending weight order
        </T>
      </g>
      <Draw pts={[[280, 190], [380, 190]]} t={t} from={0.9} to={1.2} stroke={C.taupe} w={2} />
      <g opacity={l3}>
        <T x={400} y={180} s={13} f={C.caramel}>
          = Kruskal's algorithm
        </T>
        <T x={400} y={202} s={12} f={C.latte}>
          no separate proof needed
        </T>
      </g>
    </Svg>
  );
}

// 7 · PredictCoin. The question frame: coins {4, 3, 1}.
export function PredictCoin({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  const coins = [4, 3, 1];
  return (
    <Svg label="A cashier always takes the biggest coin that still fits. Is that guaranteed optimal for every coin system?" h={300}>
      <g opacity={l}>
        {coins.map((c, i) => (
          <g key={i}>
            <circle cx={200 + i * 90} cy={110} r={28} fill="none" stroke={C.crema} strokeWidth={1.6} />
            <T x={200 + i * 90} y={116} s={16} f={C.crema} a="middle">
              {c}
            </T>
          </g>
        ))}
      </g>
      <T x={300} y={200} s={14} f={C.crema} a="middle" o={l}>
        always safe, like Kruskal — or not?
      </T>
    </Svg>
  );
}

// 8 · CoinCounterexample. Greedy's 4+1+1 against the optimal 3+3.
export function CoinCounterexample({ t }: StepCtx) {
  const g1 = easeOut(seg(t, 0.1, 0.5));
  const g2 = easeOut(seg(t, 0.6, 1.0));
  const g3 = easeOut(seg(t, 1.1, 1.5));
  const o1 = easeOut(seg(t, 0.3, 0.7));
  const o2 = easeOut(seg(t, 0.8, 1.2));
  const compare = easeOut(seg(t, 1.7, 2.1));
  const coin = (x: number, y: number, v: number, k: number, color: string) => (
    <g opacity={k}>
      <rect x={x} y={y} width={40} height={40} rx={6} fill="none" stroke={color} strokeWidth={1.6} />
      <T x={x + 20} y={y + 26} s={15} f={color} a="middle">
        {v}
      </T>
    </g>
  );
  return (
    <Svg label="Greedy takes four, one, one for six cents: three coins. Three plus three pays the same six cents in two coins" h={340}>
      <T x={150} y={40} s={13} f={C.cinnamon} a="middle">
        greedy
      </T>
      {coin(70, 60, 4, g1, C.cinnamon)}
      {coin(120, 60, 1, g2, C.cinnamon)}
      {coin(170, 60, 1, g3, C.cinnamon)}
      <T x={150} y={130} s={14} f={C.cinnamon} a="middle" o={g3}>
        3 coins
      </T>
      <T x={450} y={40} s={13} f={C.caramel} a="middle">
        optimal
      </T>
      {coin(400, 60, 3, o1, C.caramel)}
      {coin(450, 60, 3, o2, C.caramel)}
      <T x={425} y={130} s={14} f={C.caramel} a="middle" o={o2}>
        2 coins
      </T>
      <T x={300} y={220} s={16} f={C.crema} a="middle" o={compare}>
        same six cents, one fewer coin
      </T>
    </Svg>
  );
}

// 9 · KnapsackCounterexample. The best-ratio item alone (30) against skipping it (42).
export function KnapsackCounterexample({ t }: StepCtx) {
  const ratioIn = easeOut(seg(t, 0.1, 0.6));
  const greedyFill = easeOut(seg(t, 0.8, 1.3));
  const optFill = easeOut(seg(t, 1.5, 2.1));
  const items = [
    { name: 'A', w: 6, v: 30 },
    { name: 'B', w: 5, v: 21 },
    { name: 'C', w: 5, v: 21 },
  ];
  return (
    <Svg label="Capacity ten. Item A alone is worth thirty. Skipping A for B and C together is worth forty-two" h={340}>
      <T x={300} y={30} s={13} f={C.latte} a="middle">
        capacity 10, by value per weight: A 5.0, B 4.2, C 4.2
      </T>
      <g opacity={ratioIn}>
        {items.map((it, i) => (
          <T key={it.name} x={100 + i * 190} y={70} s={14} f={C.crema} a="middle">
            {it.name}: w{it.w} v{it.v}
          </T>
        ))}
      </g>
      <T x={150} y={140} s={13} f={C.cinnamon} a="middle" o={greedyFill}>
        greedy
      </T>
      <Bar x={60} y={160} w={180 * 0.6 * greedyFill} h={18} full={180} fill={C.cinnamon} />
      <T x={150} y={200} s={15} f={C.cinnamon} a="middle" o={greedyFill}>
        30
      </T>
      <T x={450} y={140} s={13} f={C.caramel} a="middle" o={optFill}>
        optimal
      </T>
      <Bar x={360} y={160} w={180 * optFill} h={18} full={180} fill={C.caramel} />
      <T x={450} y={200} s={15} f={C.caramel} a="middle" o={optFill}>
        42
      </T>
    </Svg>
  );
}

// 10 · Recap. The three cases, side by side, closing on the one-check idea.
export function Recap({ t }: StepCtx) {
  const l1 = easeOut(seg(t, 0.1, 0.5));
  const l2 = easeOut(seg(t, 0.6, 1.0));
  const l3 = easeOut(seg(t, 1.1, 1.5));
  const hand = easeOut(seg(t, 1.8, 2.3));
  return (
    <Svg label="Kruskal: matroid, always safe. Coins and knapsack: no matroid, greedy fails. One check certifies greedy forever" h={360}>
      <g opacity={l1}>
        <T x={100} y={60} s={14} f={C.caramel} a="middle">
          Kruskal
        </T>
        <T x={100} y={84} s={12} f={C.latte} a="middle">
          matroid — always safe
        </T>
      </g>
      <g opacity={l2}>
        <T x={300} y={60} s={14} f={C.cinnamon} a="middle">
          coins
        </T>
        <T x={300} y={84} s={12} f={C.latte} a="middle">
          no matroid — fails
        </T>
      </g>
      <g opacity={l3}>
        <T x={500} y={60} s={14} f={C.cinnamon} a="middle">
          knapsack
        </T>
        <T x={500} y={84} s={12} f={C.latte} a="middle">
          no matroid — fails
        </T>
      </g>
      <T x={300} y={180} s={16} f={C.crema} a="middle" w={600} o={hand}>
        one check certifies greedy forever
      </T>
    </Svg>
  );
}
