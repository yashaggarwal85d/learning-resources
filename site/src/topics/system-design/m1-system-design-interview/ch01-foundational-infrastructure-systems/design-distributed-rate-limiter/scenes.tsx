import type { ReactNode } from 'react';
import { clamp, easeInOut, easeOut, easeOutExpo, fmt, lerp, seg } from '../../../../../reels/anim';
import { Bar, C, Decode, Draw, Reticle, Svg, T } from '../../../../../reels/kit';
import type { StepCtx } from '../../../../../reels/types';

// The whiteboard (CHAPTER.md): boxes keep their places, white dots are requests, red is a refusal, a leak or an outage,
// pale blue is the second series. Every number is from examples.py.
const H = 460; // steps with a short caption; steps with a question or a takeaway use about 290, so phones keep the text size
type P = readonly [number, number];
const rise = (t: number, at: number, d = 0.45) => easeOutExpo(seg(t, at, at + d));

/** A box that arrives at `at`; `hot` makes it the thing to look at. */
function Box({ x, y, w, h, label, sub, t, at, hot = false, bad = false }: { x: number; y: number; w: number; h: number; label: string; sub?: string; t: number; at: number; hot?: boolean; bad?: boolean }) {
  const k = rise(t, at);
  if (k <= 0) return null;
  return (
    <g opacity={k} transform={`translate(0 ${((1 - k) * 10).toFixed(2)})`}>
      <rect x={x} y={y} width={w} height={h} rx={5} fill={C.panel} stroke={bad ? C.badText : hot ? C.focus : C.line} strokeWidth={hot || bad ? 2.2 : 1.2} />
      <T x={x + w / 2} y={y + h / 2 + (sub ? -4 : 5)} s={14} a="middle" f={bad ? C.badText : hot ? C.focus : C.primary} w={hot ? 700 : 500}>{label}</T>
      {sub && <T x={x + w / 2} y={y + h / 2 + 17} s={13} a="middle" f={C.secondary}>{sub}</T>}
    </g>
  );
}

const along = (pts: readonly P[], k: number): P => {
  const n = pts.length - 1;
  const f = clamp(k) * n;
  const i = Math.min(n - 1, Math.floor(f));
  return [lerp(pts[i][0], pts[i + 1][0], f - i), lerp(pts[i][1], pts[i + 1][1], f - i)];
};
/** A request travelling along `pts` between two times; it is gone before and after. */
function Dot({ pts, t, from, to, r = 5, fill = C.focus }: { pts: readonly P[]; t: number; from: number; to: number; r?: number; fill?: string }) {
  if (t < from || t > to) return null;
  const [x, y] = along(pts, easeInOut(seg(t, from, to)));
  return <circle cx={x} cy={y} r={r} fill={fill} />;
}
const In = ({ t, at, children, dy = 8 }: { t: number; at: number; children: ReactNode; dy?: number }) => {
  const k = rise(t, at);
  return k <= 0 ? null : <g opacity={k} transform={`translate(0 ${((1 - k) * dy).toFixed(2)})`}>{children}</g>;
};
const count = (t: number, a: number, b: number, v: number, from = 0) => fmt(lerp(from, v, easeOut(seg(t, a, b))));

// 1. Two hundred servers, each counting alone.
export function Hook({ t }: StepCtx) {
  const lit = Math.floor(easeInOut(seg(t, 0.5, 3.6)) * 200);
  return (
    <Svg h={290} label="Two hundred servers each let one hundred requests through, twenty thousand in all, against a limit of one hundred">
      <T x={60} y={30} s={15} f={C.secondary}>200 servers, each counting alone</T>
      {Array.from({ length: 200 }, (_, i) => (
        <rect key={i} x={60 + (i % 25) * 19.3} y={46 + Math.floor(i / 25) * 14} width={15} height={10} rx={2} fill={i < lit ? C.primary : C.band} />
      ))}
      <T x={60} y={180} s={15} f={C.secondary}>limit</T>
      <T x={60} y={236} s={32} f={C.focus} w={600}>100</T>
      <T x={540} y={180} s={15} a="end" f={C.secondary}>let through</T>
      <T x={534} y={236} s={32} a="end" f={C.badText} w={700}>{fmt(lit * 100)}</T>
      <rect x={60} y={260} width={480} height={14} rx={3} fill={C.band} />
      <rect x={60} y={260} width={Math.max(2.4, (480 * lit) / 200)} height={14} rx={3} fill={C.bad} />
      <rect x={60} y={254} width={2.4} height={26} fill={C.focus} />
      <Reticle x={462} y={225} w={168} h={42} t={t} at={3.8} color={C.badText} />
    </Svg>
  );
}

// 2. In, cut, and the three targets that decide the design.
export function Requirements({ t }: StepCtx) {
  const ins = ['refuse over the limit', 'user, IP, key, global', 'say when to retry', 'change rules live'];
  const outs = ['network floods', 'exact billing counts'];
  const targets: [string, string][] = [['fast', 'under 5 ms at p99'], ['optional', 'its loss is not an outage'], ['close enough', 'a small overshoot is fine']];
  const card = (s: string, i: number, x: number, at: number, cut: boolean) => {
    const k = rise(t, at, 0.6);
    if (k <= 0) return null;
    return (
      <g key={s} opacity={k} transform={`translate(${((1 - k) * (300 - x - 120)).toFixed(1)} 0)`}>
        <rect x={x} y={62 + i * 40} width={240} height={31} rx={4} fill={C.panel} stroke={C.line} strokeDasharray={cut ? '4 4' : undefined} />
        <T x={x + 12} y={83 + i * 40} s={13} f={cut ? C.quiet : C.primary}>{s}</T>
      </g>
    );
  };
  return (
    <Svg h={H} label="What the limiter does, what was cut, and its three targets">
      <T x={40} y={46} s={15} f={C.focus} w={700}>In</T>
      <T x={320} y={46} s={15} f={C.secondary} w={700}>Cut</T>
      {ins.map((s, i) => card(s, i, 40, 0.3 + i * 0.4, false))}
      {outs.map((s, i) => card(s, i, 320, 1.9 + i * 0.4, true))}
      <In t={t} at={2.8}><line x1={40} x2={560} y1={250} y2={250} stroke={C.line} /></In>
      {targets.map(([a, b], i) => (
        <In key={a} t={t} at={3 + i * 0.5}>
          <T x={56} y={298 + i * 50} s={18} f={C.focus} w={700}>{a}</T>
          <T x={250} y={298 + i * 50} s={15} f={C.primary}>{b}</T>
        </In>
      ))}
      <Reticle x={300} y={342} w={528} h={156} t={t} at={4.6} />
    </Svg>
  );
}

// 3. The estimate ladder.
export function Ladder({ t }: StepCtx) {
  const rows: [string, number, string][] = [
    ['100M users × 100', 10_000_000_000, 'a day'],
    ['÷ 86,400 seconds', 115_741, 'a second'],
    ['× 3 at peak', 347_222, 'a second'],
    ['× 3 counted tiers', 1_041_667, 'checks / s'],
  ];
  return (
    <Svg h={H} label="From one hundred million users to just over one million limiter checks a second">
      {rows.map(([op, v, unit], i) => {
        const at = 0.3 + i * 1.05;
        const last = i === 3;
        const y = 70 + i * 100;
        return (
          <In key={op} t={t} at={at}>
            <T x={40} y={last ? y - 28 : y - 20} s={14} f={C.secondary}>{op}</T>
            <T x={430} y={last ? y + 24 : y + 14} s={last ? 32 : 24} a="end" f={last ? C.focus : C.primary} w={last ? 700 : 500}>{count(t, at, at + 0.9, v)}</T>
            <T x={444} y={last ? y + 22 : y + 12} s={13} f={last ? C.primary : C.quiet}>{unit}</T>
            {!last && <line x1={40} x2={560} y1={y + 38} y2={y + 38} stroke={C.line} />}
          </In>
        );
      })}
      <Reticle x={300} y={368} w={544} h={84} t={t} at={4.6} />
    </Svg>
  );
}

// 4. Memory or checks?
export function MemoryOrChecks({ t, answer }: StepCtx) {
  const a = answer !== null;
  const mem = a ? easeOut(seg(t, 0.2, 0.8)) : 0;
  const n = a ? Math.floor(easeInOut(seg(t, 0.7, 2)) * 27) : 0;
  return (
    <Svg h={290} label={a ? 'State for ten million active callers is 1.8 gigabytes and fits one machine; the checks need twenty-seven' : 'Two questions for one Redis machine: does the state fit, and can it answer every check?'}>
      <T x={40} y={32} s={16} f={C.primary} w={700}>state to hold</T>
      <T x={560} y={32} s={17} a="end" f={a ? C.focus : C.quiet} w={700}>{a ? '1.8 GB: 1 machine' : '? GB'}</T>
      <rect x={40} y={46} width={520} height={34} rx={4} fill={C.band} stroke={C.line} />
      <rect x={40} y={46} width={30 * mem} height={34} rx={4} fill={C.primary} />
      <T x={40} y={106} s={14} f={C.secondary}>10 million active callers</T>
      <T x={40} y={170} s={16} f={C.primary} w={700}>checks to answer</T>
      <T x={554} y={170} s={17} a="end" f={a ? C.focus : C.quiet} w={700}>{a ? `${n} shards` : '? machines'}</T>
      <rect x={40} y={186} width={520} height={34} rx={4} fill={C.band} stroke={C.line} />
      {Array.from({ length: n }, (_, i) => <rect key={i} x={43 + i * 19.1} y={189} width={16} height={28} rx={2} fill={C.focus} />)}
      <T x={40} y={246} s={14} f={C.secondary}>{a ? '1,041,667 a second, 40,000 a shard' : '1,041,667 a second'}</T>
      {a && <Reticle x={492} y={164} w={140} h={32} t={t} at={2.1} />}
    </Svg>
  );
}

// 5. One rule, one key, one call.
export function DataAndApi({ t }: StepCtx) {
  const card = (y: number, at: number, head: string, l1: string, l2: string) => (
    <In t={t} at={at}>
      <rect x={60} y={y} width={500} height={104} rx={5} fill={C.panel} stroke={C.line} />
      <T x={80} y={y + 28} s={15} f={C.focus} w={700}>{head}</T>
      <T x={80} y={y + 58} s={14} f={C.primary}>{l1}</T>
      <T x={80} y={y + 84} s={14} f={C.secondary}>{l2}</T>
    </In>
  );
  return (
    <Svg h={H} label="A rule, the state kept for one caller, and the check call">
      {card(24, 0.2, 'Rule', 'scope: user, rate: 100/min', 'burst: 10, on_failure: open')}
      {card(174, 1.3, 'State, one key per caller', 'rl:search:user:42', 'tokens, updated_at, expires')}
      {card(324, 2.4, 'check(rule, caller, cost)', 'yes: remaining', 'no: 429, Retry-After: 1')}
      <Draw pts={[[30, 76], [30, 376]]} t={t} from={3.2} to={4.6} stroke={C.focus} />
      {[76, 226, 376].map((y, i) => t > 3.2 + i * 0.68 && <circle key={y} cx={30} cy={y} r={6} fill={C.focus} />)}
    </Svg>
  );
}

// The architecture, used by step 6 and the recap: `ys` is the height of the rules, the middle row and the shards.
type Rows = { rules: number; mid: number; shards: number };
const TIGHT: Rows = { rules: 34, mid: 130, shards: 228 }, ROOMY: Rows = { rules: 64, mid: 210, shards: 367 };
function Architecture({ t, at, ys }: { t: number; at: number[]; ys: Rows }) {
  const { rules, mid, shards } = ys;
  const wire = (pts: P[], a: number, dash?: string) => <Draw pts={pts} t={t} from={a} to={a + 0.4} stroke={C.secondary} w={1.6} pen={false} dash={dash} />;
  return (
    <>
      {wire([[124, mid], [186, mid]], at[1])}
      {wire([[354, mid], [466, mid]], at[2])}
      {wire([[270, mid + 36], [270, shards - 24]], at[3])}
      {wire([[270, rules + 24], [270, mid - 36]], at[4], '5 5')}
      <Box x={20} y={mid - 28} w={104} h={56} label="client" t={t} at={at[0]} />
      <Box x={466} y={mid - 28} w={114} h={56} label="API" sub="200" t={t} at={at[2]} />
      <Box x={186} y={mid - 36} w={168} h={72} label="gateway" sub="limiter" t={t} at={at[1]} hot />
      <Box x={170} y={rules - 24} w={200} h={48} label="rules" sub="pushed, cached" t={t} at={at[4]} />
      {[0, 1, 2].map((i) => <Box key={i} x={100 + i * 118} y={shards - 24} w={104} h={48} label={['shard 1', 'shard 2', '… 27'][i]} t={t} at={at[3] + i * 0.12} />)}
    </>
  );
}

// 6. Each box fixes a failure.
export function HighLevel({ t }: StepCtx) {
  const at = [0.1, 0.5, 0.9, 1.7, 2.6];
  const line = t < 1.7 ? 0 : t < 2.6 ? 1 : t < 3.5 ? 2 : 3;
  const since = [0.9, 1.7, 2.6, 3.5][line];
  const client: P = [72, TIGHT.mid], gate: P = [270, TIGHT.mid], api: P = [520, TIGHT.mid];
  return (
    <Svg h={296} label="Client, gateway with the limiter, API, sharded counters and a rules store">
      <Architecture t={t} at={at} ys={TIGHT} />
      <Dot pts={[client, gate, api]} t={t} from={1.1} to={1.7} />
      <Dot pts={[gate, [270, TIGHT.shards], gate]} t={t} from={1.9} to={2.6} />
      <Dot pts={[[270, TIGHT.rules], gate]} t={t} from={2.8} to={3.4} />
      <Dot pts={[client, gate]} t={t} from={3.5} to={4} />
      <Dot pts={[gate, client]} t={t} from={4} to={4.6} fill={C.badText} />
      {t > 4.1 && <Decode text="429" t={t} at={4.1} x={72} y={88} s={17} a="middle" f={C.badText} w={700} />}
      <T x={300} y={284} s={15} a="middle" f={C.primary} o={seg(t, since, since + 0.2)}>
        {['refuse before the API spends work', 'servers must share one count', 'rules change without a deploy', 'a refusal never reaches the API'][line]}
      </T>
    </Svg>
  );
}

// 7. The fixed window's seam.
export function FixedWindow({ t }: StepCtx) {
  const X = (s: number) => 70 + (s - 58) * 120;
  const Y = (n: number) => 200 - n * 1.3;
  return (
    <Svg h={300} label="A fixed window counter climbs to one hundred, resets at sixty seconds and climbs again: two hundred requests in two seconds">
      <line x1={70} x2={550} y1={200} y2={200} stroke={C.line} />
      {[58, 59, 60, 61, 62].map((s) => <T key={s} x={X(s)} y={226} s={14} a="middle" f={C.quiet}>{`${s} s`}</T>)}
      <line x1={70} x2={550} y1={Y(100)} y2={Y(100)} stroke={C.secondary} strokeDasharray="5 5" />
      <T x={70} y={Y(100) - 12} s={14} f={C.secondary}>limit 100</T>
      <line x1={X(60)} x2={X(60)} y1={44} y2={200} stroke={C.line} />
      <T x={X(60)} y={32} s={14} a="middle" f={C.secondary}>count resets</T>
      <Draw pts={[[X(58), Y(0)], [X(59), Y(0)], [X(60), Y(100)]]} t={t} from={0.4} to={1.9} w={3} />
      <Draw pts={[[X(60), Y(0)], [X(61), Y(100)], [X(62), Y(100)]]} t={t} from={2.1} to={3.5} w={3} />
      <In t={t} at={3.6}>
        <path d={`M${X(59)} 236V246H${X(61)}V236`} fill="none" stroke={C.badText} strokeWidth={2} />
        <T x={X(60)} y={280} s={22} a="middle" f={C.badText} w={700}>200 in 2 seconds</T>
      </In>
      <Reticle x={X(60)} y={273} w={300} h={38} t={t} at={4} color={C.badText} />
    </Svg>
  );
}

// 8. Sliding windows: the log is exact, the counter is an estimate.
export function Sliding({ t }: StepCtx) {
  const k = easeInOut(seg(t, 0.8, 2.6));
  const x0 = 60 + 60 * k; // the minute-wide window slides a quarter of a minute
  const est = 42 * (1 - 0.25 * k) + 18 * k;
  const gb = easeOut(seg(t, 3.2, 4.2));
  return (
    <Svg h={H} label="The sliding counter weighs the last minute by how much of it is still in the window: forty-nine point five of fifty">
      <rect x={60} y={70} width={240} height={70} fill={C.band} />
      <rect x={300} y={70} width={240} height={70} fill={C.panel} stroke={C.line} />
      <T x={72} y={56} s={13} f={C.secondary}>last minute: 42</T>
      <T x={312} y={56} s={13} f={C.secondary}>this minute: 18</T>
      <rect x={x0} y={62} width={240} height={86} rx={4} fill="none" stroke={C.focus} strokeWidth={2.5} />
      <T x={x0 + 120} y={111} s={14} a="middle" f={C.focus} w={700}>last 60 seconds</T>
      <In t={t} at={0.5}>
        <T x={60} y={196} s={16} f={C.primary}>42 × 0.75 + 18</T>
        <T x={540} y={202} s={32} a="end" f={C.focus} w={700}>{est.toFixed(1)}</T>
        <T x={60} y={222} s={13} f={C.quiet}>limit 50</T>
      </In>
      <Reticle x={496} y={191} w={104} h={42} t={t} at={2.7} />
      <In t={t} at={3}>
        <line x1={60} x2={540} y1={256} y2={256} stroke={C.line} />
        <T x={60} y={292} s={14} f={C.secondary}>log: every timestamp</T>
        <T x={540} y={292} s={16} a="end" f={C.primary}>21.9 GB</T>
        <Bar x={60} y={304} w={480 * gb} h={18} full={480} fill={C.secondary} />
        <T x={60} y={366} s={14} f={C.secondary}>counter: two numbers</T>
        <T x={540} y={366} s={16} a="end" f={C.focus} w={700}>2.6 GB</T>
        <Bar x={60} y={378} w={57 * gb} h={18} full={480} fill={C.focus} />
        <T x={60} y={430} s={13} f={C.quiet}>10 million active callers</T>
      </In>
    </Svg>
  );
}

// 9. The bucket's worst minute.
export function WorstMinute({ t, answer }: StepCtx) {
  const a = answer !== null;
  const X = (s: number) => 90 + s * 7.5, Y = (n: number) => 246 - n * 1;
  const level = easeOut(seg(t, 0.2, 1.2));
  return (
    <Svg h={290} label={a ? 'A full bucket of one hundred empties at once, then refills: two hundred requests in the first minute' : 'A bucket holding one hundred tokens, refilled at one hundred a minute'}>
      {!a && (
        <>
          <path d="M230 82V240H370V82" fill="none" stroke={C.primary} strokeWidth={3} />
          <rect x={234} y={236 - 140 * level} width={132} height={140 * level} fill={C.secondary} />
          <T x={300} y={178} s={30} a="middle" f={level > 0.6 ? C.ink : C.focus} w={700}>{fmt(100 * level)}</T>
          <T x={300} y={272} s={16} a="middle" f={C.primary}>holds 100</T>
          {[0, 1, 2].map((i) => {
            const c = ((t + i * 0.5) % 1.5) / 1.5;
            return <circle key={i} cx={300} cy={lerp(42, 88, c)} r={5} fill={C.focus} opacity={1 - c * 0.5} />;
          })}
          <T x={300} y={26} s={16} a="middle" f={C.primary}>refills 100 a minute</T>
        </>
      )}
      {a && (
        <>
          <line x1={90} x2={540} y1={246} y2={246} stroke={C.line} />
          <line x1={90} x2={540} y1={Y(100)} y2={Y(100)} stroke={C.secondary} strokeDasharray="5 5" />
          <T x={82} y={Y(100) + 5} s={14} a="end" f={C.secondary}>100</T>
          <T x={90} y={274} s={14} f={C.quiet}>0 s</T>
          <T x={540} y={274} s={14} a="end" f={C.quiet}>60 s</T>
          <T x={90} y={26} s={14} f={C.primary}>passed so far</T>
          <Draw pts={[[X(0), Y(0)], [X(0), Y(100)], [X(60), Y(200)]]} t={t} from={0.3} to={1.7} w={3.5} />
          <Draw pts={[[X(0), Y(0)], [X(0), Y(10)], [X(60), Y(110)]]} t={t} from={1.8} to={2.7} stroke={C.second} w={2.5} />
          <T x={290} y={Y(150) - 18} s={16} a="end" f={C.focus} w={700} o={seg(t, 1.2, 1.5)}>burst 100</T>
          <T x={330} y={226} s={16} f={C.second} o={seg(t, 2.4, 2.7)}>burst 10: 110</T>
          <T x={534} y={34} s={28} a="end" f={C.focus} w={700} o={seg(t, 1.6, 1.8)}>200</T>
          <Reticle x={504} y={25} w={84} h={38} t={t} at={2.8} />
        </>
      )}
    </Svg>
  );
}

// 10. Same ten requests, two shapes.
export function TokenOrLeaky({ t }: StepCtx) {
  const X = (s: number) => 120 + s * 92;
  const clock = seg(t, 1.2, 4.8) * 4.5;
  return (
    <Svg h={H} label="Ten requests arrive together; the token bucket passes all ten at once, the leaky bucket one every half second">
      <T x={40} y={52} s={16} f={C.focus} w={700}>token bucket: pass the burst</T>
      <T x={40} y={242} s={16} f={C.focus} w={700}>leaky bucket: smooth it</T>
      {[150, 340].map((y) => <line key={y} x1={X(0)} x2={X(4.5)} y1={y} y2={y} stroke={C.line} />)}
      {Array.from({ length: 10 }, (_, i) => {
        const gone = rise(t, 1.2, 0.5);
        return <circle key={`a${i}`} cx={lerp(50, X(0), gone)} cy={74 + i * 8} r={4} fill={C.focus} opacity={seg(t, 0.2, 0.6)} />;
      })}
      {Array.from({ length: 10 }, (_, i) => {
        const out = clock >= i * 0.5 && t > 1.2;
        const k = out ? rise(t, 1.2 + (i * 0.5 * 3.6) / 4.5, 0.3) : 0;
        return <circle key={`b${i}`} cx={lerp(50, X(i * 0.5), k)} cy={lerp(268 + i * 8, 340, k)} r={lerp(4, 6, k)} fill={C.focus} opacity={seg(t, 0.2, 0.6)} />;
      })}
      <T x={150} y={118} s={15} f={C.primary} o={seg(t, 1.7, 2)}>all 10 at 0 s</T>
      <T x={X(4.5)} y={312} s={15} a="end" f={C.primary} o={seg(t, 4.6, 4.9)}>last at 4.5 s</T>
      {[0, 1, 2, 3, 4].map((s) => <T key={s} x={X(s)} y={376} s={13} a="middle" f={C.quiet}>{`${s} s`}</T>)}
      <T x={300} y={428} s={14} a="middle" f={C.secondary}>burst 10, rate 2 a second</T>
    </Svg>
  );
}

// 11. The last token.
export function LastToken({ t, answer }: StepCtx) {
  const a = answer !== null;
  const T0 = a ? 9 : t;
  const lane = (x: number, name: string) => (
    <In t={T0} at={0.1}>
      <line x1={x} x2={x} y1={38} y2={a ? 148 : 190} stroke={C.line} />
      <T x={x} y={24} s={15} a="middle" f={C.primary} w={700}>{name}</T>
    </In>
  );
  const msg = (x: number, y: number, s: string, at: number, clock: number, out: boolean) => (
    <>
      <Draw pts={out ? [[x, y], [300, y]] : [[300, y], [x, y]]} t={clock} from={at} to={at + 0.5} stroke={C.primary} w={2} />
      <T x={(x + 300) / 2} y={y - 8} s={14} a="middle" f={C.primary} o={seg(clock, at + 0.2, at + 0.5)}>{s}</T>
    </>
  );
  const bars = a ? easeOut(seg(t, 1.6, 2.4)) : 0;
  return (
    <Svg h={290} label={a ? 'Both servers read one token and both let their request through; in the lab two thousand of two thousand got past a limit of one hundred' : 'Two servers read the same last token at the same moment'}>
      {lane(100, 'server A')}
      {lane(300, a ? 'store' : 'store: 1')}
      {lane(500, 'server B')}
      {msg(100, 72, 'reads 1', 0.6, T0, false)}
      {msg(500, 72, 'reads 1', 0.9, T0, false)}
      {a && msg(100, 112, 'writes 0', 0.2, t, true)}
      {a && msg(500, 112, 'writes 0', 0.5, t, true)}
      {a && <Decode text="passes" t={t} at={0.9} x={100} y={172} s={17} a="middle" f={C.focus} w={700} />}
      {a && <Decode text="passes" t={t} at={1.1} x={500} y={172} s={17} a="middle" f={C.badText} w={700} />}
      {!a && <T x={300} y={236} s={18} a="middle" f={C.focus} w={700} o={seg(t, 1.5, 1.9)}>who gets it?</T>}
      {a && (
        <In t={t} at={1.5}>
          <T x={40} y={216} s={14} f={C.secondary}>read, write</T>
          <Bar x={190} y={203} w={260 * bars} h={16} full={260} fill={C.bad} />
          <T x={560} y={217} s={17} a="end" f={C.badText} w={700}>2,000</T>
          <T x={40} y={258} s={14} f={C.secondary}>one script</T>
          <Bar x={190} y={245} w={13 * bars} h={16} full={260} fill={C.focus} />
          <T x={560} y={259} s={17} a="end" f={C.focus} w={700}>100</T>
        </In>
      )}
    </Svg>
  );
}

// 12. Three places to keep the count.
export function WhereToCount({ t }: StepCtx) {
  const row = (i: number, at: number, name: string, l1: string, bad: boolean) => (
    <In t={t} at={at}>
      <T x={250} y={64 + i * 146} s={16} f={C.focus} w={700}>{name}</T>
      <T x={250} y={94 + i * 146} s={14} f={bad ? C.badText : C.primary}>{l1}</T>
      {i < 2 && <line x1={40} x2={560} y1={136 + i * 146} y2={136 + i * 146} stroke={C.line} />}
    </In>
  );
  const srv = [0, 1, 2, 3, 4];
  return (
    <Svg h={H} label="One central count makes a hot key, splitting the limit starves an uneven caller, leasing tokens avoids both for large limits">
      {row(0, 0.1, 'one central count', '347,222 a second on 1 key', true)}
      {srv.map((i) => <rect key={`c${i}`} x={50} y={24 + i * 20} width={22} height={12} rx={2} fill={C.secondary} opacity={seg(t, 0.1, 0.4)} />)}
      <rect x={176} y={50} width={40} height={40} rx={4} fill={C.bad} stroke={C.badText} strokeWidth={2} opacity={seg(t, 0.1, 0.4)} />
      {srv.map((i) => { const k = Math.max(0, t - 0.5 - i * 0.16) % 1; return t > 0.5 + i * 0.16 && <circle key={`d${i}`} cx={lerp(74, 174, k)} cy={lerp(30 + i * 20, 70, k)} r={3.5} fill={C.focus} />; })}
      {row(1, 1.7, 'limit ÷ 200 servers', 'caller on 4: 20 of 1,000', true)}
      {Array.from({ length: 40 }, (_, i) => {
        const lit = i === 7 || i === 12 || i === 23 || i === 31;
        return <rect key={`s${i}`} x={50 + (i % 8) * 21} y={170 + Math.floor(i / 8) * 20} width={15} height={12} rx={2} fill={lit && t > 2.3 ? C.focus : C.band} opacity={seg(t, 1.7, 2.1)} />;
      })}
      {row(2, 3.3, 'lease in batches', 'big limits only', false)}
      <rect x={176} y={342} width={40} height={40} rx={4} fill={C.panel} stroke={C.focus} strokeWidth={2} opacity={seg(t, 3.3, 3.6)} />
      {[0, 1, 2].map((i) => {
        const k = easeInOut(seg(t, 3.8 + i * 0.3, 4.6 + i * 0.3));
        return (
          <g key={`l${i}`} opacity={seg(t, 3.3, 3.6)}>
            <rect x={50} y={318 + i * 36} width={28} height={18} rx={2} fill={C.secondary} />
            {t > 3.8 + i * 0.3 && <rect x={lerp(172, 84, k)} y={lerp(354, 321 + i * 36, k)} width={22} height={12} rx={2} fill={C.focus} />}
          </g>
        );
      })}
      <In t={t} at={4.4}><T x={250} y={414} s={14} f={C.secondary}>few calls, bounded error</T></In>
    </Svg>
  );
}

// 13. Leasing tokens.
export function Leasing({ t }: StepCtx) {
  const calls = lerp(347_222, 1_737, easeInOut(seg(t, 2, 3.6)));
  return (
    <Svg h={296} label="Servers take two hundred tokens at a time, so 347,222 central checks a second become 1,737 calls">
      <rect x={160} y={8} width={280} height={42} rx={5} fill={C.panel} stroke={C.focus} strokeWidth={2} opacity={seg(t, 0, 0.3)} />
      <T x={300} y={35} s={15} a="middle" f={C.focus} w={700}>400,000 a second</T>
      {Array.from({ length: 6 }, (_, i) => {
        const x = 52 + i * 87.5;
        const d = 0.4 + (i % 3) * 0.3;
        const q = easeInOut(seg(t, d, d + 0.7));
        const left = 1 - 0.75 * ((i * 0.37 + 0.35) % 1) * seg(t, d + 0.8, 4.6); // each server spends at its own pace
        return (
          <g key={i}>
            <rect x={x} y={98} width={58} height={48} rx={4} fill={C.band} stroke={C.line} />
            {t > d && q < 1 && <rect x={lerp(277, x + 5, q)} y={lerp(54, 103, q)} width={48} height={14} rx={2} fill={C.focus} />}
            {q >= 1 && <rect x={x + 5} y={103 + 38 * (1 - left)} width={48} height={38 * left} rx={2} fill={C.primary} />}
          </g>
        );
      })}
      <T x={300} y={172} s={14} a="middle" f={C.secondary}>each server leases 200 tokens</T>
      <T x={50} y={214} s={14} f={C.secondary}>central calls a second</T>
      <T x={550} y={216} s={28} a="end" f={C.focus} w={700}>{fmt(calls)}</T>
      <Bar x={50} y={230} w={(500 * calls) / 347_222} h={14} full={500} fill={C.focus} />
      <In t={t} at={3.8}>
        <T x={50} y={280} s={14} f={C.secondary}>out on lease</T>
        <T x={550} y={280} s={16} a="end" f={C.second} w={700}>up to 40,000 = 10%</T>
      </In>
    </Svg>
  );
}

// 14. Spend from one tier only when every tier agrees.
export function Tiers({ t }: StepCtx) {
  const names = ['user', 'IP', 'API key', 'global'];
  const tries = Math.min(5, Math.max(0, Math.floor((t - 0.8) / 0.6)));
  const phase = t > 0.8 && tries < 5 ? ((t - 0.8) % 0.6) / 0.6 : -1;
  const lane = (x: number, head: string, left: number, bad: boolean) => (
    <g>
      <T x={x + 120} y={24} s={15} a="middle" f={bad ? C.badText : C.focus} w={700}>{head}</T>
      {names.map((n, i) => (
        <g key={n}>
          <rect x={x} y={38 + i * 42} width={240} height={34} rx={4} fill={C.panel} stroke={i === 3 ? C.badText : C.line} />
          <T x={x + 12} y={60 + i * 42} s={14} f={i === 3 ? C.badText : C.primary}>{n}</T>
          {i === 3 && <T x={x + 228} y={60 + i * 42} s={14} a="end" f={C.badText}>empty</T>}
          {i === 0 && [0, 1, 2, 3, 4].map((j) => <circle key={j} cx={x + 122 + j * 24} cy={55} r={7} fill={j < left ? C.focus : C.band} stroke={C.line} />)}
        </g>
      ))}
    </g>
  );
  return (
    <Svg h={296} label="Debiting tier by tier spends all five of the user's tokens on refused requests; checking first spends none">
      {lane(40, 'debit as you go', 5 - tries, true)}
      {lane(320, 'check all first', 5, false)}
      {phase >= 0 && [30, 310].map((x) => <circle key={x} cx={x} cy={lerp(40, 196, phase)} r={5} fill={C.focus} />)}
      <In t={t} at={4}>
        <T x={160} y={244} s={28} a="middle" f={C.badText} w={700}>0 left</T>
        <T x={440} y={244} s={28} a="middle" f={C.focus} w={700}>5 left</T>
        <T x={300} y={284} s={15} a="middle" f={C.primary}>5 tries, none reached the API</T>
      </In>
      <Reticle x={440} y={235} w={176} h={42} t={t} at={4.3} />
    </Svg>
  );
}

// 15. What fail closed costs.
export function FailClosed({ t, answer }: StepCtx) {
  const a = answer !== null;
  const k = a ? easeOut(seg(t, 0.2, 1.2)) : 0;
  return (
    <Svg h={290} label={a ? 'Failing closed raises downtime from 4.3 to 47.5 minutes a month; so search fails open with a local cap and login fails closed' : 'The limiter sits in front of the API and refuses everything when its store is down'}>
      {!a && (
        <>
          <Box x={30} y={80} w={190} h={84} label="limiter" sub="99.9% up" t={t} at={0.1} hot />
          <Box x={380} y={80} w={190} h={84} label="API" sub="99.99% up" t={t} at={0.4} />
          <Draw pts={[[220, 122], [380, 122]]} t={t} from={0.6} to={1.1} stroke={C.secondary} pen={false} />
          {[0, 1].map((i) => <Dot key={i} pts={[[220, 122], [380, 122]]} t={t} from={0.8 + i * 0.3} to={1.3 + i * 0.3} />)}
          <In t={t} at={1.7}>
            <path d="M286 108L314 136M314 108L286 136" stroke={C.badText} strokeWidth={4} />
            <T x={300} y={222} s={17} a="middle" f={C.badText} w={700}>store down: refuse all</T>
          </In>
        </>
      )}
      {a && (
        <>
          <T x={40} y={24} s={14} f={C.secondary}>minutes down a month</T>
          <T x={40} y={58} s={15} f={C.primary}>API alone</T>
          <Bar x={200} y={45} w={24 * k} h={18} full={260} fill={C.primary} />
          <T x={560} y={60} s={18} a="end" f={C.primary} w={700}>4.3</T>
          <T x={40} y={96} s={15} f={C.badText}>fail closed</T>
          <Bar x={200} y={83} w={260 * k} h={18} full={260} fill={C.bad} />
          <T x={560} y={98} s={18} a="end" f={C.badText} w={700}>{(47.5 * k).toFixed(1)}</T>
          <Box x={40} y={126} w={250} h={76} label="search, reads" sub="open + local cap" t={t} at={1.3} hot />
          <Box x={310} y={126} w={250} h={76} label="login, paid SMS" sub="closed" t={t} at={1.7} />
          <In t={t} at={2.2}>
            <T x={40} y={242} s={14} f={C.secondary}>store slow, not dead: 20 ms waits</T>
            <T x={40} y={274} s={16} f={C.badText} w={700}>{`${count(t, 2.2, 3, 6_944)} requests stuck at peak`}</T>
          </In>
        </>
      )}
    </Svg>
  );
}

// 16. The whole design, each box with the number that earned it.
export function Recap({ t }: StepCtx) {
  const tag = (x: number, y: number, s: string, at: number, a: 'start' | 'middle' | 'end' = 'middle', f: string = C.primary) => <In t={t} at={at}><T x={x} y={y} s={13} a={a} f={f}>{s}</T></In>;
  return (
    <Svg h={H} label="The finished design: local check, leased global tokens, atomic scripts on twenty-seven shards, rules pushed to the gateway">
      <Architecture t={t} at={[0.1, 0.4, 0.7, 1, 1.3]} ys={ROOMY} />
      {tag(382, 69, 'limits, on_failure', 1.8, 'start')}
      {tag(370, 274, 'global tier leased:', 2.3, 'start')}
      {tag(370, 296, '1,737 calls a second', 2.3, 'start', C.focus)}
      {tag(262, 420, 'token bucket in one atomic script', 2.8)}
      {tag(262, 444, '1.8 GB, 1,041,667 checks a second', 2.8, 'middle', C.focus)}
      {tag(72, 264, '429 +', 3.3, 'middle', C.badText)}
      {tag(72, 286, 'Retry-After', 3.3, 'middle', C.badText)}
      {[0, 1, 2].map((i) => <Dot key={i} pts={[[72, 210], [270, 210], [520, 210]]} t={t} from={3.6 + i * 0.3} to={4.6 + i * 0.3} />)}
      <Reticle x={270} y={210} w={184} h={88} t={t} at={5} />
    </Svg>
  );
}

// 17. Three regions, one worldwide limit.
export function Regions({ t, answer }: StepCtx) {
  const a = answer !== null;
  const demand = [600, 300, 100];
  const names = ['US', 'Europe', 'Asia'];
  const k = a ? easeInOut(seg(t, 0.9, 1.9)) : 0;
  const W = 0.44;
  const passed = demand.reduce((n, d) => n + Math.min(d, lerp(333, d, k)), 0);
  return (
    <Svg h={290} label={a ? 'Equal thirds admit 733 of 1,000; shares that follow demand admit all 1,000' : 'One worldwide limit of one thousand a second and three regions with uneven demand'}>
      <T x={40} y={28} s={16} f={C.primary} w={700}>1,000 a second, worldwide</T>
      {demand.map((d, i) => {
        const y = 54 + i * 54;
        const grow = a ? 1 : easeOut(seg(t, 0.2 + i * 0.25, 0.8 + i * 0.25));
        return (
          <g key={names[i]}>
            <T x={40} y={y + 20} s={15} f={C.primary}>{names[i]}</T>
            <rect x={130} y={y} width={d * W * grow} height={28} rx={3} fill={C.secondary} />
            <T x={560} y={y + 20} s={15} a="end" f={C.primary}>{`wants ${d}`}</T>
            {a && <rect x={130} y={y - 5} width={lerp(333, d, k) * W} height={38} rx={3} fill="none" stroke={C.second} strokeWidth={2.5} />}
          </g>
        );
      })}
      {a && (
        <>
          <T x={40} y={234} s={15} f={C.second} w={700}>{k < 0.5 ? 'share: 333 each' : 'share follows demand'}</T>
          <T x={40} y={268} s={15} f={C.primary}>let through</T>
          <T x={552} y={266} s={34} a="end" f={C.focus} w={700}>{fmt(passed)}</T>
          <Reticle x={492} y={254} w={144} h={46} t={t} at={2} />
        </>
      )}
      {!a && <T x={40} y={250} s={16} f={C.focus} w={700} o={seg(t, 1.1, 1.5)}>where does the count live?</T>}
    </Svg>
  );
}
