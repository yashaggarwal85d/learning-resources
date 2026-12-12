import type { StepCtx } from '../../../../../reels/types';
import { seg, easeOut, easeOutExpo } from '../../../../../reels/anim';
import { C, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md): crema = the structure under argument; caramel (white, focus) = the
// thing being checked right now (an invariant, a measure, a crash); cherry/cherryText = a real,
// verified failure; cinnamon (rare) = the oracle / brute-force comparison side. Every number here
// is examples.py's own pinned output (Python 3.13.18): quickselect on 5,000 all-duplicates, k=2500,
// takes 2,501 iterations vs. 19 on a random array of the same size (132x more); the hash map's
// resize invariant held across 10 resizes over 5,000 inserts; three real crashes (BinaryHeap.pop on
// empty, quickselect on empty, LRUCache(0).put); Dijkstra with one negative edge: this
// implementation says node 3 is at distance 6, the oracle says -93.

export function DuplicateHandoff({ t }: StepCtx) {
  const n = 12;
  const fillK = easeOut(seg(t, 0.2, 2.0));
  const counterK = easeOut(seg(t, 0.4, 2.4));
  const count = Math.round(counterK * 2501);
  return (
    <Svg label="A strip of twelve identical tiles, all the number seven; a progress counter below ticking up far past where a random array's counter would have stopped." h={360}>
      <T x={300} y={24} s={14} a="middle" f={C.latte}>quickselect, built last topic, handed an array where every element is 7</T>
      {Array.from({ length: n }).map((_, i) => {
        const show = Math.min(1, Math.max(0, fillK * n - i));
        const x = 60 + i * 40;
        return (
          <g key={i} opacity={show}>
            <rect x={x} y={90} width={32} height={32} rx={4} fill="none" stroke={C.mocha} strokeWidth={1.2} />
            <T x={x + 16} y={111} s={14} a="middle" f={C.crema}>7</T>
          </g>
        );
      })}
      <T x={300} y={155} s={14} a="middle" f={C.latte}>iterations so far</T>
      <T x={300} y={215} s={34} a="middle" f={C.caramel}>{count.toLocaleString('en-US')}</T>
      <T x={300} y={275} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.2, 2.6))}>finishes on time? finishes, but slower? never finishes?</T>
    </Svg>
  );
}

export function PartitionInvariant({ t }: StepCtx) {
  const n = 10;
  const storeK = easeOut(seg(t, 0.2, 2.2));
  const store = Math.min(n - 1, Math.floor(storeK * n));
  return (
    <Svg label="An array strip with a store pointer sweeping left to right; a pinned invariant strip above stating that everything left of store is known less than the pivot, everything between store and scan is not yet known." h={360}>
      <T x={300} y={14} s={14} a="middle" f={C.caramel}>left of store: known &lt; pivot.</T>
      <T x={300} y={42} s={14} a="middle" f={C.caramel}>right of store, left of scan: not yet known.</T>
      {Array.from({ length: n }).map((_, i) => {
        const x = 70 + i * 46;
        const known = i < store;
        return (
          <g key={i}>
            <rect x={x} y={90} width={38} height={38} rx={4} fill="none" stroke={known ? C.caramel : C.mocha} strokeWidth={known ? 1.6 : 1.2} />
          </g>
        );
      })}
      <T x={70 + store * 46 + 19} y={150} s={14} a="middle" f={C.crema} o={storeK}>store</T>
      <T x={300} y={225} s={14} a="middle" f={C.latte}>the exact loop from examples.py</T>
      <T x={300} y={245} s={14} a="middle" f={C.latte}>this invariant is read off real code</T>
      <T x={300} y={295} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.2, 2.6))}>true before the first check, true again after every one</T>
    </Svg>
  );
}

export function TerminationAndDuplicates({ t }: StepCtx) {
  const dupK = easeOut(seg(t, 0.2, 1.8));
  const randK = easeOut(seg(t, 0.2, 1.8));
  const dupIter = Math.round(dupK * 2501);
  const randIter = Math.round(randK * 19);
  return (
    <Svg label="Two bars: an all-duplicate array's iteration count climbing to 2,501, a random array's count stopping at 19 — the same measure, strictly shrinking in both, just far slower in one." h={360}>
      <T x={300} y={16} s={14} a="middle" f={C.latte}>the measure: size of the sub-array still being searched</T>
      <T x={120} y={60} s={14} a="middle" f={C.caramel}>all-duplicates, n=5,000</T>
      <rect x={60} y={80} width={480} height={22} rx={4} fill="none" stroke={C.mocha} strokeWidth={1.2} />
      <rect x={60} y={80} width={480 * dupK} height={22} rx={4} fill={C.caramel} />
      <T x={300} y={122} s={20} a="middle" f={C.caramel}>{dupIter.toLocaleString('en-US')} iterations</T>
      <T x={120} y={176} s={14} a="middle" f={C.cinnamon}>random, same n and k</T>
      <rect x={60} y={192} width={480 * (19 / 2501)} height={22} rx={4} fill="none" stroke={C.mocha} strokeWidth={1.2} />
      <rect x={60} y={192} width={480 * (19 / 2501) * randK} height={22} rx={4} fill={C.cinnamon} opacity={0.9} />
      <T x={300} y={234} s={16} a="middle" f={C.cinnamon}>{randIter} iterations</T>
      <T x={300} y={280} s={15} a="middle" f={C.crema} o={easeOut(seg(t, 2.0, 2.4))}>132x more — not wrong, just visiting its own worst case</T>
    </Svg>
  );
}

export function ResizeInvariantMatters({ t }: StepCtx) {
  const fillK = easeOut(seg(t, 0, 1.2));
  const breakK = easeOut(seg(t, 1.4, 2.2));
  return (
    <Svg label="The load-factor strip filling to two-thirds and resetting, ten times over 5,000 inserts; then the same strip imagined filled past two-thirds, with the probe loop's exit — an empty slot — no longer guaranteed." h={360}>
      <T x={300} y={22} s={14} a="middle" f={C.latte}>load factor, held under two-thirds after every insert</T>
      <rect x={120} y={40} width={360} height={18} rx={4} fill="none" stroke={C.mocha} strokeWidth={1.2} />
      <rect x={120} y={40} width={360 * (2 / 3) * Math.min(1, fillK)} height={18} rx={4} fill={C.caramel} />
      <T x={300} y={88} s={16} a="middle" f={C.caramel}>held across 10 resizes, 5,000 inserts</T>
      <T x={300} y={108} s={14} a="middle" f={C.latte}>checked after every single one</T>
      <T x={300} y={150} s={14} a="middle" f={C.latte} o={breakK}>without it: the probe loop's own exit condition is an empty slot</T>
      <rect x={200} y={170} width={200} height={30} rx={4} fill="none" stroke={C.cherry} strokeWidth={1.5} opacity={breakK} />
      <T x={300} y={190} s={14} a="middle" f={C.cherryText} o={breakK}>a full table: no empty slot to find</T>
      <T x={300} y={250} s={15} a="middle" f={C.cherryText} o={easeOut(seg(t, 2.3, 2.7))}>the lookup loop could run forever</T>
    </Svg>
  );
}

export function EdgeCaseTable({ t }: StepCtx) {
  const rows = [
    { label: 'hash map', case: 'resize invariant', verdict: 'pass', fail: false },
    { label: 'binary heap', case: 'pop() on empty', verdict: 'IndexError', fail: true },
    { label: 'B-tree', case: 'no delete at all', verdict: 'by design', fail: false },
    { label: 'Dijkstra', case: 'negative edge', verdict: 'wrong, no crash', fail: true },
    { label: 'LRU cache', case: 'capacity=0, first put', verdict: 'AttributeError', fail: true },
    { label: 'quickselect', case: 'empty array', verdict: 'IndexError', fail: true },
  ];
  return (
    <Svg label="Six rows, one per structure, each with the edge case run against it and its real verdict — four marked as a genuine failure, two as pass." h={360}>
      <T x={300} y={16} s={14} a="middle" f={C.latte}>the shared edge-case list, run for real against all six</T>
      {rows.map((r, i) => {
        const y = 40 + i * 50;
        const show = easeOutExpo(seg(t, 0.15 * i, 0.15 * i + 0.4));
        return (
          <g key={r.label} opacity={show}>
            <T x={30} y={y} s={14} f={C.crema}>{r.label}</T>
            <T x={30} y={y + 18} s={14} f={C.taupe}>{r.case}</T>
            <T x={570} y={y + 10} s={14} a="end" f={r.fail ? C.cherryText : C.caramel}>{r.verdict}</T>
          </g>
        );
      })}
      <T x={300} y={345} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.4, 2.8))}>three crashes, one silent wrong answer — nobody tried these before</T>
    </Svg>
  );
}

export function DijkstraSilentWrongAnswer({ t }: StepCtx) {
  const nodes = [
    { id: 0, x: 90, y: 180 },
    { id: 1, x: 240, y: 90 },
    { id: 2, x: 240, y: 270 },
    { id: 3, x: 420, y: 180 },
  ];
  const edgeK = easeOut(seg(t, 0.1, 1.0));
  const resultK = easeOut(seg(t, 1.3, 2.0));
  return (
    <Svg label="A four-node graph with one negative edge from node 2 back to node 1; underneath, this implementation's distance for node 3 (6) next to the oracle's (-93), the mismatch highlighted." h={360}>
      <T x={300} y={18} s={14} a="middle" f={C.latte}>one negative edge: node 2 → node 1, weight -100</T>
      <line x1={90} y1={180} x2={240} y2={90} stroke={C.mocha} strokeWidth={1.2} opacity={edgeK} />
      <line x1={90} y1={180} x2={240} y2={270} stroke={C.mocha} strokeWidth={1.2} opacity={edgeK} />
      <line x1={240} y1={90} x2={420} y2={180} stroke={C.mocha} strokeWidth={1.2} opacity={edgeK} />
      <line x1={240} y1={270} x2={240} y2={90} stroke={C.cherry} strokeWidth={2} opacity={edgeK} />
      {nodes.map((n) => (
        <g key={n.id}>
          <circle cx={n.x} cy={n.y} r={18} fill={C.roast} stroke={C.mocha} />
          <T x={n.x} y={n.y + 5} s={14} a="middle" f={C.crema}>{n.id}</T>
        </g>
      ))}
      <T x={300} y={310} s={14} a="middle" f={C.caramel} o={resultK}>this implementation says node 3: 6</T>
      <T x={300} y={335} s={14} a="middle" f={C.cherryText} o={resultK}>oracle says node 3: -93 — no crash, no loop, just wrong</T>
    </Svg>
  );
}

export function FailureModeCatalogue({ t }: StepCtx) {
  const cards = [
    { label: 'hash map', mode: 'infinite loop' },
    { label: 'binary heap', mode: 'crash on edge case' },
    { label: 'B-tree', mode: 'unbounded growth' },
    { label: 'Dijkstra', mode: 'silent wrong answer' },
    { label: 'LRU cache', mode: 'off-by-one' },
    { label: 'quickselect', mode: 'crash on edge case' },
  ];
  return (
    <Svg label="Six cards in a two-by-three grid, each naming the structure and the one failure mode its own shape most invites." h={360}>
      <T x={300} y={20} s={14} a="middle" f={C.latte}>six structures, six shapes, six ways to go wrong</T>
      {cards.map((c, i) => {
        const col = i % 3, row = Math.floor(i / 3);
        const x = 100 + col * 200;
        const y = 70 + row * 100;
        const show = easeOutExpo(seg(t, 0.2 + i * 0.26, 0.2 + i * 0.26 + 0.4));
        return (
          <g key={c.label} opacity={show}>
            <rect x={x - 80} y={y} width={160} height={72} rx={6} fill={C.roast} stroke={C.mocha} />
            <T x={x} y={y + 28} s={14} a="middle" f={C.crema}>{c.label}</T>
            <T x={x} y={y + 50} s={14} a="middle" f={C.caramel}>{c.mode}</T>
          </g>
        );
      })}
      <T x={300} y={330} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 3.0))}>each earned from the structure's own shape, not a generic list</T>
    </Svg>
  );
}

export function RecapAndHandoff({ t }: StepCtx) {
  const items = [
    'two invariants, stated and checked',
    'two termination arguments, including one worst case',
    'three verified crashes',
    'one silent wrong answer',
  ];
  return (
    <Svg label="Four lines summarizing the topic's real, run findings, settling in one at a time, with a closing line on what an argument still depends on." h={360}>
      <T x={300} y={24} s={14} a="middle" f={C.latte}>six structures, built once, now argued correct on paper</T>
      {items.map((line, i) => {
        const show = easeOutExpo(seg(t, 0.3 + i * 0.4, 0.3 + i * 0.4 + 0.4));
        return (
          <T key={line} x={300} y={90 + i * 40} s={16} a="middle" f={C.crema} o={show}>{line}</T>
        );
      })}
      <T x={300} y={280} s={15} a="middle" f={C.caramel} o={easeOut(seg(t, 2.2, 2.6))}>an argument proved by hand is only as good as the cases imagined</T>
      <T x={300} y={320} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.7, 3.0))}>next: testing against properties and oracles, not hand-picked cases</T>
    </Svg>
  );
}
