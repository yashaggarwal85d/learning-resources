import type { ReactNode } from 'react';
import { clamp, easeInOut, easeOut, easeOutExpo, fmt, lerp, seg } from '../../../../../reels/anim';
import { Bar, C, Decode, Draw, Reticle, Svg, T } from '../../../../../reels/kit';
import type { StepCtx } from '../../../../../reels/types';

// The whiteboard (CHAPTER.md): boxes keep their places, white dots are requests, red is a miss storm, a loss or a wrong value,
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


// 1. One point of hit rate.
export function Hook({ t }: StepCtx) {
  const k = easeInOut(seg(t, 1.4, 3));
  const db = lerp(17_361, 34_722, k);
  const X = (v: number) => (480 * v) / 40_000;
  const over = db > 20_000;
  return (
    <Svg h={290} label="The hit rate falls from ninety-nine to ninety-eight percent and the database load doubles past its limit">
      <T x={60} y={30} s={15} f={C.secondary}>cache hits</T>
      <T x={540} y={32} s={26} a="end" f={C.focus} w={700}>{(99 - k).toFixed(1)}%</T>
      <rect x={60} y={46} width={480} height={26} rx={3} fill={C.bad} />
      <rect x={60} y={46} width={480 * (0.99 - 0.01 * k)} height={26} rx={3} fill={C.primary} />
      <T x={60} y={132} s={15} f={C.secondary}>database reads a second</T>
      <rect x={60} y={150} width={480} height={34} rx={3} fill={C.band} />
      <rect x={60} y={150} width={X(db) * easeOut(seg(t, 0.3, 1.1))} height={34} rx={3} fill={over ? C.bad : C.primary} />
      <line x1={60 + X(20_000)} x2={60 + X(20_000)} y1={142} y2={196} stroke={C.focus} strokeWidth={2.4} />
      <T x={60 + X(20_000)} y={220} s={15} a="middle" f={C.primary}>limit 20,000</T>
      <T x={534} y={268} s={32} a="end" f={over ? C.badText : C.focus} w={700}>{fmt(db)}</T>
      <Reticle x={466} y={257} w={160} h={44} t={t} at={3.4} color={C.badText} />
    </Svg>
  );
}

// 2. In, cut, and three targets.
export function Requirements({ t }: StepCtx) {
  const ins = ['get', 'set with an expiry', 'delete', 'add and lose nodes'];
  const outs = ['transactions', 'range queries', 'durability'];
  const targets: [string, string][] = [['99% hits', 'so the database rests'], ['fast', 'under 1 ms at p99'], ['survivable', 'lose any one node']];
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
    <Svg h={H} label="What the cache does, what was cut, and its three targets">
      <T x={40} y={46} s={15} f={C.focus} w={700}>In</T>
      <T x={320} y={46} s={15} f={C.secondary} w={700}>Cut</T>
      {ins.map((s, i) => card(s, i, 40, 0.3 + i * 0.4, false))}
      {outs.map((s, i) => card(s, i, 320, 1.7 + i * 0.4, true))}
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
  const rows: [string, number, string][] = [['requests at peak', 347_222, 'a second'], ['× 5 cached reads', 1_736_111, 'a second'], ['÷ 80,000 a node', 22, 'nodes']];
  return (
    <Svg h={H} label="From three hundred thousand requests a second to twenty-two cache nodes">
      {rows.map(([op, v, unit], i) => {
        const at = 0.3 + i * 1.2, last = i === 2, y = 90 + i * 130;
        return (
          <In key={op} t={t} at={at}>
            <T x={40} y={y - 28} s={15} f={C.secondary}>{op}</T>
            <T x={410} y={y + 22} s={last ? 44 : 28} a="end" f={last ? C.focus : C.primary} w={last ? 700 : 500}>{count(t, at, at + 0.9, v)}</T>
            <T x={428} y={y + 20} s={14} f={last ? C.primary : C.quiet}>{unit}</T>
            {!last && <line x1={40} x2={560} y1={y + 56} y2={y + 56} stroke={C.line} />}
          </In>
        );
      })}
      <Reticle x={300} y={356} w={540} h={104} t={t} at={4.1} />
    </Svg>
  );
}

// 4. Hits against memory: popularity falls as 1/rank over a billion items.
const hitShare = (share: number) => (share <= 0 ? 0 : (Math.log(share * 1e9) + 0.577) / (Math.log(1e9) + 0.577));
export function HitCurve({ t, answer }: StepCtx) {
  const a = answer !== null;
  const X = (s: number) => 80 + 450 * s, Y = (h: number) => 240 - 190 * h;
  const pts: [number, number][] = [[X(0), Y(0)], ...Array.from({ length: 80 }, (_, i): [number, number] => { const s = Math.pow((i + 1) / 80, 3); return [X(s), Y(hitShare(s))]; })];
  const early = pts.filter(([x]) => x <= X(0.105));
  return (
    <Svg h={290} label={a ? 'Ten percent of the items gives eighty-nine percent of hits; ninety-nine percent needs eighty-one percent of the items' : 'The first ten percent of items already gives eighty-nine percent of hits'}>
      <line x1={80} x2={540} y1={240} y2={240} stroke={C.line} />
      <line x1={80} x2={80} y1={40} y2={240} stroke={C.line} />
      <T x={80} y={26} s={15} f={C.secondary}>hits</T>
      <T x={540} y={270} s={15} a="end" f={C.secondary}>share of items cached</T>
      <Draw pts={early} t={a ? 9 : t} from={0.3} to={1.3} w={3.5} pen={!a} />
      <circle cx={X(0.1)} cy={Y(hitShare(0.1))} r={6} fill={C.focus} opacity={a ? 1 : seg(t, 1.2, 1.4)} />
      <T x={X(0.1) + 14} y={Y(hitShare(0.1)) + 30} s={16} f={C.primary} w={700} o={a ? 1 : seg(t, 1.3, 1.6)}>10% gives 89%</T>
      {!a && <T x={400} y={170} s={18} a="middle" f={C.focus} w={700} o={seg(t, 1.8, 2.2)}>99% needs ?</T>}
      {a && (
        <>
          <Draw pts={pts.filter(([x]) => x >= X(0.095))} t={t} from={0.2} to={1.5} w={3.5} />
          <line x1={X(0.81)} x2={X(0.81)} y1={Y(0.99)} y2={240} stroke={C.focus} strokeDasharray="5 5" opacity={seg(t, 1.2, 1.5)} />
          <circle cx={X(0.81)} cy={Y(0.99)} r={6} fill={C.focus} opacity={seg(t, 1.2, 1.4)} />
          <T x={X(0.81) - 20} y={172} s={22} a="end" f={C.focus} w={700} o={seg(t, 1.4, 1.7)}>99% needs 81%</T>
          <T x={X(0.81) - 20} y={204} s={15} a="end" f={C.primary} o={seg(t, 1.7, 2)}>923 GB in all</T>
        </>
      )}
    </Svg>
  );
}

// 5. The read path, then the write path.
export function DataAndApi({ t }: StepCtx) {
  const app: P = [110, 0], db: P = [490, 0];
  const row = (y: number, at: number, title: string, steps: [string, string][], gap: number) => (
    <In t={t} at={at}>
      <T x={40} y={y} s={16} f={C.focus} w={700}>{title}</T>
      {steps.map(([n, s], i) => (
        <In key={n} t={t} at={at + 0.3 + i * gap}>
          <circle cx={54} cy={y + 33 + i * 38} r={12} fill={C.band} stroke={C.line} />
          <T x={54} y={y + 38 + i * 38} s={13} a="middle" f={C.primary}>{n}</T>
          <T x={82} y={y + 38 + i * 38} s={15} f={C.primary}>{s}</T>
        </In>
      ))}
    </In>
  );
  return (
    <Svg h={H} label="The read path: get, on a miss read the database, then set. The write path: write the database, then delete the key">
      {row(40, 0.1, 'read', [['1', 'get(key)'], ['2', 'miss: read the database'], ['3', 'set(key, value, expiry)']], 0.5)}
      <line x1={40} x2={560} y1={190} y2={190} stroke={C.line} />
      {row(224, 2, 'write', [['1', 'update the database'], ['2', 'delete(key)']], 0.6)}
      <In t={t} at={3.4}>
        <line x1={app[0]} x2={db[0]} y1={376} y2={376} stroke={C.line} />
        <Box x={40} y={350} w={140} h={54} label="app" t={t} at={3.4} />
        <Box x={230} y={350} w={140} h={54} label="cache" t={t} at={3.5} hot />
        <Box x={420} y={350} w={140} h={54} label="database" t={t} at={3.6} />
        <T x={300} y={440} s={14} a="middle" f={C.secondary}>only the app talks to both</T>
      </In>
      <Dot pts={[[110, 376], [300, 376]]} t={t} from={4} to={4.5} />
      <Dot pts={[[300, 376], [490, 376]]} t={t} from={4.5} to={5.1} />
    </Svg>
  );
}

// 6 and 15. The architecture: a server with its library, nodes, database.
const NX = [80, 190, 300, 410, 520] as const;
function Nodes({ t, at, y, dead = -1 }: { t: number; at: number; y: number; dead?: number }) {
  return (
    <>
      {NX.map((x, i) => (
        <Box key={x} x={x - 46} y={y - 22} w={92} h={44} label={i === 4 ? '… 22' : `node ${i + 1}`} t={t} at={at + i * 0.12} bad={dead === i} />
      ))}
    </>
  );
}
export function HighLevel({ t }: StepCtx) {
  const dead = t > 3.4 ? 1 : -1;
  const line = t < 1.5 ? 0 : t < 3.2 ? 1 : 2;
  const since = [0.5, 1.5, 3.2][line];
  return (
    <Svg h={300} label="Each API server hashes the key and calls one cache node directly; the database sits behind">
      {NX.map((x, i) => <Draw key={x} pts={[[300, 62], [x, 118]]} t={t} from={0.5 + i * 0.08} to={1 + i * 0.08} stroke={C.line} w={1.4} pen={false} />)}
      <Box x={190} y={10} w={220} h={52} label="API server" sub="hash library" t={t} at={0.1} hot />
      <Nodes t={t} at={0.7} y={140} dead={dead} />
      <Draw pts={[[300, 162], [300, 206]]} t={t} from={2.1} to={2.5} stroke={C.line} w={1.4} pen={false} />
      <Box x={210} y={206} w={180} h={42} label="database" t={t} at={2} />
      <Dot pts={[[300, 62], [410, 118]]} t={t} from={1.5} to={1.9} />
      <Dot pts={[[410, 118], [300, 62]]} t={t} from={1.9} to={2.3} />
      <Dot pts={[[300, 62], [190, 118]]} t={t} from={3.3} to={3.7} fill={C.badText} />
      <Dot pts={[[300, 62], [300, 206]]} t={t} from={3.9} to={4.5} />
      <T x={300} y={284} s={15} a="middle" f={C.primary} o={seg(t, since, since + 0.2)}>
        {['200 servers, one library', 'straight to one node', 'node gone: treat it as a miss'][line]}
      </T>
    </Svg>
  );
}

// 7. Hash mod N: a key stays only if both remainders agree.
export function Modulo({ t, answer }: StepCtx) {
  const a = answer !== null;
  const cells = 92; // 4 of 92 stay, exactly 1 in 23
  const k = a ? easeInOut(seg(t, 0.2, 1.6)) * cells : 0;
  const shown = a ? cells : easeOut(seg(t, 0.2, 1.4)) * cells;
  return (
    <Svg h={290} label={a ? 'Ninety-six percent of keys now live on a different node' : 'Keys placed by hash modulo twenty-two, about to become modulo twenty-three'}>
      <T x={60} y={32} s={17} f={C.primary} w={700}>{a ? 'hash mod 23' : 'hash mod 22'}</T>
      {a ? <T x={534} y={36} s={28} a="end" f={C.badText} w={700}>{fmt(96 * seg(t, 0.2, 1.7))}%</T> : <T x={540} y={32} s={16} a="end" f={C.secondary}>+ 1 node = ?</T>}
      {Array.from({ length: cells }, (_, i) => {
        if (i > shown) return null;
        const stays = i % 23 === 9;
        return <rect key={i} x={60 + (i % 23) * 21} y={64 + Math.floor(i / 23) * 42} width={16} height={32} rx={3} fill={i < k && !stays ? C.bad : C.primary} />;
      })}
      <T x={60} y={264} s={15} f={C.secondary}>{a ? 'red: now on another node, so a miss' : 'each bar: a share of the keys'}</T>
      {a && <Reticle x={498} y={26} w={94} h={42} t={t} at={1.8} color={C.badText} />}
    </Svg>
  );
}

// 8. The ring.
export function RingScene({ t }: StepCtx) {
  const cx = 150, cy = 146, r = 104;
  const at = (deg: number, q = r): P => [cx + q * Math.cos(((deg - 90) * Math.PI) / 180), cy + q * Math.sin(((deg - 90) * Math.PI) / 180)];
  const nodes = [20, 88, 150, 236, 305];
  const grow = easeInOut(seg(t, 2, 3));
  const arc = Array.from({ length: 13 }, (_, i): [number, number] => { const p = at(150 + (i / 12) * 42); return [p[0], p[1]]; });
  const keys = [8, 40, 62, 110, 131, 163, 178, 205, 222, 262, 288, 330, 345];
  return (
    <Svg h={292} label="A new node on the hash ring takes only the keys between it and the node before it">
      <Draw pts={Array.from({ length: 61 }, (_, i): [number, number] => { const p = at(i * 6); return [p[0], p[1]]; })} t={t} from={0.1} to={1} stroke={C.line} w={2} pen={false} />
      <Draw pts={arc} t={t} from={2.2} to={2.9} stroke={C.second} w={8} pen={false} />
      {keys.map((d, i) => { const [x, y] = at(d, r - 20); const moved = d > 150 && d < 192; return <circle key={d} cx={x} cy={y} r={4.5} fill={moved && t > 2.9 ? C.second : C.secondary} opacity={seg(t, 1 + i * 0.05, 1.2 + i * 0.05)} />; })}
      {nodes.map((d, i) => { const [x, y] = at(d); return <rect key={d} x={x - 9} y={y - 9} width={18} height={18} rx={3} fill={C.primary} opacity={rise(t, 0.5 + i * 0.1)} />; })}
      {(() => { const [x, y] = at(192, r + 60 * (1 - grow)); return <rect x={x - 11} y={y - 11} width={22} height={22} rx={3} fill={C.second} opacity={grow} />; })()}
      <In t={t} at={1.2}>
        <T x={310} y={44} s={15} f={C.primary}>dots: keys</T>
        <T x={310} y={70} s={15} f={C.primary}>squares: nodes</T>
      </In>
      <In t={t} at={3.1}>
        <T x={310} y={130} s={34} f={C.second} w={700}>4.3%</T>
        <T x={310} y={158} s={15} f={C.primary}>of keys move</T>
      </In>
      <In t={t} at={3.8}>
        <T x={310} y={212} s={14} f={C.secondary}>fullest node</T>
        <T x={310} y={238} s={14} f={C.primary}>1 point: 3.9×</T>
        <T x={310} y={264} s={14} f={C.focus} w={700}>150 points: 1.2×</T>
      </In>
    </Svg>
  );
}

// 9. A scan against LRU and LFU.
export function Eviction({ t }: StepCtx) {
  const k = easeInOut(seg(t, 2.4, 3.6));
  const lane = (y: number, name: string, a: number, b: number, bad: boolean) => {
    const v = lerp(a, b, k) * easeOut(seg(t, 0.3, 1.2));
    return (
      <>
        <T x={40} y={y} s={17} f={C.focus} w={700}>{name}</T>
        <T x={560} y={y + 2} s={26} a="end" f={bad && k > 0.3 ? C.badText : C.focus} w={700}>{v.toFixed(1)}%</T>
        <rect x={40} y={y + 18} width={520} height={34} rx={4} fill={C.band} />
        <rect x={40} y={y + 18} width={5.2 * v} height={34} rx={4} fill={bad && k > 0.3 ? C.bad : C.primary} />
        <line x1={40 + 5.2 * a} x2={40 + 5.2 * a} y1={y + 10} y2={y + 60} stroke={C.focus} strokeWidth={2} opacity={seg(t, 1.1, 1.4)} />
      </>
    );
  };
  return (
    <Svg h={H} label="During a scan the LRU hit rate falls from seventy-two to fifty-eight percent; LFU loses about one point">
      {lane(50, 'LRU: oldest read goes', 71.8, 58.1, true)}
      {lane(180, 'LFU: rarest read goes', 77.3, 75.9, false)}
      <In t={t} at={1.5}>
        <T x={40} y={304} s={15} f={C.secondary}>a scan reads every item once</T>
        {Array.from({ length: 26 }, (_, i) => <rect key={i} x={40 + i * 20} y={320} width={15} height={24} rx={2} fill={i < 26 * seg(t, 1.8, 3.6) ? C.second : C.band} />)}
      </In>
      <In t={t} at={3.9}>
        <T x={40} y={396} s={15} f={C.primary}>white line: before the scan</T>
        <T x={40} y={426} s={14} f={C.quiet}>room for 10% of the items</T>
      </In>
    </Svg>
  );
}

// 10. Three write policies.
export function WritePolicies({ t }: StepCtx) {
  const lane = (y: number, at: number, name: string, c: string, d: string, cost: string, bad: boolean) => (
    <In t={t} at={at}>
      <T x={40} y={y} s={16} f={C.focus} w={700}>{name}</T>
      <T x={560} y={y} s={14} a="end" f={bad ? C.badText : C.secondary}>{cost}</T>
      <rect x={40} y={y + 14} width={250} height={34} rx={4} fill={C.panel} stroke={C.line} />
      <rect x={310} y={y + 14} width={250} height={34} rx={4} fill={C.panel} stroke={bad ? C.badText : C.line} strokeDasharray={bad ? '5 4' : undefined} />
      <T x={54} y={y + 36} s={14} f={C.primary}>{c}</T>
      <T x={324} y={y + 36} s={14} f={bad ? C.badText : C.primary}>{d}</T>
      <rect x={40} y={y + 45} width={250 * easeOut(seg(t, at + 0.3, at + 0.7))} height={3} fill={C.focus} />
      <rect x={310} y={y + 45} width={250 * easeOut(seg(t, at + 0.7, at + (bad ? 1.8 : 1.1)))} height={3} fill={bad ? C.badText : C.focus} />
    </In>
  );
  return (
    <Svg h={290} label="Cache-aside writes the database then deletes; write-through writes both; write-behind writes the cache and saves later">
      {lane(28, 0.1, 'cache-aside', '1 database', '2 delete key', 'next read slow', false)}
      {lane(122, 1.3, 'write-through', '1 database', '2 cache', 'every write slow', false)}
      {lane(216, 2.6, 'write-behind', '1 cache', '2 later: database', '10,000 at risk', true)}
    </Svg>
  );
}

// 11. The stampede, as measured.
export function Stampede({ t, answer }: StepCtx) {
  const a = answer !== null;
  const lit = a ? Math.floor(easeInOut(seg(t, 0.2, 1.2)) * 200) : 0;
  const shown = a ? 200 : Math.floor(easeOut(seg(t, 0.2, 1.3)) * 200);
  const one = a ? easeOut(seg(t, 1.5, 2)) : 0;
  return (
    <Svg h={290} label={a ? 'All two hundred clients rebuild the key at once; with a lock only one does' : 'Two hundred clients read one key that has just expired'}>
      <T x={60} y={28} s={15} f={C.secondary}>{a ? 'rebuilding at once' : '200 clients, one key'}</T>
      {Array.from({ length: shown }, (_, i) => (
        <rect key={i} x={60 + (i % 25) * 19.3} y={44 + Math.floor(i / 25) * 15} width={15} height={11} rx={2} fill={i < lit ? C.bad : C.primary} />
      ))}
      {!a && <T x={300} y={222} s={20} a="middle" f={C.focus} w={700} o={seg(t, 1.5, 1.9)}>key expired</T>}
      {a && (
        <>
          <T x={60} y={208} s={16} f={C.primary}>no protection</T>
          <T x={540} y={210} s={28} a="end" f={C.badText} w={700}>{lit}</T>
          <In t={t} at={1.5}>
            <T x={60} y={258} s={16} f={C.primary}>with a lock</T>
            <T x={540} y={262} s={28} a="end" f={C.focus} w={700} o={one}>1</T>
          </In>
          <Reticle x={531} y={252} w={44} h={42} t={t} at={2.1} />
        </>
      )}
    </Svg>
  );
}

// 12. Soft and hard expiry.
export function SoftTtl({ t }: StepCtx) {
  const X = (s: number) => 50 + 500 * s;
  const now = easeInOut(seg(t, 0.6, 3)) * 0.78;
  return (
    <Svg h={H} label="After the soft expiry one client refreshes while the old value is still served; the hard expiry is never reached">
      <T x={50} y={40} s={16} f={C.focus} w={700}>one key over time</T>
      <rect x={X(0)} y={92} width={X(0.55) - X(0)} height={44} fill={C.primary} />
      <rect x={X(0.55)} y={92} width={X(1) - X(0.55)} height={44} fill={C.band} stroke={C.line} />
      <T x={X(0.27)} y={120} s={15} a="middle" f={C.ink} w={700}>fresh</T>
      <T x={X(0.78)} y={120} s={15} a="middle" f={C.primary}>old, still served</T>
      <T x={X(0.55)} y={80} s={14} a="middle" f={C.primary}>soft expiry</T>
      <T x={X(1)} y={80} s={14} a="end" f={C.secondary}>hard</T>
      <line x1={X(now)} x2={X(now)} y1={86} y2={196} stroke={C.focus} strokeWidth={2.4} />
      <T x={clamp(X(now), 70, 520)} y={216} s={14} a="middle" f={C.focus}>now</T>
      <rect x={X(0.57)} y={152} width={(X(0.72) - X(0.57)) * seg(now, 0.57, 0.72)} height={22} rx={3} fill={C.second} />
      <T x={X(0.55) - 10} y={168} s={14} a="end" f={C.second} o={seg(now, 0.56, 0.6)}>one refresh</T>
      <In t={t} at={3.2}>
        <line x1={50} x2={550} y1={250} y2={250} stroke={C.line} />
        <T x={50} y={284} s={15} f={C.secondary}>most rebuilds at once, 200 clients</T>
      </In>
      {([['no protection', 200, C.bad, C.badText], ['random early refresh', 41, C.primary, C.primary], ['a lock', 1, C.focus, C.focus]] as const).map(([s, v, fill, f], i) => (
        <In key={s} t={t} at={3.5 + i * 0.35}>
          <T x={50} y={320 + i * 46} s={14} f={C.primary}>{s}</T>
          <Bar x={300} y={306 + i * 46} w={Math.max(2, (190 * v) / 200) * easeOut(seg(t, 3.6 + i * 0.35, 4.3 + i * 0.35))} h={18} full={190} fill={fill} />
          <T x={550} y={321 + i * 46} s={18} a="end" f={f} w={700}>{v}</T>
        </In>
      ))}
    </Svg>
  );
}

// 13. The late fill.
export function LateFill({ t, answer }: StepCtx) {
  const a = answer !== null;
  const T0 = a ? 9 : t;
  const lane = (x: number, name: string) => (
    <In t={T0} at={0.1}>
      <line x1={x} x2={x} y1={34} y2={a ? 176 : 232} stroke={C.line} />
      <T x={x} y={22} s={15} a="middle" f={C.primary} w={700}>{name}</T>
    </In>
  );
  const msg = (x1: number, x2: number, y: number, s: string, at: number, clock: number, f: string = C.primary) => (
    <>
      <Draw pts={[[x1, y], [x2, y]]} t={clock} from={at} to={at + 0.4} stroke={f} w={2.2} />
      <T x={(x1 + x2) / 2} y={y - 7} s={14} a="middle" f={f} o={seg(clock, at + 0.2, at + 0.5)}>{s}</T>
    </>
  );
  const A = 70, K = 235, D = 385, B = 535;
  return (
    <Svg h={290} label={a ? 'The late fill writes forty-two over the delete; the database holds forty-three' : 'A reads forty-two, B writes forty-three and deletes the key, and the fill from A is still on its way'}>
      {lane(A, 'A')}{lane(K, 'cache')}{lane(D, 'database')}{lane(B, 'B')}
      {msg(D, A, 62, 'reads 42', 0.5, T0)}
      {msg(B, D, 96, 'writes 43', 1.2, T0)}
      {msg(B, K, 130, 'deletes the key', 1.9, T0)}
      {!a && <T x={(A + K) / 2} y={176} s={15} a="middle" f={C.focus} w={700} o={seg(t, 2.6, 3)}>42 arrives</T>}
      {a && msg(A, K, 166, 'sets 42', 0.3, t, C.badText)}
      {a && (
        <>
          <In t={t} at={0.9}>
            <T x={40} y={212} s={15} f={C.secondary}>cache</T>
            <T x={130} y={214} s={24} f={C.badText} w={700}>42</T>
            <T x={300} y={212} s={15} f={C.secondary}>database</T>
            <T x={430} y={214} s={24} f={C.focus} w={700}>43</T>
          </In>
          <In t={t} at={1.7}>
            <line x1={40} x2={560} y1={234} y2={234} stroke={C.line} />
            <T x={40} y={266} s={15} f={C.focus} w={700}>with a lease: fill refused</T>
          </In>
          <Reticle x={148} y={206} w={60} h={36} t={t} at={2.2} color={C.badText} />
        </>
      )}
    </Svg>
  );
}

// 14. A node dies.
export function NodeDies({ t }: StepCtx) {
  const dead = t > 0.9;
  const db = lerp(17_361, 95_486, easeInOut(seg(t, 1.2, 2.8)));
  const X = (v: number) => (480 * v) / 100_000;
  return (
    <Svg h={290} label="One of twenty-two nodes dies and the database goes from seventeen thousand to ninety-five thousand reads a second">
      {Array.from({ length: 22 }, (_, i) => {
        const bad = i === 8 && dead;
        return <rect key={i} x={60 + i * 22} y={lerp(20, 30, rise(t, i * 0.02)) } width={17} height={44} rx={3} fill={bad ? C.bad : C.primary} stroke={bad ? C.badText : 'none'} opacity={rise(t, i * 0.02)} />;
      })}
      <T x={60} y={104} s={15} f={C.secondary}>22 nodes, one gone</T>
      {[0, 1, 2, 3, 4].map((i) => <Dot key={i} pts={[[244, 78], [60 + X(db) * 0.9, 150]]} t={t} from={1.1 + i * 0.3} to={1.7 + i * 0.3} fill={C.badText} />)}
      <rect x={60} y={152} width={480} height={34} rx={3} fill={C.band} />
      <rect x={60} y={152} width={X(db)} height={34} rx={3} fill={db > 20_000 ? C.bad : C.primary} />
      <line x1={60 + X(20_000)} x2={60 + X(20_000)} y1={144} y2={196} stroke={C.focus} strokeWidth={2.4} />
      <T x={60 + X(20_000)} y={220} s={15} a="middle" f={C.primary}>limit 20,000</T>
      <T x={534} y={226} s={30} a="end" f={db > 20_000 ? C.badText : C.focus} w={700}>{fmt(db)}</T>
      <Reticle x={468} y={216} w={156} h={42} t={t} at={3} color={C.badText} />
      <T x={60} y={272} s={15} f={C.focus} w={700} o={seg(t, 3.6, 4)}>spare pool + a limit on queries</T>
    </Svg>
  );
}

// 15. The whole design.
export function Recap({ t }: StepCtx) {
  const tag = (x: number, y: number, s: string, at: number, f: string = C.primary, a: 'start' | 'middle' | 'end' = 'middle') => <In t={t} at={at}><T x={x} y={y} s={14} a={a} f={f}>{s}</T></In>;
  return (
    <Svg h={H} label="The finished design: a hash library in each server, twenty-two nodes, a spare pool, a query limit and the database">
      {NX.map((x, i) => <Draw key={x} pts={[[300, 84], [x, 158]]} t={t} from={0.4 + i * 0.08} to={0.9 + i * 0.08} stroke={C.line} w={1.4} pen={false} />)}
      <Box x={190} y={28} w={220} h={56} label="API server" sub="ring + 1 s copy" t={t} at={0.1} hot />
      <Nodes t={t} at={0.7} y={180} />
      {tag(300, 236, '923 GB, 99% hits, LFU, leases', 1.8, C.focus)}
      <Draw pts={[[300, 250], [300, 300]]} t={t} from={2.2} to={2.6} stroke={C.line} w={1.4} pen={false} />
      <Box x={190} y={300} w={220} h={56} label="database" sub="at most 20,000 a second" t={t} at={2.4} />
      <Box x={34} y={300} w={130} h={56} label="spare pool" sub="1%" t={t} at={3} />
      {tag(300, 396, 'write here first, then delete the key', 3.6)}
      {tag(300, 428, 'every key expires', 4.1, C.secondary)}
      {[0, 1, 2].map((i) => <Dot key={i} pts={[[300, 84], [NX[i + 1], 158], [300, 84]]} t={t} from={4.2 + i * 0.3} to={5 + i * 0.3} />)}
      <Reticle x={300} y={180} w={556} h={68} t={t} at={5} />
    </Svg>
  );
}

// 16. One celebrity key.
export function HotKey({ t, answer }: StepCtx) {
  const a = answer !== null;
  const load = a ? lerp(300_000, 200, easeInOut(seg(t, 0.8, 2))) : 300_000 * easeOut(seg(t, 0.3, 1.5));
  const X = (v: number) => (480 * v) / 320_000;
  const over = load > 80_000;
  return (
    <Svg h={290} label={a ? 'A one-second copy in each of two hundred servers leaves the node two hundred reads a second' : 'One key gets three hundred thousand reads a second on a node that does eighty thousand'}>
      <T x={60} y={30} s={15} f={C.secondary}>{a ? '200 servers, a copy in each' : '200 servers, no copy'}</T>
      {Array.from({ length: 50 }, (_, i) => <rect key={i} x={60 + (i % 25) * 19.3} y={44 + Math.floor(i / 25) * 18} width={15} height={13} rx={2} fill={a && i < 50 * seg(t, 0.1, 0.9) ? C.second : C.band} stroke={C.line} />)}
      <T x={60} y={122} s={15} f={C.secondary}>reads of this key on its node</T>
      <rect x={60} y={138} width={480} height={34} rx={3} fill={C.band} />
      <rect x={60} y={138} width={Math.max(2.4, X(load))} height={34} rx={3} fill={over ? C.bad : C.focus} />
      <line x1={60 + X(80_000)} x2={60 + X(80_000)} y1={130} y2={182} stroke={C.focus} strokeWidth={2.4} />
      <T x={60 + X(80_000)} y={206} s={15} a="middle" f={C.primary}>limit 80,000</T>
      <T x={534} y={262} s={32} a="end" f={over ? C.badText : C.focus} w={700}>{fmt(load)}</T>
      {a && <T x={60} y={260} s={15} f={C.second} o={seg(t, 1.8, 2.1)}>up to 1 s older</T>}
      {a && <Reticle x={496} y={251} w={104} h={44} t={t} at={2.2} />}
    </Svg>
  );
}
