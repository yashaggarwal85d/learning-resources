import type { StepCtx } from '../../../../../reels/types';
import { seg, easeOut } from '../../../../../reels/anim';
import { C, Svg, T, Draw, Plot, Reticle, Bar } from '../../../../../reels/kit';

// Colour grammar (this chapter's CHAPTER.md): crema = structure/cells; latte = secondary labels; taupe = ghost/ what
// would have happened; caramel (focus) = the thing being answered; cinnamon = second series (CountSketch's signs);
// cherry/cherryText = error/over-count. Numbers: eps*N=200 vs measured 88 (Count-Min), CountSketch max abs error 275,
// conservative update's 50 vs 88, and the turnstile example 3 -> 8 -> 3 -- all examples.py's own.

const cell = (x: number, y: number, w: number, h: number, stroke: string = C.crema) => (
  <rect x={x} y={y} width={w} height={h} rx={4} fill="none" stroke={stroke} strokeWidth={1.5} />
);

const ROWS = [70, 130, 190];
const COLS = [60, 110, 160, 210, 260, 310, 360, 410];

export function CountMinHook({ t }: StepCtx) {
  const lit = Math.floor(easeOut(seg(t, 0.2, 1.1)) * 6);
  return (
    <Svg label="A three-row by eight-column grid of counters, cells lighting as a stream of items hashes in.">
      <T x={200} y={40} s={13} a="middle" f={C.latte}>a stream of a million URLs, a few kilobytes of counters</T>
      {ROWS.map((y, r) =>
        COLS.map((x, c) => <g key={`${r}-${c}`}>{cell(x, y, 40, 40, r * 3 + c < lit ? C.caramel : C.crema)}</g>),
      )}
      <T x={200} y={230} s={14} a="middle" f={C.caramel} o={easeOut(seg(t, 1.2, 1.6))}>can this ever report too little?</T>
    </Svg>
  );
}

export function GridUpdate({ t }: StepCtx) {
  const k = easeOut(seg(t, 0.2, 0.7));
  return (
    <Svg label="One item arrives and increments one cell in each of three rows at once, via three independent hash lines.">
      <circle cx={70} cy={30} r={6} fill={C.latte} opacity={k} />
      {ROWS.map((y, r) => {
        const x = COLS[2 + r];
        return (
          <g key={r}>
            <Draw pts={[[70, 30], [x + 20, y]]} t={t} from={0.1 + r * 0.1} to={0.4 + r * 0.1} stroke={C.mocha} w={1.5} pen={false} />
            {cell(x, y, 40, 40, C.caramel)}
            <T x={x + 20} y={y + 26} s={14} a="middle" f={C.caramel} o={k}>+1</T>
          </g>
        );
      })}
      <T x={200} y={230} s={13} a="middle" f={C.latte} o={k}>one item, three rows, three cells -- no eviction</T>
    </Svg>
  );
}

export function MinNeverUnder({ t }: StepCtx) {
  const vals = [12, 7, 15];
  const k = easeOut(seg(t, 0.5, 1));
  return (
    <Svg label="Three cells an item hashes to; each is at least the item's own count plus any collision; the minimum is circled.">
      {vals.map((v, i) => {
        const x = 130 + i * 160;
        return (
          <g key={i}>
            <Bar x={x} y={150 - v * 7} w={36} h={v * 7} full={100} fill={i === 1 ? C.caramel : C.crema} />
            <T x={x + 18} y={170} s={12} a="middle" f={C.latte}>row {i + 1}</T>
          </g>
        );
      })}
      <Reticle x={166 + 160} y={150 - vals[1] * 3.5} w={60} h={vals[1] * 7 + 10} t={t} at={0.5} />
      <T x={200} y={220} s={13} a="middle" f={C.caramel} o={k}>the smallest reading is still at least the truth</T>
    </Svg>
  );
}

export function BoundMeasured2({ t }: StepCtx) {
  const worst = 200;
  const measured = 88;
  const scale = 150 / worst;
  return (
    <Svg label="A worst-case bound bar beside a shorter bar for the measured over-error on the real stream.">
      <Bar x={100} y={80} w={150 * easeOut(seg(t, 0.1, 0.6))} h={28} full={150} fill={C.taupe} />
      <T x={260} y={100} s={13} a="start" f={C.taupe}>worst case: 200</T>
      <Bar x={100} y={140} w={measured * scale * easeOut(seg(t, 0.7, 1.3))} h={28} full={150} fill={C.caramel} />
      <T x={260} y={160} s={13} a="start" f={C.caramel}>measured: 88</T>
      <T x={200} y={220} s={13} a="middle" f={C.latte}>the bound holds; skewed data does better</T>
    </Svg>
  );
}

export function LinearityReveal({ t }: StepCtx) {
  const add = easeOut(seg(t, 0.1, 0.5));
  const sub = easeOut(seg(t, 0.7, 1.2));
  return (
    <Svg label="Two sketches combining by addition; then a sketch with a negative update subtracting from a cell.">
      {[0, 1].map((i) => (
        <g key={i} opacity={add}>{cell(90 + i * 120, 60, 80, 50, C.crema)}</g>
      ))}
      <T x={130} y={140} s={13} a="middle" f={C.latte} o={add}>sketch(A) + sketch(B)</T>
      <Draw pts={[[90, 85], [210, 85]]} t={t} from={0.2} to={0.4} stroke={C.mocha} w={1.5} pen={false} />
      {cell(340, 60, 80, 50, C.cinnamon)}
      <T x={380} y={85} s={16} a="middle" f={C.cherryText} o={sub}>-5</T>
      <T x={380} y={140} s={13} a="middle" f={C.cinnamon} o={sub}>a removal, same formula</T>
    </Svg>
  );
}

export function SignedRows({ t }: StepCtx) {
  const signs = ['+', '-', '+'];
  const k = easeOut(seg(t, 0.5, 1));
  return (
    <Svg label="Three signed row estimates, sorted, with the middle one (the median) circled instead of the minimum.">
      {signs.map((s, i) => {
        const vals = [9, -3, 11];
        const x = 130 + i * 160;
        const v = vals[i];
        return (
          <g key={i}>
            <T x={x + 18} y={60} s={16} a="middle" f={s === '+' ? C.crema : C.cherryText}>{s}</T>
            <Bar x={x} y={v > 0 ? 100 : 100 + v * 6} w={36} h={Math.abs(v) * 6} full={80} fill={i === 2 ? C.caramel : C.crema} />
          </g>
        );
      })}
      <Reticle x={166 + 160} y={95} w={60} h={70} t={t} at={0.5} />
      <T x={200} y={220} s={13} a="middle" f={C.caramel} o={k}>the median, not the minimum</T>
    </Svg>
  );
}

export function MedianVsMean({ t }: StepCtx) {
  const k = easeOut(seg(t, 0.4, 0.9));
  return (
    <Svg label="A mean marker dragged far by one outlier row, while a median marker stays near the other rows.">
      <Draw pts={[[60, 150], [340, 150]]} t={t} from={0} to={0.2} stroke={C.mocha} w={1.5} pen={false} />
      {[90, 130, 170].map((x, i) => <circle key={i} cx={x} cy={150} r={5} fill={C.latte} />)}
      <circle cx={320} cy={150} r={5} fill={C.cherryText} />
      <T x={320} y={130} s={12} a="middle" f={C.cherryText}>one bad row</T>
      <T x={130} y={100} s={12} a="middle" f={C.caramel} o={k}>median: stays put</T>
      <circle cx={130} cy={150} r={7} fill="none" stroke={C.caramel} strokeWidth={2} opacity={k} />
      <T x={230} y={190} s={12} a="middle" f={C.cherryText} o={k}>mean: dragged off</T>
      <circle cx={230} cy={150} r={7} fill="none" stroke={C.cherryText} strokeWidth={2} opacity={k} />
    </Svg>
  );
}

export function ConservativeUpdate({ t }: StepCtx) {
  const ghost = easeOut(seg(t, 0.1, 0.6));
  const real = easeOut(seg(t, 0.7, 1.2));
  return (
    <Svg label="A ghost bar rising to the full update next to a shorter real bar capped at the point-query estimate.">
      <Bar x={120} y={150 - 88 * 1.3} w={40} h={88 * 1.3 * ghost} full={120} fill={C.taupe} />
      <T x={140} y={170} s={12} a="middle" f={C.taupe}>normal: 88</T>
      <Bar x={300} y={150 - 50 * 1.3} w={40} h={50 * 1.3 * real} full={120} fill={C.caramel} />
      <T x={320} y={170} s={12} a="middle" f={C.caramel}>conservative: 50</T>
      <T x={200} y={220} s={13} a="middle" f={C.latte} o={real}>raise it only as far as the estimate needs</T>
    </Svg>
  );
}

export function WhyBitPatternsNext({ t }: StepCtx) {
  return (
    <Svg label="The counting grid relabelled how often, beside a single hash value's bit pattern relabelled how many at all.">
      {cell(80, 80, 140, 60, C.caramel)}
      <T x={150} y={60} s={13} a="middle" f={C.caramel}>how often</T>
      <T x={360} y={60} s={13} a="middle" f={C.taupe}>how many, at all?</T>
      <T x={360} y={115} s={20} a="middle" f={C.latte} serif italic>0 1 1 0 1 0 0 0</T>
      <Reticle x={360} y={115} w={160} h={50} t={t} at={0.6} />
      <T x={210} y={200} s={13} a="middle" f={C.latte}>a different question, a different trick</T>
    </Svg>
  );
}
