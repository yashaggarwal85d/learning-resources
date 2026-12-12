import type { StepCtx } from '../../../../../reels/types';
import { seg, easeOut, easeOutExpo } from '../../../../../reels/anim';
import { C, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md, carried from topic 126): crema = a structure under test; caramel
// (white, focus) = the technique or number to look at right now; cherry/cherryText = a real,
// verified failure; cinnamon (rare) = the oracle / second series. Every number here is examples.py's
// own pinned output (Python 3.13.18, Hypothesis 6.173.2): quickselect vs. sorted(arr)[k], 300
// generated arrays, 0 disagreements; the binary heap and B-tree vs. their oracles, 500 generated
// cases each, 0 disagreements; the hash map vs. dict, uniform-random keys, 500 sequences, 0
// disagreements; the same hash map with keys chosen to collide (multiples of 8), 500 sequences --
// a real bug, shrunk to exactly 4 operations (insert 8, insert 0, delete 8, lookup 0); fixed with a
// tombstone, the identical adversarial generator re-run for 1,000 examples finds nothing.

export function ThousandsOfOperations({ t }: StepCtx) {
  const structs = ['hash map', 'binary heap', 'B-tree', 'Dijkstra', 'LRU cache', 'quickselect'];
  const flowK = easeOut(seg(t, 0.2, 1.6));
  const lightK = easeOut(seg(t, 1.8, 2.4));
  return (
    <Svg label="Six structure icons in a two-by-three grid, a stream of generated operations flowing past each; five settle calm, the hash map lights up in cherry." h={360}>
      <T x={300} y={18} s={14} a="middle" f={C.latte}>two invariants, proved on paper last topic</T>
      {structs.map((s, i) => {
        const col = i % 3, row = Math.floor(i / 3);
        const x = 100 + col * 200;
        const y = 50 + row * 90;
        const isBug = s === 'hash map';
        return (
          <g key={s}>
            <rect x={x - 70} y={y} width={140} height={48} rx={6} fill="none" stroke={isBug ? C.cherry : C.mocha} strokeWidth={isBug ? 1.8 : 1.2} opacity={Math.max(0.3, flowK)} />
            <T x={x} y={y + 28} s={14} a="middle" f={isBug && lightK > 0.3 ? C.cherryText : C.crema}>{s}</T>
            {isBug && (
              <circle cx={x} cy={y - 10} r={6} fill={C.cherry} opacity={lightK} />
            )}
          </g>
        );
      })}
      <T x={300} y={250} s={14} a="middle" f={C.latte} o={flowK}>a generator throws thousands of operations at all six, anyway</T>
      <T x={300} y={280} s={14} a="middle" f={C.cherryText} o={lightK}>one of them breaks — not an invariant topic 126 already proved</T>
    </Svg>
  );
}

export function PropertyAndOracle({ t }: StepCtx) {
  const n = 10;
  const fillK = easeOut(seg(t, 0.2, 1.8));
  const filled = Math.min(n, Math.floor(fillK * n + 0.001));
  return (
    <Svg label="Ten tiles standing for generated arrays, each checked against sorted(arr)[k] as the oracle, all turning caramel to show agreement; a running count climbing to 300." h={360}>
      <T x={300} y={16} s={14} a="middle" f={C.latte}>quickselect(arr, k) must equal sorted(arr)[k]</T>
      <T x={300} y={36} s={14} a="middle" f={C.latte}>for any array and any valid k</T>
      {Array.from({ length: n }).map((_, i) => {
        const x = 80 + i * 44;
        const on = i < filled;
        return (
          <rect key={i} x={x} y={90} width={32} height={32} rx={4} fill="none" stroke={on ? C.caramel : C.mocha} strokeWidth={on ? 1.6 : 1.2} />
        );
      })}
      <T x={300} y={160} s={14} a="middle" f={C.latte}>generated arrays, including duplicate-heavy ones</T>
      <T x={300} y={220} s={20} a="middle" f={C.caramel}>300 generated, 0 disagreements</T>
      <T x={300} y={275} s={14} a="middle" f={C.crema} o={easeOut(seg(t, 2.0, 2.4))}>topic 125 and 126's own argument,</T>
      <T x={300} y={295} s={14} a="middle" f={C.crema} o={easeOut(seg(t, 2.0, 2.4))}>now confirmed on cases nobody hand-picked</T>
    </Svg>
  );
}

export function DifferentialFirstDisagreement({ t }: StepCtx) {
  const ops = ['insert 3', 'insert 9', 'delete 3', 'lookup 9'];
  const tickK = easeOut(seg(t, 0.2, 2.2));
  const tick = Math.min(ops.length, Math.floor(tickK * ops.length + 0.001));
  return (
    <Svg label="Two parallel operation logs, the hash map's and a plain dict's, ticking forward in lockstep, checked after every single operation rather than only at the end." h={360}>
      <T x={150} y={20} s={14} a="middle" f={C.crema}>hash map</T>
      <T x={450} y={20} s={14} a="middle" f={C.cinnamon}>dict (oracle)</T>
      {ops.map((op, i) => {
        const show = i < tick;
        const y = 50 + i * 50;
        return (
          <g key={op} opacity={show ? 1 : 0.25}>
            <rect x={70} y={y} width={160} height={30} rx={4} fill="none" stroke={C.mocha} strokeWidth={1.2} />
            <T x={150} y={y + 20} s={14} a="middle" f={C.crema}>{op}</T>
            <rect x={370} y={y} width={160} height={30} rx={4} fill="none" stroke={C.mocha} strokeWidth={1.2} />
            <T x={450} y={y + 20} s={14} a="middle" f={C.cinnamon}>{op}</T>
            {show && <T x={300} y={y + 20} s={16} a="middle" f={C.caramel}>=</T>}
          </g>
        );
      })}
      <T x={300} y={270} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.3, 2.7))}>checked after every operation, not only the final state</T>
    </Svg>
  );
}

export function FoundAndShrunk({ t }: StepCtx) {
  const longK = easeOut(seg(t, 0.1, 1.2));
  const shrinkK = easeOut(seg(t, 1.6, 2.6));
  const longOps = Array.from({ length: 14 }).map((_, i) => i);
  const finalOps = ['insert 8', 'insert 0', 'delete 8', 'lookup 0'];
  return (
    <Svg label="A long random operation sequence shrinking down to four: insert 8, insert 0, delete 8, lookup 0 — ending in a cherry KeyError." h={360}>
      <T x={300} y={18} s={14} a="middle" f={C.latte}>keys drawn only from multiples of 8 — same bucket, every time</T>
      {longOps.map((i) => {
        const x = 40 + i * 37;
        const show = easeOut(seg(t, 0.1 + i * 0.03, 0.4 + i * 0.03));
        const gone = shrinkK > 0.05 && (i < 5 || i > 8);
        return (
          <rect key={i} x={x} y={60} width={28} height={22} rx={3} fill="none" stroke={C.mocha} strokeWidth={1} opacity={show * Math.max(0, longK) * (gone ? Math.max(0, 1 - shrinkK * 1.4) : 1)} />
        );
      })}
      <T x={300} y={110} s={14} a="middle" f={C.latte} o={Math.max(0, longK - shrinkK)}>dozens of operations, somewhere in here, a disagreement</T>
      {finalOps.map((op, i) => {
        const x = 120 + i * 130;
        return (
          <g key={op} opacity={shrinkK}>
            <rect x={x - 40} y={170} width={80} height={34} rx={5} fill="none" stroke={C.caramel} strokeWidth={1.6} />
            <T x={x} y={192} s={14} a="middle" f={C.caramel}>{op}</T>
          </g>
        );
      })}
      <T x={300} y={240} s={16} a="middle" f={C.cherryText} o={shrinkK}>lookup(0) raises KeyError — key 0 is still there</T>
      <T x={300} y={280} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.7, 3.0))}>shrunk from dozens of operations to exactly 4</T>
    </Svg>
  );
}

export function TombstoneFix({ t }: StepCtx) {
  const beforeK = easeOut(seg(t, 0, 1.0));
  const afterK = easeOut(seg(t, 1.3, 2.3));
  return (
    <Svg label="Before: a deleted slot marked empty, probing stops too soon. After: the same slot marked with a tombstone, probing continues past it, and the same 1,000-example adversarial test now passes clean." h={360}>
      <T x={300} y={18} s={14} a="middle" f={C.latte}>before: delete clears the slot to empty</T>
      <rect x={120} y={40} width={44} height={36} rx={4} fill="none" stroke={C.cherry} strokeWidth={1.6} opacity={beforeK} />
      <T x={142} y={62} s={14} a="middle" f={C.cherryText} o={beforeK}>empty</T>
      <T x={300} y={100} s={14} a="middle" f={C.cherryText} o={beforeK}>probe loop stops here — a later key becomes unreachable</T>
      <T x={300} y={150} s={14} a="middle" f={C.latte} o={afterK}>after: delete marks the slot deleted, not empty</T>
      <rect x={300 - 22} y={172} width={44} height={36} rx={4} fill="none" stroke={C.caramel} strokeWidth={1.6} opacity={afterK} />
      <T x={300} y={194} s={14} a="middle" f={C.caramel} o={afterK}>deleted</T>
      <T x={300} y={236} s={14} a="middle" f={C.crema} o={afterK}>lookup and insert both keep probing past it</T>
      <T x={300} y={290} s={16} a="middle" f={C.caramel} o={easeOut(seg(t, 2.1, 2.5))}>same adversarial generator, 1,000 examples: 0 failures</T>
    </Svg>
  );
}

export function WhatFuzzingCatches({ t }: StepCtx) {
  const nets = [
    { label: 'fuzzer', catches: 'crash, hang', misses: 'wrong value' },
    { label: 'property test', catches: 'broken rule', misses: 'crash, hang' },
    { label: 'differential test', catches: 'sides disagree', misses: 'wrong but agreed' },
  ];
  return (
    <Svg label="Three nets, each catching a different shaped object; the hash map's delete bug falls through the fuzzer's net and the property test's, caught only by the differential test." h={360}>
      <T x={300} y={16} s={14} a="middle" f={C.latte}>nothing crashes, nothing hangs</T>
      <T x={300} y={34} s={14} a="middle" f={C.latte}>a fuzzer calls the delete bug fine</T>
      {nets.map((n, i) => {
        const x = 100 + i * 200;
        const show = easeOutExpo(seg(t, 0.2 + i * 0.3, 0.2 + i * 0.3 + 0.4));
        const isFuzzer = n.label === 'fuzzer';
        return (
          <g key={n.label} opacity={show}>
            <rect x={x - 90} y={58} width={180} height={150} rx={6} fill="none" stroke={isFuzzer ? C.cherry : C.mocha} strokeWidth={isFuzzer ? 1.6 : 1.2} />
            <T x={x} y={84} s={14} a="middle" f={C.crema}>{n.label}</T>
            <T x={x} y={112} s={14} a="middle" f={C.taupe}>catches</T>
            <T x={x} y={136} s={14} a="middle" f={C.caramel}>{n.catches}</T>
            <T x={x} y={162} s={14} a="middle" f={C.taupe}>misses</T>
            <T x={x} y={186} s={14} a="middle" f={isFuzzer ? C.cherryText : C.crema}>{n.misses}</T>
          </g>
        );
      })}
      <T x={300} y={236} s={14} a="middle" f={C.cherryText} o={easeOut(seg(t, 1.6, 2.0))}>the delete bug raises a wrong exception,</T>
      <T x={300} y={256} s={14} a="middle" f={C.cherryText} o={easeOut(seg(t, 1.6, 2.0))}>not a crash, not a hang</T>
      <T x={300} y={300} s={14} a="middle" f={C.crema} o={easeOut(seg(t, 2.2, 2.6))}>only the differential test was built to notice</T>
    </Svg>
  );
}

export function ThreeTechniquesCaught({ t }: StepCtx) {
  const rows = [
    { label: 'property test', checks: 'a stated rule', caught: 'nothing — quickselect holds' },
    { label: 'differential test', checks: 'two sides agree', caught: "the hash map's delete bug" },
    { label: 'fuzzer', checks: 'crash or hang', caught: 'nothing — the slow case is correct' },
  ];
  return (
    <Svg label="A three-row recap table: property test, differential test, fuzzer, each with what it checks and what it actually caught in this chapter's own six structures." h={360}>
      <T x={300} y={16} s={14} a="middle" f={C.latte}>three techniques, three different questions,</T>
      <T x={300} y={34} s={14} a="middle" f={C.latte}>same six structures</T>
      {rows.map((r, i) => {
        const y = 66 + i * 84;
        const show = easeOutExpo(seg(t, 0.2 + i * 0.35, 0.2 + i * 0.35 + 0.4));
        return (
          <g key={r.label} opacity={show}>
            <T x={40} y={y} s={14} f={C.crema}>{r.label}</T>
            <T x={40} y={y + 22} s={14} f={C.taupe}>checks: {r.checks}</T>
            <T x={300} y={y + 44} s={14} a="middle" f={r.label === 'differential test' ? C.cherryText : C.caramel}>{r.caught}</T>
          </g>
        );
      })}
      <T x={300} y={340} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 3.0))}>running only one leaves two shapes of bug uncovered</T>
    </Svg>
  );
}

export function PracticeDisciplineComplete({ t }: StepCtx) {
  const items = ['built once, from scratch', 'argued correct, by hand', 'tested by generated and adversarial input'];
  return (
    <Svg label="Three lines settling in order — built, argued, tested — then a closing line naming the one discipline left: doing it under a clock." h={360}>
      <T x={300} y={24} s={14} a="middle" f={C.latte}>four chapters of practice discipline, three of them now complete</T>
      {items.map((line, i) => {
        const show = easeOutExpo(seg(t, 0.3 + i * 0.5, 0.3 + i * 0.5 + 0.4));
        return (
          <T key={line} x={300} y={100 + i * 44} s={16} a="middle" f={C.crema} o={show}>{line}</T>
        );
      })}
      <T x={300} y={280} s={15} a="middle" f={C.caramel} o={easeOut(seg(t, 2.1, 2.5))}>each discipline catches what the one before it could not</T>
      <T x={300} y={320} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 3.0))}>next: the same discipline, compressed into minutes, under a clock</T>
    </Svg>
  );
}
