import type { StepCtx } from '../../../../../reels/types';
import { easeOut, lerp, seg } from '../../../../../reels/anim';
import { Bar, C, Draw, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md visual idea): caramel = the Huffman-built cost / the thing to
// look at; cherryText = the fixed-length cost it beats; cinnamon (rare) = the tree-built
// codeword, crossed out once the canonical code replaces it. crema/latte/taupe as usual.
//
// Every number drawn is this topic's own running example, independently built and verified
// in examples.py: 8 symbols A..H with frequencies 50,20,10,8,5,4,2,1 (sum 100); the Huffman
// tree's merge order (H+G, +F, E+, D+C, +, B+, A+) and its lengths/codewords; the fixed cost
// (300) against the Huffman cost (220); the canonical DEFLATE-style codewords from the same
// lengths; the zstd-style weights of the same lengths.

type Pt = readonly [number, number];

const SYMS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const;
const FREQ: Record<string, number> = { A: 50, B: 20, C: 10, D: 8, E: 5, F: 4, G: 2, H: 1 };
const LEN: Record<string, number> = { A: 1, B: 2, C: 4, D: 4, E: 4, F: 5, G: 6, H: 6 };
const WORD: Record<string, string> = { A: '0', B: '10', C: '1111', D: '1110', E: '1100', F: '11011', G: '110101', H: '110100' };
const CANON: Record<string, string> = { A: '0', B: '10', C: '1100', D: '1101', E: '1110', F: '11110', G: '111110', H: '111111' };
// A schematic layout of the real merge tree (not to scale): each leaf's x position, and each
// merge's node (label, x, y, children). Levels rise (smaller y) as merges stack toward the root.
const LEAF_X: Record<string, number> = { A: 60, B: 130, C: 200, D: 270, E: 340, F: 410, G: 480, H: 550 };
const LEAF_Y = 300;
type MergeNode = { label: string; x: number; y: number; children: [string, string] };
const MERGES: MergeNode[] = [
  { label: 'm1', x: 515, y: 255, children: ['H', 'G'] },
  { label: 'm2', x: 462, y: 210, children: ['m1', 'F'] },
  { label: 'm3', x: 401, y: 165, children: ['E', 'm2'] },
  { label: 'm4', x: 235, y: 255, children: ['D', 'C'] },
  { label: 'm5', x: 318, y: 120, children: ['m3', 'm4'] },
  { label: 'm6', x: 224, y: 75, children: ['B', 'm5'] },
  { label: 'root', x: 142, y: 30, children: ['A', 'm6'] },
];
const NODE_X: Record<string, number> = { ...LEAF_X, ...Object.fromEntries(MERGES.map((m) => [m.label, m.x])) };
const NODE_Y: Record<string, number> = { ...Object.fromEntries(SYMS.map((s) => [s, LEAF_Y])), ...Object.fromEntries(MERGES.map((m) => [m.label, m.y])) };
const NODE_W: Record<string, number> = { ...FREQ, m1: 3, m2: 7, m3: 12, m4: 18, m5: 30, m6: 50, root: 100 };
// A line between two node centres, pulled back by each end's own circle radius, so it meets the
// circle's edge instead of crossing straight through the weight label drawn at its centre.
function edgeToEdge(p1: Pt, r1: number, p2: Pt, r2: number): [Pt, Pt] {
  const dx = p2[0] - p1[0], dy = p2[1] - p1[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  return [
    [p1[0] + ux * r1, p1[1] + uy * r1],
    [p2[0] - ux * r2, p2[1] - uy * r2],
  ];
}

// 1 · Opening. The eight frequency bars, and two cost meters: fixed (300, filled) against the
// greedy merge rule's own cost (220, revealed last, unexplained).
export function Opening({ t }: StepCtx) {
  const barsIn = easeOut(seg(t, 0.1, 1.0));
  const fixedIn = easeOut(seg(t, 1.1, 1.5));
  const mysteryIn = easeOut(seg(t, 1.7, 2.3));
  const gap = easeOut(seg(t, 2.3, 2.7));
  return (
    <Svg label="Eight symbols by frequency; a fixed code costing 300 bits beside a greedy merge rule costing 220" h={360}>
      <T x={300} y={26} s={14} f={C.latte} a="middle">
        eight symbols, by frequency
      </T>
      {SYMS.map((s, i) => {
        const h = (FREQ[s] / 50) * 100;
        const x = LEAF_X[s];
        return (
          <g key={s} opacity={barsIn}>
            <rect x={x - 16} y={160 - h} width={32} height={h} fill={C.cocoa} stroke={C.crema} strokeWidth={1} />
            <T x={x} y={178} s={14} f={C.crema} a="middle">
              {s}
            </T>
          </g>
        );
      })}
      <T x={150} y={220} s={14} f={C.cherryText} a="middle" o={fixedIn}>
        fixed, 3 bits every time
      </T>
      <Bar x={60} y={236} w={180 * fixedIn} h={16} full={180} fill={C.cherryText} />
      <T x={150} y={272} s={16} f={C.cherryText} a="middle" o={fixedIn}>
        300
      </T>
      <T x={450} y={220} s={14} f={C.caramel} a="middle" o={mysteryIn}>
        merge the two lightest, first
      </T>
      <Bar x={360} y={236} w={180 * (220 / 300) * mysteryIn} h={16} full={180} fill={C.caramel} />
      <T x={450} y={272} s={16} f={C.caramel} a="middle" o={mysteryIn}>
        220
      </T>
      <T x={300} y={330} s={14} f={C.crema} a="middle" o={gap}>
        same eight symbols, two costs
      </T>
    </Svg>
  );
}

// 2 · PredictMatroid. The question frame: does last topic's matroid theorem reach this rule?
export function PredictMatroid({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.9));
  return (
    <Svg label="Last topic's matroid theorem certified every matroid-shaped greedy rule at once. Does merging the two lightest trees fit it too?" h={300}>
      <g opacity={l}>
        <rect x={120} y={70} width={150} height={60} fill="none" stroke={C.caramel} strokeWidth={1.4} />
        <T x={195} y={100} s={14} f={C.caramel} a="middle">
          matroid
        </T>
        <T x={195} y={118} s={12} f={C.latte} a="middle">
          grows one set
        </T>
        <rect x={330} y={70} width={150} height={60} fill="none" stroke={C.crema} strokeWidth={1.4} />
        <T x={405} y={100} s={14} f={C.crema} a="middle">
          merge trees
        </T>
        <T x={405} y={118} s={12} f={C.latte} a="middle">
          shrinks a forest
        </T>
      </g>
      <T x={300} y={200} s={14} f={C.crema} a="middle" o={l}>
        one theorem — does it reach both?
      </T>
    </Svg>
  );
}

// 3 · BuildTree. The real merge order, seven beats, each pulling the two lightest nodes
// together under a new weight and dropping the result back into the pool.
export function BuildTree({ t }: StepCtx) {
  const beat = 0.68;
  return (
    <Svg label="Seven merges: the two lightest nodes combine each time, until one tree of weight 100 remains" h={340}>
      {SYMS.map((s) => (
        <g key={s} opacity={easeOut(seg(t, 0, 0.3))}>
          <circle cx={LEAF_X[s]} cy={LEAF_Y} r={14} fill={C.cocoa} stroke={C.crema} strokeWidth={1} />
          <T x={LEAF_X[s]} y={LEAF_Y + 4} s={13} f={C.crema} a="middle">
            {s}
          </T>
          <T x={LEAF_X[s]} y={LEAF_Y + 28} s={13} f={C.latte} a="middle">
            {FREQ[s]}
          </T>
        </g>
      ))}
      {MERGES.map((m, i) => {
        const start = 0.4 + i * beat;
        const k = easeOut(seg(t, start, start + beat * 0.7));
        if (k <= 0) return null;
        const [c1, c2] = m.children;
        const r1 = c1 in FREQ ? 14 : 13;
        const r2 = c2 in FREQ ? 14 : 13;
        return (
          <g key={m.label}>
            <Draw pts={edgeToEdge([NODE_X[c1], NODE_Y[c1]], r1, [m.x, m.y], 13)} t={t} from={start} to={start + beat * 0.6} stroke={C.caramel} w={1.8} pen={false} />
            <Draw pts={edgeToEdge([NODE_X[c2], NODE_Y[c2]], r2, [m.x, m.y], 13)} t={t} from={start} to={start + beat * 0.6} stroke={C.caramel} w={1.8} pen={false} />
            <circle cx={m.x} cy={m.y} r={13} fill={C.roast} stroke={C.caramel} strokeWidth={1.4} opacity={k} />
            <T x={m.x} y={m.y + 4} s={13} f={C.caramel} a="middle" o={k}>
              {m.label === 'root' ? NODE_W.root : NODE_W[m.label]}
            </T>
          </g>
        );
      })}
    </Svg>
  );
}

// 4 · ReadCodewords. Walk root to leaf for A (1 bit) and H (6 bits); the running total climbs to 220.
export function ReadCodewords({ t }: StepCtx) {
  const treeIn = easeOut(seg(t, 0, 0.3));
  const pathA = easeOut(seg(t, 0.4, 0.9));
  const pathH = easeOut(seg(t, 1.1, 1.9));
  const total = easeOut(seg(t, 2.1, 2.7));
  const pathTo = (sym: string, levels: string[]) => {
    const pts: Pt[] = [[NODE_X.root, NODE_Y.root], ...levels.map((l): Pt => [NODE_X[l], NODE_Y[l]]), [NODE_X[sym], NODE_Y[sym]]];
    return pts;
  };
  return (
    <Svg label="A's one-edge path reads as a 1-bit code; H's six-edge path reads as a 6-bit code; the running total reaches 220" h={340}>
      <g opacity={treeIn}>
        {MERGES.map((m) =>
          m.children.map((c, j) => <line key={m.label + c} x1={NODE_X[c]} y1={NODE_Y[c]} x2={m.x} y2={m.y} stroke={C.mocha} strokeWidth={1} />),
        )}
        {SYMS.map((s) => (
          <circle key={s} cx={LEAF_X[s]} cy={LEAF_Y} r={5} fill={C.crema} />
        ))}
      </g>
      <Draw pts={pathTo('A', [])} t={t} from={0.4} to={0.9} stroke={C.caramel} w={2.4} pen={false} />
      <T x={NODE_X.A} y={LEAF_Y + 24} s={12} f={C.caramel} a="middle" o={pathA}>
        1 bit
      </T>
      <Draw pts={pathTo('H', ['m6', 'm5', 'm3', 'm2', 'm1'])} t={t} from={1.1} to={1.9} stroke={C.cherryText} w={2.4} pen={false} />
      <T x={NODE_X.H} y={LEAF_Y + 24} s={12} f={C.cherryText} a="middle" o={pathH}>
        6 bits
      </T>
      <T x={300} y={30} s={13} f={C.latte} a="middle">
        root to leaf, one bit per edge
      </T>
      <Bar x={160} y={300} w={280 * (220 / 300) * total} h={16} full={280} fill={C.caramel} />
      <T x={300} y={330} s={15} f={C.caramel} a="middle" o={total}>
        220 bits — 80 under the fixed 300
      </T>
    </Svg>
  );
}

// 5 · FullTreeLemma. A one-child node shortcut away; cost only drops.
export function FullTreeLemma({ t }: StepCtx) {
  const before = easeOut(seg(t, 0.1, 0.5));
  const shortcut = easeOut(seg(t, 0.8, 1.4));
  const after = easeOut(seg(t, 1.6, 2.0));
  return (
    <Svg label="A node with a single child is shortcut away; every leaf below it gets one level shallower, so cost only drops" h={320}>
      <g opacity={before}>
        <circle cx={300} cy={70} r={10} fill="none" stroke={C.latte} strokeWidth={1.4} />
        <line x1={300} y1={80} x2={300} y2={130} stroke={C.latte} strokeWidth={1.4} opacity={1 - shortcut} />
        <circle cx={300} cy={140} r={10} fill="none" stroke={C.latte} strokeWidth={1.4} opacity={1 - shortcut} />
        <T x={300} y={145} s={13} f={C.latte} a="middle" o={1 - shortcut}>
          one child
        </T>
        <line x1={300} y1={lerp(140, 80, shortcut)} x2={260} y2={210} stroke={C.caramel} strokeWidth={1.6} />
        <line x1={300} y1={lerp(140, 80, shortcut)} x2={340} y2={210} stroke={C.caramel} strokeWidth={1.6} />
        <circle cx={260} cy={210} r={9} fill={C.cocoa} stroke={C.caramel} strokeWidth={1.2} />
        <circle cx={340} cy={210} r={9} fill={C.cocoa} stroke={C.caramel} strokeWidth={1.2} />
      </g>
      <T x={300} y={260} s={14} f={C.caramel} a="middle" o={after}>
        shortcut: every path below gets shorter, never longer
      </T>
    </Svg>
  );
}

// 6 · ExchangeIntoSiblings. Swap a least-frequent symbol into a deepest, sibling slot.
export function ExchangeIntoSiblings({ t }: StepCtx) {
  const base = easeOut(seg(t, 0.1, 0.5));
  const swapOut = 1 - easeOut(seg(t, 0.8, 1.3));
  const swapIn = easeOut(seg(t, 0.8, 1.3));
  const label = easeOut(seg(t, 1.6, 2.1));
  return (
    <Svg label="H swaps into the deepest sibling slot that alpha held; the swap can't raise cost since alpha's frequency is at least H's own" h={320}>
      <T x={300} y={26} s={13} f={C.latte} a="middle">
        deepest, sibling slots
      </T>
      <circle cx={220} cy={80} r={10} fill="none" stroke={C.taupe} strokeWidth={1.3} opacity={base * (1 - swapIn)} />
      <T x={220} y={65} s={13} f={C.taupe} a="middle" o={base * (1 - swapIn)}>
        alpha's old slot
      </T>
      <g opacity={base * swapOut}>
        <circle cx={380} cy={220} r={11} fill={C.cocoa} stroke={C.taupe} strokeWidth={1.3} />
        <T x={380} y={224} s={13} f={C.taupe} a="middle">
          α
        </T>
        <circle cx={220} cy={220} r={11} fill={C.cocoa} stroke={C.caramel} strokeWidth={1.3} />
        <T x={220} y={224} s={13} f={C.caramel} a="middle">
          H
        </T>
      </g>
      <Draw pts={[[220, 209], [220, 90]]} t={t} from={0.8} to={1.3} stroke={C.caramel} w={2} />
      <Draw pts={[[369, 220], [231, 220]]} t={t} from={0.8} to={1.3} stroke={C.taupe} w={1.6} />
      <g opacity={swapIn}>
        <circle cx={220} cy={80} r={11} fill={C.cocoa} stroke={C.caramel} strokeWidth={1.4} />
        <T x={220} y={84} s={13} f={C.caramel} a="middle">
          H
        </T>
        <circle cx={220} cy={220} r={11} fill={C.cocoa} stroke={C.taupe} strokeWidth={1.3} />
        <T x={220} y={224} s={13} f={C.taupe} a="middle">
          α
        </T>
      </g>
      <T x={300} y={280} s={13} f={C.crema} a="middle" o={label}>
        alpha's frequency can only be at least H's — the swap can't cost more
      </T>
    </Svg>
  );
}

// 7 · PredictInduction. The question frame: does repeating the sibling trick build an optimal tree?
export function PredictInduction({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.9));
  return (
    <Svg label="Merge the two least-frequent into one combined symbol, solve the smaller problem the same way — does that build an optimal tree overall?" h={300}>
      <g opacity={l}>
        <circle cx={220} cy={110} r={11} fill="none" stroke={C.crema} strokeWidth={1.4} />
        <T x={220} y={114} s={12} f={C.crema} a="middle">
          two least-frequent
        </T>
        <T x={340} y={114} s={16} f={C.caramel} a="middle">
          →
        </T>
        <circle cx={420} cy={110} r={13} fill="none" stroke={C.caramel} strokeWidth={1.4} />
        <T x={420} y={114} s={12} f={C.caramel} a="middle">
          one symbol
        </T>
      </g>
      <T x={300} y={200} s={14} f={C.crema} a="middle" o={l}>
        repeat the trick — optimal overall?
      </T>
    </Svg>
  );
}

// 8 · InductiveOptimality. The two least-frequent collapse into one combined symbol; the
// smaller problem's own optimal tree expands back, each depth growing by exactly one.
export function InductiveOptimality({ t }: StepCtx) {
  const collapse = easeOut(seg(t, 0.1, 0.7));
  const smaller = easeOut(seg(t, 0.9, 1.4));
  const expand = easeOut(seg(t, 1.7, 2.3));
  return (
    <Svg label="The two least-frequent symbols collapse into one combined symbol; the smaller problem's own optimal tree expands back, one level deeper" h={320}>
      <g opacity={1 - collapse}>
        <circle cx={240} cy={70} r={10} fill={C.cocoa} stroke={C.crema} strokeWidth={1.2} />
        <T x={240} y={74} s={13} f={C.crema} a="middle">
          G
        </T>
        <circle cx={300} cy={70} r={10} fill={C.cocoa} stroke={C.crema} strokeWidth={1.2} />
        <T x={300} y={74} s={13} f={C.crema} a="middle">
          H
        </T>
      </g>
      <circle cx={270} cy={70} r={12} fill={C.cocoa} stroke={C.caramel} strokeWidth={1.4} opacity={collapse} />
      <T x={270} y={74} s={13} f={C.caramel} a="middle" o={collapse}>
        GH
      </T>
      <T x={270} y={110} s={12} f={C.latte} a="middle" o={smaller}>
        smaller problem, solved the same way
      </T>
      <Draw pts={[[270, 82], [270, 150]]} t={t} from={0.9} to={1.4} stroke={C.taupe} w={1.6} dash="3 3" />
      <g opacity={expand}>
        <circle cx={240} cy={220} r={10} fill={C.cocoa} stroke={C.caramel} strokeWidth={1.4} />
        <T x={240} y={224} s={13} f={C.caramel} a="middle">
          G
        </T>
        <circle cx={300} cy={220} r={10} fill={C.cocoa} stroke={C.caramel} strokeWidth={1.4} />
        <T x={300} y={224} s={13} f={C.caramel} a="middle">
          H
        </T>
        <line x1={270} y1={160} x2={240} y2={210} stroke={C.caramel} strokeWidth={1.4} />
        <line x1={270} y1={160} x2={300} y2={210} stroke={C.caramel} strokeWidth={1.4} />
      </g>
      <T x={270} y={270} s={13} f={C.crema} a="middle" o={expand}>
        expand back: one level deeper, cost adds exactly their frequency
      </T>
    </Svg>
  );
}

// 9 · CanonicalCodes. The eight lengths, sorted, stamped into consecutive canonical codewords.
export function CanonicalCodes({ t }: StepCtx) {
  const order = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const sortIn = easeOut(seg(t, 0.1, 0.7));
  const stamp = (i: number) => easeOut(seg(t, 0.9 + i * 0.18, 0.9 + i * 0.18 + 0.3));
  return (
    <Svg label="The eight code lengths alone, sorted by length then symbol order, are stamped into consecutive canonical codewords" h={300}>
      <T x={300} y={26} s={13} f={C.latte} a="middle">
        lengths, sorted, stamped consecutively
      </T>
      {order.map((s, i) => {
        const x = 40 + i * 75;
        const k = stamp(i);
        return (
          <g key={s} opacity={sortIn}>
            <T x={x} y={70} s={13} f={C.crema} a="middle">
              {s}
            </T>
            <T x={x} y={96} s={12} f={C.latte} a="middle">
              {LEN[s]}
            </T>
            <T x={x} y={150} s={13} f={C.caramel} a="middle" o={k}>
              {CANON[s]}
            </T>
          </g>
        );
      })}
      <T x={300} y={210} s={14} f={C.caramel} a="middle" o={stamp(7)}>
        same lengths, same 220 bits
      </T>
      <T x={300} y={236} s={14} f={C.caramel} a="middle" o={stamp(7)}>
        no tree sent
      </T>
    </Svg>
  );
}

// 10 · Recap. The build, the proof, and the canonical trick, side by side one last time.
export function Recap({ t }: StepCtx) {
  const l1 = easeOut(seg(t, 0.1, 0.5));
  const l2 = easeOut(seg(t, 0.6, 1.0));
  const l3 = easeOut(seg(t, 1.1, 1.5));
  const hand = easeOut(seg(t, 1.8, 2.3));
  return (
    <Svg label="The build (220 against 300), the exchange-and-induction proof, and the lengths-only canonical code, one last time" h={340}>
      <g opacity={l1}>
        <T x={100} y={60} s={14} f={C.caramel} a="middle">
          build
        </T>
        <T x={100} y={84} s={12} f={C.latte} a="middle">
          220 v. 300
        </T>
      </g>
      <g opacity={l2}>
        <T x={300} y={60} s={14} f={C.caramel} a="middle">
          proof
        </T>
        <T x={300} y={84} s={12} f={C.latte} a="middle">
          exchange, induct
        </T>
      </g>
      <g opacity={l3}>
        <T x={500} y={60} s={14} f={C.caramel} a="middle">
          ship
        </T>
        <T x={500} y={84} s={12} f={C.latte} a="middle">
          lengths only
        </T>
      </g>
      <T x={300} y={180} s={16} f={C.crema} a="middle" w={600} o={hand}>
        one rule, a real proof, still running today
      </T>
    </Svg>
  );
}
