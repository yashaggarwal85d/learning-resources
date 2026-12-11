import type { StepCtx } from '../../../../../reels/types';
import { seg, easeOut } from '../../../../../reels/anim';
import { C, Svg, T, Draw, Plot, Reticle } from '../../../../../reels/kit';

// Colour grammar (this chapter's CHAPTER.md): crema = the stream/sketch structure; latte = secondary labels;
// taupe = forgotten/not-yet-reached; caramel (focus) = the thing being answered right now; cinnamon = the
// alternative/harder case (turnstile, overlap); cherry/cherryText = the gap/error made visible.
// Every number drawn here is examples.py's own: 2**20 = 1,048,576 and its 20-bit pigeonhole floor (step 7);
// the disjoint (F0=8) vs one-overlap (F0=7) gap of exactly 1 (step 8).

const box = (x: number, y: number, w: number, h: number, stroke: string = C.crema) => (
  <rect x={x} y={y} width={w} height={h} rx={6} fill="none" stroke={stroke} strokeWidth={1.5} />
);

export function ExactCountHook({ t }: StepCtx) {
  const n = 14;
  const pts: [number, number][] = Array.from({ length: n }, (_, i) => [70 + i * 32, 140 - (i % 5) * 4]);
  return (
    <Svg label="A log of events scrolling past, with an exact counter climbing beside a small memory box.">
      <T x={300} y={40} s={15} a="middle" f={C.latte}>distinct visitors today</T>
      <Draw pts={[[50, 160], [500, 160]]} t={t} from={0} to={0.1} stroke={C.mocha} w={1.5} pen={false} />
      <Plot pts={pts} t={t} start={0.2} beat={0.14} r={4} fill={C.crema} />
      {box(520, 100, 60, 40, C.caramel)}
      <T x={550} y={95} s={12} a="middle" f={C.caramel}>budget</T>
      <T x={550} y={125} s={12} a="middle" f={C.caramel}>bits</T>
      <Reticle x={550} y={120} w={70} h={48} t={t} at={1.1} />
      <T x={300} y={220} s={14} a="middle" f={C.taupe}>a million events, a few hundred bits</T>
    </Svg>
  );
}

export function CashRegisterVsTurnstile({ t }: StepCtx) {
  const icons = (xs: number[], neg: boolean[]) => xs.map((x, i) => (
    <T key={i} x={x} y={100} s={16} a="middle" f={neg[i] ? C.cherryText : C.crema}>{neg[i] ? '-' : '+'}</T>
  ));
  const topX = [90, 130, 170, 210, 250, 290];
  const botX = [90, 130, 170, 210, 250, 290];
  const topNeg = [false, false, false, false, false, false];
  const botNeg = [false, true, false, false, true, false];
  return (
    <Svg label="Two strips: one all additions (cash register), one with additions and removals (turnstile).">
      <T x={300} y={50} s={14} a="middle" f={C.crema}>cash register: page views</T>
      <Draw pts={[[60, 80], [340, 80]]} t={t} from={0} to={0.3} stroke={C.mocha} w={1.5} pen={false} />
      <Plot pts={topX.map((x) => [x, 80] as [number, number])} t={t} start={0.3} beat={0.12} r={3} fill={C.crema} labels={undefined} />
      {icons(topX, topNeg)}
      <T x={300} y={170} s={14} a="middle" f={C.cinnamon}>turnstile: items in a cart</T>
      <Draw pts={[[60, 200], [340, 200]]} t={t} from={0.6} to={0.9} stroke={C.mocha} w={1.5} pen={false} />
      <Plot pts={botX.map((x) => [x, 200] as [number, number])} t={t} start={0.9} beat={0.12} r={3} fill={C.cinnamon} />
      {icons(botX.map((x) => x), botNeg)}
      <T x={480} y={80} s={13} a="start" f={C.latte}>A[j] only rises</T>
      <T x={480} y={200} s={13} a="start" f={C.latte}>A[j] rises and falls</T>
    </Svg>
  );
}

export function SpaceAsResource({ t }: StepCtx) {
  const k = easeOut(seg(t, 0.2, 1.2));
  return (
    <Svg label="A real memory box in bits beside a much taller ghost box showing the cost of storing every id.">
      <rect x={380} y={200 - 180 * k} width={70} height={180 * k} fill="none" stroke={C.taupe} strokeDasharray="4 4" opacity={0.6} />
      <T x={415} y={210} s={12} a="middle" f={C.taupe}>store every id</T>
      {box(460, 150, 60, 50, C.caramel)}
      <T x={490} y={145} s={12} a="middle" f={C.caramel}>bits</T>
      <Draw pts={[[460, 200], [460, 30]]} t={t} from={0} to={0.15} stroke={C.mocha} w={1} pen={false} />
      {[0, 50, 100, 150].map((y) => (
        <T key={y} x={450} y={200 - y} s={10} a="end" f={C.latte}>{y}</T>
      ))}
      <T x={300} y={260} s={14} a="middle" f={C.crema}>every structure in this chapter measured in bits, not items</T>
    </Svg>
  );
}

export function DisjointnessSetup({ t }: StepCtx) {
  const grid = (ox: number, lit: number[], color: string) => Array.from({ length: 9 }, (_, i) => (
    <rect key={i} x={ox + (i % 3) * 22} y={60 + Math.floor(i / 3) * 22} width={18} height={18}
      fill={lit.includes(i) ? color : C.cocoa} opacity={lit.includes(i) ? easeOut(seg(t, 0.2 + i * 0.05, 0.2 + i * 0.05 + 0.3)) : 1} />
  ));
  return (
    <Svg label="Alice and Bob each hold a lit grid of items; a dotted line between them asks whether the sets intersect.">
      <T x={120} y={40} s={14} a="middle" f={C.crema}>Alice: x</T>
      {grid(60, [0, 2, 5, 7], C.crema)}
      <T x={460} y={40} s={14} a="middle" f={C.cinnamon}>Bob: y</T>
      {grid(400, [1, 3, 6, 8], C.cinnamon)}
      <Draw pts={[[200, 110], [400, 110]]} t={t} from={0.8} to={1.2} stroke={C.latte} dash="4 4" pen={false} />
      <T x={300} y={95} s={16} a="middle" f={C.caramel} o={easeOut(seg(t, 1.2, 1.5))}>share anything?</T>
    </Svg>
  );
}

export function AlgorithmToProtocol({ t }: StepCtx) {
  return (
    <Svg label="The memory box slides from Alice's grid to Bob's, as a baton, carrying the algorithm's state.">
      {box(60, 60, 140, 60, C.crema)}
      <T x={130} y={95} s={13} a="middle" f={C.crema}>Alice feeds x</T>
      {box(400, 60, 140, 60, C.cinnamon)}
      <T x={470} y={95} s={13} a="middle" f={C.cinnamon}>Bob feeds y</T>
      <Draw pts={[[200, 90], [400, 90]]} t={t} from={0.3} to={1.0} stroke={C.caramel} w={3} />
      <T x={300} y={75} s={12} a="middle" f={C.caramel} o={easeOut(seg(t, 0.3, 0.5))}>s-bit baton</T>
      <T x={300} y={180} s={14} a="middle" f={C.latte}>one algorithm, run in two halves, is a conversation</T>
    </Svg>
  );
}

export function PropositionWorked({ t }: StepCtx) {
  const y = 120 - 20 * easeOut(seg(t, 0.3, 0.8));
  return (
    <Svg label="The reported answer lands on one side of a 4/3 threshold, separating disjoint from not-disjoint.">
      <Draw pts={[[80, 160], [520, 160]]} t={t} from={0} to={0.2} stroke={C.mocha} w={1.5} pen={false} />
      <T x={300} y={180} s={13} a="middle" f={C.latte}>reported max frequency</T>
      <line x1={300} y1={100} x2={300} y2={160} stroke={C.caramel} strokeDasharray="3 3" />
      <T x={300} y={90} s={13} a="middle" f={C.caramel}>4/3 threshold</T>
      <circle cx={220} cy={y} r={5} fill={C.crema} opacity={easeOut(seg(t, 0.3, 0.8))} />
      <T x={220} y={y - 15} s={12} a="middle" f={C.crema} o={easeOut(seg(t, 0.3, 0.8))}>disjoint: 1</T>
      <circle cx={380} cy={y} r={5} fill={C.cherryText} opacity={easeOut(seg(t, 0.6, 1.1))} />
      <T x={380} y={y - 15} s={12} a="middle" f={C.cherryText} o={easeOut(seg(t, 0.6, 1.1))}>overlap: 2</T>
      <Reticle x={300} y={130} w={260} h={80} t={t} at={1.3} />
    </Svg>
  );
}

export function TwentyBitWorked({ t }: StepCtx) {
  const n = 24;
  const cols = 8;
  const pts: [number, number][] = Array.from({ length: n }, (_, i) => [100 + (i % cols) * 50, 60 + Math.floor(i / cols) * 40]);
  return (
    <Svg label="Subsets filling a grid, counting up to 1,048,576, next to a 20-bit memory box.">
      <Plot pts={pts} t={t} start={0.1} beat={0.05} r={6} fill={C.crema} />
      <T x={300} y={220} s={15} a="middle" f={C.caramel}>2 to the 20 = 1,048,576 subsets</T>
      {box(480, 60, 70, 40, C.caramel)}
      <T x={515} y={55} s={12} a="middle" f={C.caramel}>20 bits</T>
      <T x={300} y={250} s={13} a="middle" f={C.latte}>log base two of 1,048,576 is exactly 20</T>
    </Svg>
  );
}

export function ExactF0Reduction({ t }: StepCtx) {
  return (
    <Svg label="The disjoint case gives exact distinct count eight; the one-overlap case gives exact distinct count seven.">
      <T x={150} y={50} s={14} a="middle" f={C.crema}>disjoint</T>
      <T x={150} y={100} s={28} a="middle" f={C.crema} w={700}>8</T>
      <T x={450} y={50} s={14} a="middle" f={C.cinnamon}>one shared item</T>
      <T x={450} y={100} s={28} a="middle" f={C.cinnamon} w={700} o={easeOut(seg(t, 0.3, 0.8))}>7</T>
      <Draw pts={[[200, 100], [400, 100]]} t={t} from={0.9} to={1.2} stroke={C.cherryText} dash="4 4" pen={false} />
      <T x={300} y={85} s={13} a="middle" f={C.cherryText} o={easeOut(seg(t, 1.2, 1.5))}>gap of exactly one</T>
      <Reticle x={300} y={100} w={220} h={50} t={t} at={1.6} />
    </Svg>
  );
}

export function OneWaySuffices({ t }: StepCtx) {
  return (
    <Svg label="The baton travels one way only; a dashed return arrow fades out, since it was never needed.">
      {box(60, 60, 140, 60, C.crema)}
      {box(400, 60, 140, 60, C.cinnamon)}
      <Draw pts={[[200, 90], [400, 90]]} t={t} from={0.1} to={0.6} stroke={C.caramel} w={3} />
      <Draw pts={[[400, 120], [200, 120]]} t={t} from={0.1} to={0.1} stroke={C.taupe} w={1.5} dash="4 4" o={0.4} />
      <T x={300} y={140} s={13} a="middle" f={C.taupe}>never sent back</T>
      <T x={300} y={70} s={12} a="middle" f={C.caramel}>one way is already enough</T>
    </Svg>
  );
}

export function ChapterPreview({ t }: StepCtx) {
  return (
    <Svg label="The memory wall from earlier steps, now with a small labelled gap opening up for a bounded error.">
      {box(100, 60, 80, 120, C.taupe)}
      <T x={140} y={55} s={12} a="middle" f={C.taupe}>exact (Ω(n))</T>
      <Draw pts={[[200, 150], [340, 150]]} t={t} from={0.2} to={0.6} stroke={C.latte} dash="3 3" pen={false} />
      <T x={270} y={135} s={12} a="middle" f={C.latte} o={easeOut(seg(t, 0.6, 0.9))}>epsilon</T>
      {box(360, 100, 60, 50, C.caramel)}
      <T x={390} y={95} s={12} a="middle" f={C.caramel}>sketch</T>
      <T x={300} y={200} s={14} a="middle" f={C.crema}>six topics, six trades of the wall for a stated error</T>
    </Svg>
  );
}
