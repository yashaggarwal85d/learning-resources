import type { StepCtx } from '../../../../../reels/types';
import { seg, easeOut, easeOutExpo, lerp } from '../../../../../reels/anim';
import { C, Svg, T, Draw } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md): crema = the from-scratch implementation; latte = secondary labels
// (counts, timings); caramel (white, focus) = the thing being checked right now; cinnamon (rare) =
// the comparison side (the standard library); cherry/cherryText = a bad outcome (a wide, cited gap).
// Numbers throughout are examples.py's own pinned, tolerance-checked reference ratios (Python
// 3.13.18, wall-clock timing varies run to run so each live measurement is checked against a band
// around these): hash map 17.0x slower than dict (10 resizes, 5,461 of 20,000 keys rehashed); heap
// 6.0x; B-tree 0.6x (faster); Dijkstra's loop 2.5x over an equivalent heapq-only baseline; LRU cache
// 1.6x; quickselect 1.7x.

export function RaceBegins({ t }: StepCtx) {
  const ourK = easeOut(seg(t, 0.2, 2.2));
  const libK = easeOut(seg(t, 0.2, 2.5 / 17.0));
  return (
    <Svg label="A from-scratch hash map and Python's dict racing through a hundred-thousand-key workload; the library's bar finishes almost immediately while the from-scratch bar is still filling." h={360}>
      <T x={300} y={24} s={14} a="middle" f={C.latte}>100,000 inserts + lookups, same workload, both sides</T>
      <T x={120} y={70} s={14} a="middle" f={C.crema}>from-scratch hash map</T>
      <rect x={60} y={85} width={360} height={26} rx={4} fill="none" stroke={C.mocha} strokeWidth={1.2} />
      <rect x={60} y={85} width={360 * ourK} height={26} rx={4} fill={C.crema} opacity={0.85} />
      <T x={470} y={90} s={14} a="middle" f={C.latte}>still running</T>
      <T x={120} y={150} s={14} a="middle" f={C.cinnamon}>dict</T>
      <rect x={60} y={165} width={360} height={26} rx={4} fill="none" stroke={C.mocha} strokeWidth={1.2} />
      <rect x={60} y={165} width={360 * Math.min(1, libK)} height={26} rx={4} fill={C.cinnamon} opacity={0.9} />
      <T x={300} y={230} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.3, 2.7))}>within 2x? between 2x and 10x? more than 10x?</T>
      <T x={300} y={290} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.3, 2.7))}>and is the gap the language, or the engineering?</T>
    </Svg>
  );
}

export function BuildFromContract({ t }: StepCtx) {
  const bucketsK = easeOut(seg(t, 0.1, 0.9));
  const nBuckets = 8;
  const probeK = easeOut(seg(t, 1.1, 2.4));
  const probeJump = (step: number) => (step % 2 === 0 ? -1 : 1) * (10 + step * 7);
  return (
    <Svg label="Eight buckets drawing in; a contract and one invariant stated above them; a key hashing and probing with a jumping, never-repeating offset before landing." h={360}>
      <T x={300} y={22} s={14} a="middle" f={C.latte}>contract: insert, lookup, delete — each expected O(1)</T>
      <T x={300} y={44} s={14} a="middle" f={C.caramel}>invariant: load factor stays under two-thirds</T>
      {Array.from({ length: nBuckets }).map((_, i) => {
        const show = Math.min(1, Math.max(0, bucketsK * nBuckets - i));
        const x = 90 + i * 55;
        return <rect key={i} x={x} y={100} width={40} height={40} rx={4} fill="none" stroke={C.mocha} strokeWidth={1.2} opacity={show} />;
      })}
      {Array.from({ length: 5 }).map((_, step) => {
        const show = Math.min(1, Math.max(0, probeK * 5 - step));
        const x = 300 + probeJump(step) * (1 - show + show);
        return <circle key={step} cx={x} cy={120 - step * 4} r={5} fill={C.caramel} opacity={show} />;
      })}
      <T x={300} y={200} s={14} a="middle" f={C.latte} o={probeK}>a jumping probe, never the same offset pattern twice</T>
      <T x={300} y={260} s={14} a="middle" f={C.crema} o={easeOut(seg(t, 2.5, 2.8))}>stated once, before the first key — not patched in later</T>
    </Svg>
  );
}

export function ResizeAndAmortize({ t }: StepCtx) {
  const fillK = easeOut(seg(t, 0, 1.4));
  const doubleK = easeOut(seg(t, 1.5, 2.2));
  const calmK = easeOut(seg(t, 2.3, 3.0));
  const resizes = 10, rehashed = 5461, inserts = 20000;
  return (
    <Svg label="A load-factor strip filling to two-thirds and locking on; the table doubling and every key re-landing; then a long calm stretch of inserts with no further resize." h={360}>
      <T x={300} y={22} s={14} a="middle" f={C.latte}>load factor, filling toward two-thirds</T>
      <rect x={120} y={40} width={360} height={18} rx={4} fill="none" stroke={C.mocha} strokeWidth={1.2} />
      <rect x={120} y={40} width={360 * (2 / 3) * fillK} height={18} rx={4} fill={C.caramel} />
      <T x={300} y={110} s={14} a="middle" f={C.crema} o={doubleK}>table doubles — every existing key rehashed</T>
      <rect x={200} y={130} width={80} height={40} rx={4} fill="none" stroke={C.mocha} opacity={1 - doubleK * 0.3} />
      <rect x={320} y={130} width={80 + doubleK * 80} height={40} rx={4} fill="none" stroke={C.caramel} strokeWidth={1.5} opacity={doubleK} />
      <T x={300} y={220} s={15} a="middle" f={C.caramel} o={calmK}>{resizes} resizes, {rehashed.toLocaleString('en-US')} keys rehashed over {inserts.toLocaleString('en-US')} inserts</T>
      <T x={300} y={260} s={14} a="middle" f={C.latte} o={calmK}>one expensive beat, then a long calm stretch</T>
      <T x={300} y={295} s={14} a="middle" f={C.latte} o={calmK}>the same amortised argument as Chapter 1 and Chapter 3</T>
    </Svg>
  );
}

export function RaceResolvesAndExplains({ t }: StepCtx) {
  const ratio = 17.0;
  const lockK = easeOut(seg(t, 0.1, 0.8));
  const reasons = [
    'open addressing avoids chaining’s per-entry link overhead',
    'a probe sequence scrambled by the full hash, not a fixed step',
    'compiled C, not interpreted Python bytecode',
  ];
  return (
    <Svg label="The race from step 1 finishing with a measured ratio of 17.0x; three cited reasons for the gap lighting up one at a time underneath." h={360}>
      <T x={300} y={30} s={14} a="middle" f={C.latte}>measured ratio</T>
      <T x={300} y={80} s={34} a="middle" f={C.caramel} o={lockK}>{ratio.toFixed(1)}x</T>
      {reasons.map((r, i) => {
        const show = easeOutExpo(seg(t, 0.9 + i * 0.6, 0.9 + i * 0.6 + 0.4));
        return (
          <T key={i} x={300} y={140 + i * 36} s={14} a="middle" f={C.crema} o={show}>{r}</T>
        );
      })}
      <T x={300} y={280} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 3.0))}>not "because it's optimized" — three separate, citable reasons</T>
    </Svg>
  );
}

export function FiveMoreAtOnce({ t }: StepCtx) {
  const pairs = [
    { label: 'heap / heapq', ratio: 6.0 },
    { label: 'B-tree / bisect', ratio: 0.6 },
    { label: 'Dijkstra loop / heapq-only', ratio: 2.5 },
    { label: 'LRU cache / lru_cache', ratio: 1.6 },
    { label: 'quickselect / sorted()[k]', ratio: 1.7 },
  ];
  const maxRatio = 6.0;
  return (
    <Svg label="Five paired bars racing at once: heap, B-tree, Dijkstra's loop, LRU cache and quickselect, each against its closest standard-library counterpart; the LRU cache's bar settles closest to one." h={360}>
      <T x={300} y={20} s={14} a="middle" f={C.latte}>five more races, at once — which pair finishes closest?</T>
      {pairs.map((p, i) => {
        const y = 50 + i * 48;
        const show = easeOut(seg(t, 0.3 + i * 0.15, 1.6 + i * 0.15));
        const barW = Math.min(1, p.ratio / maxRatio) * 300 * show;
        const isClosest = p.label.startsWith('LRU');
        return (
          <g key={p.label}>
            <T x={60} y={y - 6} s={14} f={isClosest ? C.caramel : C.latte}>{p.label}</T>
            <rect x={60} y={y} width={300} height={16} rx={3} fill="none" stroke={C.mocha} strokeWidth={1} />
            <rect x={60} y={y} width={barW} height={16} rx={3} fill={isClosest ? C.caramel : C.crema} opacity={isClosest ? 1 : 0.6} />
            <T x={370} y={y + 12} s={14} f={isClosest ? C.caramel : C.latte}>{p.ratio.toFixed(1)}x</T>
          </g>
        );
      })}
      <T x={300} y={300} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 3.0))}>the LRU cache: a dict plus a doubly-linked list, on both sides</T>
    </Svg>
  );
}

export function NoOrderedMapAtAll({ t }: StepCtx) {
  const lookupK = easeOut(seg(t, 0.1, 1.0));
  const insertK = easeOut(seg(t, 1.2, 2.2));
  const ratio = 0.6;
  return (
    <Svg label="The B-tree's lookup locking on quickly against the sorted list's binary search; then the insert race, where the from-scratch B-tree finishes ahead of bisect's sorted-list insert." h={360}>
      <T x={300} y={22} s={14} a="middle" f={C.latte}>lookup: B-tree descent vs. bisect's binary search</T>
      <T x={300} y={60} s={14} a="middle" f={C.crema} o={lookupK}>both land in a few comparisons — no real gap</T>
      <T x={300} y={110} s={14} a="middle" f={C.latte}>insert, over thousands of keys</T>
      <rect x={150} y={130} width={400} height={20} rx={4} fill="none" stroke={C.mocha} strokeWidth={1} />
      <rect x={150} y={130} width={400 * ratio * insertK} height={20} rx={4} fill={C.caramel} />
      <T x={140} y={145} s={14} a="end" f={C.caramel}>B-tree</T>
      <rect x={150} y={160} width={400} height={20} rx={4} fill="none" stroke={C.mocha} strokeWidth={1} />
      <rect x={150} y={160} width={400 * insertK} height={20} rx={4} fill={C.cinnamon} opacity={0.8} />
      <T x={140} y={175} s={14} a="end" f={C.cinnamon}>bisect.insort</T>
      <T x={300} y={230} s={15} a="middle" f={C.caramel} o={easeOut(seg(t, 2.3, 2.7))}>the B-tree wins — {ratio.toFixed(1)}x the time</T>
      <T x={300} y={280} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.3, 2.7))}>there is no ordered map in the standard library at all</T>
    </Svg>
  );
}

export function SharedOnlyWhatItMeasures({ t }: StepCtx) {
  const shiftK = easeOut(seg(t, 0.2, 1.2));
  const treeK = easeOut(seg(t, 1.4, 2.4));
  return (
    <Svg label="insort's single fast C-level memory shift, repeated once per insert and compounding to a quadratic total, against the B-tree's logarithmic insert compounding to a smaller total; the Dijkstra and quickselect pairs named as honestly isolated comparisons." h={360}>
      <T x={300} y={22} s={14} a="middle" f={C.latte}>one insort call: fast, C-level, O(n) every time</T>
      <Draw pts={[[80, 60], [520, 60]]} t={t} from={0} to={1} stroke={C.cinnamon} w={3} pen={false} />
      <T x={300} y={85} s={14} a="middle" f={C.cinnamon} o={shiftK}>n of these: O(n²) total</T>
      <T x={300} y={130} s={14} a="middle" f={C.latte}>one B-tree insert: a short Python-level descent, O(log n)</T>
      {Array.from({ length: 4 }).map((_, i) => (
        <circle key={i} cx={300} cy={160 + i * 22} r={5} fill={C.caramel} opacity={Math.min(1, Math.max(0, treeK * 4 - i))} />
      ))}
      <T x={300} y={260} s={14} a="middle" f={C.caramel} o={treeK}>n of these: O(n log n) total — smaller, past a crossover</T>
      <T x={300} y={300} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.5, 2.9))}>Dijkstra and quickselect: each race shares only what it measures</T>
    </Svg>
  );
}

export function SixRatiosOneMethod({ t }: StepCtx) {
  const rows = [
    { label: 'hash map / dict', ratio: 17.0, reason: 'open addressing, probe tuning, compiled C' },
    { label: 'heap / heapq', ratio: 6.0, reason: 'a thin, C-accelerated sift' },
    { label: 'B-tree / bisect', ratio: 0.6, reason: 'O(log n) beats O(n) per insert at this scale' },
    { label: 'Dijkstra loop / heapq-only', ratio: 2.5, reason: 'the relaxation loop’s own overhead' },
    { label: 'LRU cache / lru_cache', ratio: 1.6, reason: 'the same dict-plus-linked-list shape' },
    { label: 'quickselect / sorted()[k]', ratio: 1.7, reason: 'a from-scratch partition vs. a full sort' },
  ];
  return (
    <Svg label="All six rows settling into one final table, each with its structure, its ratio and its cited reason; a footer stating the benchmarking method." h={360}>
      <T x={300} y={14} s={14} a="middle" f={C.latte}>six structures, one method</T>
      {rows.map((r, i) => {
        const y = 38 + i * 46;
        const show = easeOutExpo(seg(t, 0.15 * i, 0.15 * i + 0.5));
        return (
          <g key={r.label} opacity={show}>
            <T x={30} y={y} s={14} f={C.crema}>{r.label}</T>
            <T x={470} y={y} s={14} a="end" f={r.ratio < 1 ? C.caramel : C.latte}>{r.ratio.toFixed(1)}x</T>
            <T x={30} y={y + 18} s={14} f={C.taupe}>{r.reason}</T>
          </g>
        );
      })}
      <T x={300} y={347} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 3.0))}>every ratio: the minimum of 5 repeated runs, never a single run or a mean</T>
    </Svg>
  );
}

export function BuiltOnceNowWhat({ t }: StepCtx) {
  const icons = [
    { label: 'hash map', sub: 'resizing' },
    { label: 'heap', sub: 'sift' },
    { label: 'B-tree', sub: 'branching' },
    { label: 'Dijkstra', sub: 'relax' },
    { label: 'LRU cache', sub: 'evict' },
    { label: 'quickselect', sub: 'partition' },
  ];
  return (
    <Svg label="Six small icons lighting in the order they were built -- hash map, heap, B-tree, Dijkstra, LRU cache, quickselect -- with the chapter's next discipline named underneath." h={360}>
      <T x={300} y={24} s={14} a="middle" f={C.latte}>six structures, built once and benchmarked</T>
      {icons.map((icon, i) => {
        const col = i % 3, row = Math.floor(i / 3);
        const x = 100 + col * 200;
        const y = 64 + row * 92;
        const show = easeOutExpo(seg(t, 0.2 + i * 0.28, 0.2 + i * 0.28 + 0.4));
        return (
          <g key={icon.label} opacity={show}>
            <rect x={x - 70} y={y} width={140} height={66} rx={6} fill={C.roast} stroke={C.mocha} />
            <T x={x} y={y + 28} s={14} a="middle" f={C.crema}>{icon.label}</T>
            <T x={x} y={y + 48} s={14} a="middle" f={C.taupe}>{icon.sub}</T>
          </g>
        );
      })}
      <T x={300} y={250} s={15} a="middle" f={C.crema} o={easeOut(seg(t, 2.1, 2.5))}>all pass their own asserts</T>
      <T x={300} y={278} s={15} a="middle" f={C.cherryText} o={easeOut(seg(t, 2.1, 2.5))}>that is not the same as being right</T>
      <T x={300} y={330} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 3.0))}>next: arguing one correct, before it is ever run</T>
    </Svg>
  );
}
