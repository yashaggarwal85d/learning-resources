import type { StepCtx } from '../../../../../reels/types';
import { clamp, easeOut, fmt, seg } from '../../../../../reels/anim';
import { C, Draw, Svg, T } from '../../../../../reels/kit';

// Colour grammar (this chapter's CHAPTER.md): caramel marks characters/states currently being compared or built;
// cherry marks a confirmed match or a dead end abandoned; cinnamon marks a second distinct role (the engine being
// compared against, the alternative count). Every number here is examples.py's own, re-run and printed by that
// script: backtracking calls and NFA total-live-states-visited for n = 1..14 on the a?^n a^n family; the lazy-DFA
// cache's build/hit counts on "ab|a" against "aab"; the (a+)+ evil-regex call counts at k = 4, 8, 12, 16, 20.

const log10 = (x: number) => Math.log(x) / Math.LN10;
type Pt = readonly [number, number];

// ---------------------------------------------------------------------------------------------------------------------
// 1 · ReDoSHook. Two counters climb together: backtracking calls on a?^14 a^14 (163,864, doubling-shaped) against
// NFA-simulation steps on the same pattern (14, one per character, done).
export function ReDoSHook({ t }: StepCtx) {
  const BT_FINAL = 163864;
  const NFA_FINAL = 14;
  const k = easeOut(seg(t, 0.4, 3.2));
  const bt = Math.round(Math.pow(BT_FINAL, k));
  const nfa = Math.round(NFA_FINAL * k);
  const barW = (n: number, max: number) => clamp(log10(Math.max(n, 1)) / log10(max), 0, 1) * 480;
  return (
    <Svg label="Two engines on the same pattern, a 14-deep chain of optional a's followed by 14 required a's. The backtracking engine's call count climbs to 163,864. The NFA-simulation engine's step count climbs to 14 and stops." h={300}>
      <T x={300} y={36} s={14} f={C.crema} a="middle" serif>same pattern, same input</T>
      <T x={60} y={90} s={13} f={C.cinnamon}>backtracking engine</T>
      <rect x={60} y={104} width={480} height={16} rx={3} fill={C.cocoa} />
      <rect x={60} y={104} width={Math.max(3, barW(bt, BT_FINAL))} height={16} rx={3} fill={C.cinnamon} />
      <T x={60} y={142} s={22} f={C.cinnamon} w={600}>{fmt(bt)} calls</T>

      <T x={60} y={200} s={13} f={C.caramel}>NFA-simulation engine</T>
      <rect x={60} y={214} width={480} height={16} rx={3} fill={C.cocoa} />
      <rect x={60} y={214} width={Math.max(3, (nfa / NFA_FINAL) * 480)} height={16} rx={3} fill={C.caramel} />
      <T x={60} y={252} s={22} f={C.caramel} w={600}>{nfa} steps{nfa >= NFA_FINAL ? ', done' : ''}</T>
    </Svg>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// 2 · ThompsonConstruction. `ab|a` compiled to its 8-state NFA: a branch into two chains, joined at one accept state.
const TC_STATES: Record<string, Pt> = {
  start: [60, 150],
  a0: [190, 80], b0: [330, 80], acc1: [460, 80],
  a1: [260, 220],
  accept: [540, 150],
};
const TC_EDGES: { from: Pt; to: Pt; label?: string; dashed?: boolean }[] = [
  { from: TC_STATES.start, to: TC_STATES.a0, dashed: true },
  { from: TC_STATES.a0, to: TC_STATES.b0, label: 'a' },
  { from: TC_STATES.b0, to: TC_STATES.acc1, label: 'b' },
  { from: TC_STATES.acc1, to: TC_STATES.accept, dashed: true },
  { from: TC_STATES.start, to: TC_STATES.a1, dashed: true },
  { from: TC_STATES.a1, to: TC_STATES.accept, label: 'a' },
];
export function ThompsonConstruction({ t }: StepCtx) {
  const n = TC_EDGES.length;
  return (
    <Svg label="The pattern ab-or-a compiled to an NFA: a branch state splits into two chains, 'a then b' on top and 'a' alone below, both rejoining at one accept state. Dashed arrows are epsilon transitions; solid arrows are labelled by the character they consume." h={320}>
      <T x={300} y={30} s={14} f={C.crema} a="middle" serif>`ab|a`, built fragment by fragment</T>
      {TC_EDGES.map((e, i) => {
        const a = 0.4 + i * 0.35, b = a + 0.3;
        return <Draw key={i} pts={[e.from, e.to]} t={t} from={a} to={b} stroke={e.dashed ? C.taupe : C.caramel} dash={e.dashed ? '4 4' : undefined} />;
      })}
      {TC_EDGES.map((e, i) => {
        const b = 0.4 + i * 0.35 + 0.3;
        if (!e.label) return null;
        const mx = (e.from[0] + e.to[0]) / 2, my = (e.from[1] + e.to[1]) / 2 - 10;
        return <T key={i} x={mx} y={my} s={14} f={C.caramel} a="middle" o={easeOut(seg(t, b, b + 0.2))}>{e.label}</T>;
      })}
      {Object.entries(TC_STATES).map(([name, [x, y]], i) => (
        <g key={name} opacity={easeOut(seg(t, 0.2, 0.5))}>
          <circle cx={x} cy={y} r={10} fill={name === 'start' || name === 'accept' ? C.crema : C.band} stroke={C.latte} strokeWidth={1.5} />
        </g>
      ))}
      <T x={60} y={280} s={12} f={C.taupe} o={easeOut(seg(t, n * 0.35 + 0.5, n * 0.35 + 0.9))}>8 states — size tracks the pattern, not the strings it matches</T>
    </Svg>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// 3 · MultiStatePredict. The live-state set on "a" narrowing from the two branch starts to the one accept state —
// nothing is tried and undone, the set just shrinks.
export function MultiStatePredict({ t }: StepCtx) {
  const step = easeOut(seg(t, 0.4, 1.4));
  return (
    <Svg label="Reading the single character a: the live-state set starts at both branch starts and narrows to the shared accept state. Nothing branches into an alternate search to retry." h={260}>
      <T x={300} y={40} s={14} f={C.crema} a="middle" serif>live states while reading "a"</T>
      <T x={150} y={120} s={16} f={C.caramel} a="middle" o={1 - step}>{'{ a0, a1 }'}</T>
      <T x={150} y={120} s={16} f={C.caramel} a="middle" o={step}>{'{ accept }'}</T>
      <T x={150} y={160} s={12} f={C.taupe} a="middle">before reading "a" → after</T>
      <T x={450} y={120} s={13} f={C.taupe} a="middle">one set, never a branch to retry</T>
    </Svg>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// 4 · NFASimulationTrace. "ab|a" against "ab" and "a": the live-state set redrawn after each character, one step
// per character, both finishing exactly when the input runs out.
export function NFASimulationTrace({ t }: StepCtx) {
  const RUNS = [
    { text: 'ab', sets: ['{a0,a1}', '{b0}', '{accept}'], y: 90 },
    { text: 'a', sets: ['{a0,a1}', '{accept}'], y: 190 },
  ];
  return (
    <Svg label="Simulating ab-or-a against ab and against a: the live-state set is redrawn after each character, reaching the accept state after exactly as many steps as characters." h={260}>
      {RUNS.map((run, ri) => {
        const idx = Math.min(run.sets.length - 1, Math.floor(clamp((t - 0.3 - ri * 0.2) / 0.6, 0, run.sets.length - 1)));
        return (
          <g key={ri}>
            <T x={40} y={run.y} s={13} f={C.latte}>"{run.text}"</T>
            {run.sets.map((s, i) => (
              <T key={i} x={140 + i * 150} y={run.y} s={14} f={i === idx ? C.caramel : i < idx ? C.taupe : C.mocha} o={i <= idx ? 1 : 0.2}>{s}</T>
            ))}
          </g>
        );
      })}
      <T x={300} y={240} s={12} f={C.taupe} a="middle" o={easeOut(seg(t, 1.6, 2.0))}>one step per character — every time</T>
    </Svg>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// 5 · ComplexityMeasured. Backtracking calls (doubling) vs. NFA total-live-states (polynomial) across n, log scale.
const CM_N = [4, 7, 10, 14];
const CM_BT = [84, 842, 8208, 163864];
const CM_NFA = [68, 182, 350, 658];
export function ComplexityMeasured({ t }: StepCtx) {
  const MAX = CM_BT[CM_BT.length - 1];
  const wOf = (n: number) => (log10(n) / log10(MAX)) * 460;
  return (
    <Svg label="Four bars on a log scale, for n = 4, 7, 10 and 14: backtracking calls climb from 84 to 163,864; NFA total work climbs from 68 to 658 — a different shape of curve, not a bigger version of the same one." h={300}>
      <T x={300} y={26} s={13} f={C.crema} a="middle" serif>work measured on the a?ⁿaⁿ family</T>
      {CM_N.map((n, i) => {
        const y = 50 + i * 58;
        const reveal = easeOut(seg(t, 0.3 + i * 0.3, 0.3 + i * 0.3 + 0.4));
        return (
          <g key={n}>
            <T x={30} y={y + 11} s={12} f={C.taupe}>n={n}</T>
            <rect x={70} y={y} width={460} height={10} rx={2} fill={C.cocoa} />
            <rect x={70} y={y} width={Math.max(3, wOf(CM_NFA[i]) * reveal)} height={10} rx={2} fill={C.caramel} />
            <rect x={70} y={y + 14} width={460} height={10} rx={2} fill={C.cocoa} />
            <rect x={70} y={y + 14} width={Math.max(3, wOf(CM_BT[i]) * reveal)} height={10} rx={2} fill={C.cinnamon} />
            <T x={540} y={y + 10} s={11} f={C.caramel}>{fmt(CM_NFA[i])}</T>
            <T x={540} y={y + 24} s={11} f={C.cinnamon}>{fmt(CM_BT[i])}</T>
          </g>
        );
      })}
    </Svg>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// 6 · SubsetConstruction. The three live-state sets from step 4's "ab" trace, relabelled as single DFA nodes.
export function SubsetConstruction({ t }: StepCtx) {
  const nodes: { x: number; y: number; label: string }[] = [
    { x: 100, y: 150, label: '{a0,a1}' },
    { x: 300, y: 150, label: '{b0}' },
    { x: 500, y: 150, label: '{accept}' },
  ];
  return (
    <Svg label="The same three live-state sets, each redrawn as a single DFA node; the transition between them is the same work, done at a different time." h={260}>
      <T x={300} y={40} s={14} f={C.crema} a="middle" serif>one set, one DFA state</T>
      <Draw pts={[[nodes[0].x + 24, nodes[0].y], [nodes[1].x - 24, nodes[1].y]]} t={t} from={0.5} to={0.9} stroke={C.caramel} />
      <Draw pts={[[nodes[1].x + 24, nodes[1].y], [nodes[2].x - 24, nodes[2].y]]} t={t} from={1.0} to={1.4} stroke={C.caramel} />
      <T x={210} y={135} s={13} f={C.caramel} a="middle" o={easeOut(seg(t, 0.7, 1.0))}>a</T>
      <T x={410} y={135} s={13} f={C.caramel} a="middle" o={easeOut(seg(t, 1.2, 1.5))}>b</T>
      {nodes.map((n, i) => (
        <g key={i} opacity={easeOut(seg(t, 0.2, 0.5))}>
          <rect x={n.x - 50} y={n.y - 18} width={100} height={36} rx={6} fill={C.band} stroke={C.latte} />
          <T x={n.x} y={n.y + 5} s={12} f={C.crema} a="middle">{n.label}</T>
        </g>
      ))}
      <T x={300} y={230} s={12} f={C.taupe} a="middle" o={easeOut(seg(t, 1.6, 2.0))}>a DFA never tracks a set — the set is the state</T>
    </Svg>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// 7 · LazyDFAPredict: minimal visual for the predict step.
export function LazyDFAPredict({ t }: StepCtx) {
  const reveal = easeOut(seg(t, 0.3, 1.0));
  return (
    <Svg label="Two options: build every DFA state ahead of time, or build only the states a match actually reaches, caching each one." h={220}>
      <T x={300} y={70} s={14} f={C.crema} a="middle" serif>build every state — or only what's reached?</T>
      <T x={300} y={140} s={13} f={C.taupe} a="middle" o={reveal}>a full DFA can have exponentially many states</T>
    </Svg>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// 8 · LazyDFACache. Matching "(ab)*" against a run of ten repeated "ab"s: three states built once,
// then every one of the remaining eighteen characters is a cache hit.
const LAZY_STEPS = [
  { ch: 'a', built: true },
  { ch: 'b', built: true },
  { ch: 'a', built: true },
  { ch: 'b', built: false },
  { ch: 'a', built: false },
  { ch: 'b', built: false },
];
export function LazyDFACache({ t }: StepCtx) {
  const idx = Math.min(LAZY_STEPS.length - 1, Math.floor(clamp((t - 0.4) / 0.55, 0, LAZY_STEPS.length - 1)));
  const builtSoFar = LAZY_STEPS.slice(0, idx + 1).filter((s) => s.built).length;
  return (
    <Svg label="Matching ten repeated a-b pairs against the pattern (ab)-star: the first three characters each build a new cached state, and every character after that is a cache hit on one of those same three states." h={260}>
      <T x={300} y={30} s={13} f={C.crema} a="middle" serif>matching "ab" repeated ten times</T>
      {LAZY_STEPS.map((s, i) => (
        <g key={i} opacity={i <= idx ? 1 : 0.25}>
          <T x={90 + i * 85} y={100} s={15} f={C.caramel} a="middle">"{s.ch}"</T>
          <T x={90 + i * 85} y={126} s={11} f={i === idx ? (s.built ? C.caramel : C.cinnamon) : C.taupe} a="middle">{i <= idx ? (s.built ? 'build' : 'hit') : ''}</T>
        </g>
      ))}
      <T x={300} y={185} s={12} f={C.taupe} a="middle">first cycle, then repeats →</T>
      <T x={300} y={225} s={15} f={C.crema} a="middle">{idx >= 0 ? `${builtSoFar} state${builtSoFar === 1 ? '' : 's'} built, ${idx + 1} of 20 read` : ''}</T>
    </Svg>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// 9 · EvilRegexReveal. (a+)+ against a non-matching input: backtracking calls at k = 4, 8, 12, 16, 20 trailing a's.
const EVIL_K = [4, 8, 12, 16, 20];
const EVIL_CALLS = [78, 1278, 20478, 327678, 5242878];
export function EvilRegexReveal({ t }: StepCtx) {
  const MAX = EVIL_CALLS[EVIL_CALLS.length - 1];
  const wOf = (n: number) => (log10(n) / log10(MAX)) * 440;
  return (
    <Svg label="The pattern (a+)+ against inputs ending in a non-matching character, with 4, 8, 12, 16 and 20 leading a's: call counts climb from 78 to over five million, each four extra a's costing vastly more than four times the work." h={300}>
      <T x={300} y={24} s={13} f={C.crema} a="middle" serif>`(a+)+` against a non-matching tail</T>
      {EVIL_K.map((k, i) => {
        const y = 48 + i * 42;
        const reveal = easeOut(seg(t, 0.3 + i * 0.3, 0.3 + i * 0.3 + 0.4));
        return (
          <g key={k}>
            <T x={40} y={y + 11} s={12} f={C.taupe}>{k} a's</T>
            <rect x={100} y={y} width={440} height={12} rx={3} fill={C.cocoa} />
            <rect x={100} y={y} width={Math.max(3, wOf(EVIL_CALLS[i]) * reveal)} height={12} rx={3} fill={C.cherryText} />
            <T x={550} y={y + 11} s={12} f={C.cherryText}>{fmt(EVIL_CALLS[i])}</T>
          </g>
        );
      })}
    </Svg>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// 10 · LinearEnginesTradeoff. Two columns: automaton engines vs backtracking engines, one feature splitting them.
export function LinearEnginesTradeoff({ t }: StepCtx) {
  const reveal = easeOut(seg(t, 0.3, 0.8));
  const arrow = easeOut(seg(t, 1.0, 1.4));
  return (
    <Svg label="Two columns: automaton engines (RE2, Rust regex) guarantee linear time but drop backreferences; backtracking engines keep backreferences but have no guarantee against an adversarial pattern and input." h={280}>
      <g opacity={reveal}>
        <T x={150} y={40} s={14} f={C.caramel} a="middle" serif>RE2, Rust regex</T>
        <T x={150} y={70} s={12} f={C.crema} a="middle">linear-time guarantee</T>
        <T x={150} y={92} s={12} f={C.taupe} a="middle">no backreferences</T>

        <T x={450} y={40} s={14} f={C.cinnamon} a="middle" serif>backtracking engines</T>
        <T x={450} y={70} s={12} f={C.crema} a="middle">backreferences, lookaround</T>
        <T x={450} y={92} s={12} f={C.taupe} a="middle">no worst-case guarantee</T>
      </g>
      <T x={300} y={170} s={13} f={C.crema} a="middle" o={arrow}>backreferences need to know *which path* matched —</T>
      <T x={300} y={192} s={13} f={C.crema} a="middle" o={arrow}>reachability throws path identity away on purpose</T>
    </Svg>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// 11 · Recap.
export function Recap({ t }: StepCtx) {
  const lines = [
    'Thompson’s construction: pattern → graph',
    'simulate the whole set: no guessing, read once',
    'lazy DFA: cache what’s actually visited',
    'backtracking: pay for guessing wrong',
  ];
  return (
    <Svg label="Four lines: Thompson's construction, simulating the whole state set, the lazy DFA, and catastrophic backtracking — with a line forward to intervals and geometry, next." h={280}>
      {lines.map((l, i) => (
        <T key={i} x={60} y={70 + i * 36} s={14} f={C.crema} o={easeOut(seg(t, 0.3 + i * 0.4, 0.3 + i * 0.4 + 0.4))} serif>{l}</T>
      ))}
      <T x={60} y={240} s={13} f={C.caramel} o={easeOut(seg(t, 2.2, 2.6))}>next: where something sits on a timeline, or a plane</T>
    </Svg>
  );
}
