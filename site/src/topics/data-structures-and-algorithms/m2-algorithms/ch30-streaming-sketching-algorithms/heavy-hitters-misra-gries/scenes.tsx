import type { StepCtx } from '../../../../../reels/types';
import { seg, easeOut } from '../../../../../reels/anim';
import { C, Svg, T, Draw, Plot, Reticle, Bar } from '../../../../../reels/kit';

// Colour grammar (this chapter's CHAPTER.md): crema = structure; latte = secondary labels; taupe = empty/forgotten;
// caramel (focus) = the thing being answered; cinnamon = the alternative being compared; cherry/cherryText = error/gap.
// Numbers: worst-case bound 909 vs measured 823 (Misra-Gries), min counter 918 vs bound 1000 (SpaceSaving),
// merge of 4+4 counters to 6 with error 821 <= 909, and the small 7-candidate-to-3 prune example — all examples.py's own.

const slot = (x: number, y: number, w: number, h: number, stroke: string = C.crema) => (
  <rect x={x} y={y} width={w} height={h} rx={5} fill="none" stroke={stroke} strokeWidth={1.5} />
);

export function HeavyHittersHook({ t }: StepCtx) {
  const slots = Array.from({ length: 10 }, (_, i) => 50 + i * 32);
  return (
    <Svg label="A log scrolling past ten counter slots, filling one at a time.">
      <Draw pts={[[30, 60], [370, 60]]} t={t} from={0} to={0.2} stroke={C.mocha} w={1.5} pen={false} />
      <T x={200} y={40} s={13} a="middle" f={C.latte}>a stream of ten thousand events</T>
      {slots.map((x, i) => (
        <g key={i}>
          {slot(x, 100, 24, 60)}
          <rect x={x} y={100 + 60 * (1 - easeOut(seg(t, 0.3 + i * 0.08, 0.3 + i * 0.08 + 0.3)))} width={24}
            height={60 * easeOut(seg(t, 0.3 + i * 0.08, 0.3 + i * 0.08 + 0.3))} fill={C.crema} opacity={0.3} />
        </g>
      ))}
      <T x={200} y={200} s={14} a="middle" f={C.caramel}>ten counters only</T>
    </Svg>
  );
}

export function MisraGriesReduction({ t }: StepCtx) {
  const slots = Array.from({ length: 10 }, (_, i) => 50 + i * 32);
  const hit = easeOut(seg(t, 0.6, 1.1));
  return (
    <Svg label="Ten slots, each losing one count at once when an eleventh distinct item arrives.">
      {slots.map((x, i) => (
        <g key={i}>
          {slot(x, 80, 24, 50, hit > 0.1 ? C.cherryText : C.crema)}
          <T x={x + 12} y={110} s={13} a="middle" f={hit > 0.1 ? C.cherryText : C.crema}>{hit > 0.1 ? '-1' : ''}</T>
        </g>
      ))}
      <Reticle x={200} y={105} w={340} h={70} t={t} at={0.6} />
      <T x={200} y={160} s={13} a="middle" f={C.latte}>an eleventh distinct item arrives</T>
      <T x={200} y={220} s={13} a="middle" f={C.caramel} o={hit}>every slot decremented at once</T>
    </Svg>
  );
}

export function BoundMeasured({ t }: StepCtx) {
  const worst = 909;
  const measured = 823;
  const scale = 150 / worst;
  return (
    <Svg label="A worst-case bound bar beside a shorter bar for the measured gap on the real stream.">
      <Bar x={100} y={80} w={150 * easeOut(seg(t, 0.1, 0.6))} h={28} full={150} fill={C.taupe} />
      <T x={260} y={100} s={13} a="start" f={C.taupe}>worst case: 909</T>
      <Bar x={100} y={140} w={measured * scale * easeOut(seg(t, 0.7, 1.3))} h={28} full={150} fill={C.caramel} />
      <T x={260} y={160} s={13} a="start" f={C.caramel}>measured: 823</T>
      <T x={200} y={220} s={13} a="middle" f={C.latte}>the guarantee holds; real data does better</T>
    </Svg>
  );
}

export function SpaceSavingUpdate({ t }: StepCtx) {
  const slots = Array.from({ length: 6 }, (_, i) => 60 + i * 50);
  const vals = [12, 9, 7, 6, 3, 0];
  return (
    <Svg label="The minimum-count slot is found and replaced by a new item at min plus one.">
      {slots.map((x, i) => (
        <g key={i}>
          {slot(x, 60, 36, 90 * 0.9, i === 4 ? C.cherryText : C.crema)}
          <Bar x={x + 5} y={150 - vals[i] * 6} w={26} h={vals[i] * 6} full={80} fill={i === 4 ? C.cherryText : C.crema} />
        </g>
      ))}
      <Reticle x={260} y={120} w={44} h={100} t={t} at={0.5} />
      <T x={260} y={220} s={13} a="middle" f={C.latte} o={easeOut(seg(t, 0.8, 1.2))}>new item enters at min plus one</T>
    </Svg>
  );
}

export function OverVsUnderEstimate({ t }: StepCtx) {
  const k1 = easeOut(seg(t, 0.2, 0.7));
  const k2 = easeOut(seg(t, 0.7, 1.2));
  return (
    <Svg label="Two number lines: Misra-Gries' reported count sits below the truth; SpaceSaving's sits above it.">
      <T x={200} y={40} s={13} a="middle" f={C.crema}>Misra-Gries</T>
      <Draw pts={[[60, 70], [340, 70]]} t={t} from={0} to={0.15} stroke={C.mocha} w={1.5} pen={false} />
      <circle cx={260} cy={70} r={5} fill={C.latte} />
      <T x={260} y={55} s={12} a="middle" f={C.latte}>truth</T>
      <circle cx={260 - 60 * k1} cy={70} r={5} fill={C.caramel} />
      <T x={260 - 60 * k1} y={90} s={12} a="middle" f={C.caramel} o={k1}>reported</T>
      <T x={280} y={135} s={13} a="middle" f={C.cinnamon}>SpaceSaving</T>
      <Draw pts={[[60, 180], [340, 180]]} t={t} from={0.4} to={0.55} stroke={C.mocha} w={1.5} pen={false} />
      <circle cx={180} cy={180} r={5} fill={C.latte} />
      <T x={180} y={165} s={12} a="middle" f={C.latte}>truth</T>
      <circle cx={180 + 60 * k2} cy={180} r={5} fill={C.cinnamon} />
      <T x={180 + 60 * k2} y={200} s={12} a="middle" f={C.cinnamon} o={k2}>reported</T>
    </Svg>
  );
}

export function MinBoundsError({ t }: StepCtx) {
  const slots = Array.from({ length: 6 }, (_, i) => 60 + i * 50);
  const vals = [12, 9, 7, 6, 3, 2];
  return (
    <Svg label="The minimum counter value highlighted; a second panel shows a truly frequent item is never evicted.">
      {slots.map((x, i) => (
        <g key={i}>
          {slot(x, 60, 36, 90 * 0.9, i === 5 ? C.caramel : C.crema)}
          <Bar x={x + 5} y={150 - vals[i] * 6} w={26} h={vals[i] * 6} full={80} fill={i === 5 ? C.caramel : C.crema} />
        </g>
      ))}
      <Reticle x={335} y={135} w={44} h={14} t={t} at={0.5} />
      <T x={335} y={220} s={12} a="middle" f={C.caramel} o={easeOut(seg(t, 0.7, 1.1))}>min bounds every over-estimate</T>
    </Svg>
  );
}

export function IsomorphismReveal({ t }: StepCtx) {
  const k = easeOut(seg(t, 0.3, 0.9));
  return (
    <Svg label="Two boxes of slots sliding together, their slots lining up one to one.">
      {Array.from({ length: 5 }, (_, i) => (
        <g key={i}>
          {slot(60 + i * 40 * (1 - k) + i * 50 * k, 90, 32, 70, C.crema)}
        </g>
      ))}
      <T x={200} y={40} s={13} a="middle" f={C.latte} o={1 - k}>Misra-Gries and SpaceSaving</T>
      <T x={200} y={200} s={14} a="middle" f={C.caramel} o={k}>one structure underneath</T>
    </Svg>
  );
}

export function MergeSumPrune({ t }: StepCtx) {
  const sum = easeOut(seg(t, 0.2, 0.6));
  const prune = easeOut(seg(t, 0.9, 1.4));
  const vals = [13, 10, 9, 7, 1];
  const kept = [6, 3, 2, 0, 0];
  return (
    <Svg label="Counters from two machines summing together, then a threshold subtracting from every one.">
      {vals.map((v, i) => (
        <g key={i} opacity={1}>
          <Bar x={70 + i * 55} y={150 - v * 7} w={34} h={v * 7} full={100} fill={i < 3 ? C.crema : C.taupe} o={sum} />
          {prune > 0.05 && (
            <Bar x={70 + i * 55} y={150 - Math.max(0, kept[i]) * 7} w={34} h={Math.max(0, kept[i]) * 7} full={100} fill={C.caramel} o={prune} />
          )}
        </g>
      ))}
      <line x1={50} y1={150 - 7 * 7} x2={330} y2={150 - 7 * 7} stroke={C.cherryText} strokeDasharray="4 4" opacity={prune} />
      <T x={340} y={150 - 7 * 7} s={13} a="start" f={C.cherryText} o={prune}>threshold</T>
      <T x={200} y={220} s={13} a="middle" f={C.latte}>sum everyone, then subtract the threshold</T>
    </Svg>
  );
}

export function WhyHashingNext({ t }: StepCtx) {
  return (
    <Svg label="The merged box of candidates beside a faint ghost labelled every item, with a question mark.">
      {slot(80, 80, 120, 60, C.caramel)}
      <T x={140} y={60} s={13} a="middle" f={C.caramel}>candidates only</T>
      {slot(280, 80, 120, 60, C.taupe)}
      <T x={340} y={60} s={13} a="middle" f={C.taupe}>every item?</T>
      <Reticle x={340} y={110} w={130} h={70} t={t} at={0.6} />
      <T x={210} y={200} s={13} a="middle" f={C.latte}>no hashing yet — and no decrements</T>
    </Svg>
  );
}
