import type { StepCtx } from '../../../../../reels/types';
import { easeOut, seg } from '../../../../../reels/anim';
import { C, Draw, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md visual idea): crema = settled/default label; latte = secondary
// label; caramel = the thing being highlighted right now (the transition being read, the chosen
// path, the correct branch); cinnamon (rare) = a second series shown alongside the first;
// cherry/cherryText = the wrong/overcounted result.
//
// Every number drawn is this topic's own examples.py, independently verified against brute force:
// topic 72's own instance (items A weight 6 value 30, B weight 5 value 21, C weight 5 value 21,
// capacity 10) reaches 42 via B+C where greedy reached 30; a second instance (X weight 4 value
// 10, Y weight 3 value 7, Z weight 2 value 4, capacity 10) reaches 21 with one copy each and 24
// with reuse, by flipping one loop direction; bounded items (P weight 3 value 5 cap 2, Q weight 4
// value 6 cap 1, R weight 2 value 3 cap 3, capacity 7) reach 11; coins {1,3,4} for amount 6 need a
// minimum of 2 coins and have 4 ways to make, or 9 if the loop order is wrong.

type Pt = readonly [number, number];

const BOX_H = 30;
const CHAR_W = 0.62;

function boxWidth(label: string, s: number): number {
  return Math.max(44, label.length * s * CHAR_W + 16);
}

/** A rounded box node, centered at (x, y), sized to fit its own label. */
function Box({ x, y, label, stroke = C.taupe, fill = C.cocoa, textColor = C.crema, s = 14, o = 1 }: { x: number; y: number; label: string; stroke?: string; fill?: string; textColor?: string; s?: number; o?: number }) {
  const w = boxWidth(label, s);
  return (
    <g opacity={o}>
      <rect x={x - w / 2} y={y - BOX_H / 2} width={w} height={BOX_H} rx={6} fill={fill} stroke={stroke} strokeWidth={1.4} />
      <T x={x} y={y + 5} s={s} f={textColor} a="middle">
        {label}
      </T>
    </g>
  );
}

function boxEdge(p1: Pt, p2: Pt, w1: number, w2: number): [Pt, Pt] {
  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const exitDist = (w: number) => {
    const ex = Math.abs(ux) > 1e-6 ? w / 2 / Math.abs(ux) : Infinity;
    const ey = Math.abs(uy) > 1e-6 ? BOX_H / 2 / Math.abs(uy) : Infinity;
    return Math.min(ex, ey, len / 2);
  };
  const pull1 = exitDist(w1);
  const pull2 = exitDist(w2);
  return [
    [p1[0] + ux * pull1, p1[1] + uy * pull1],
    [p2[0] - ux * pull2, p2[1] - uy * pull2],
  ];
}

const ITEM_X = (i: number) => 150 + i * 150;
const CAP_X = (j: number) => 68 + j * 48;

// 1 · GreedyRecap. Topic 72's own instance: greedy locks at 30, then 42 appears unexplained.
export function GreedyRecap({ t }: StepCtx) {
  const items = easeOut(seg(t, 0.1, 0.8));
  const greedy = easeOut(seg(t, 1.0, 1.5));
  const reveal = easeOut(seg(t, 2.0, 2.6));
  const ITEMS: [string, number, number][] = [
    ['A', 6, 30],
    ['B', 5, 21],
    ['C', 5, 21],
  ];
  return (
    <Svg label="Topic 72's own three items; greedy reaches thirty, and forty-two appears beside it unexplained" h={280}>
      <T x={300} y={30} s={13} f={C.taupe} a="middle">
        capacity ten
      </T>
      {ITEMS.map(([name, w, v], i) => (
        <g key={name} opacity={items}>
          <Box x={ITEM_X(i)} y={100} label={`${name}: w${w} v${v}`} s={13} />
        </g>
      ))}
      <g opacity={greedy}>
        <rect x={ITEM_X(0) - 44} y={135} width={88} height={6} rx={3} fill={C.caramel} />
        <T x={ITEM_X(0)} y={165} s={14} f={C.caramel} a="middle">
          greedy: thirty
        </T>
      </g>
      <T x={300} y={220} s={16} f={C.crema} a="middle" o={reveal}>
        a full table reaches forty-two
      </T>
    </Svg>
  );
}

// 2 · PredictReachesOptimum. The question frame.
export function PredictReachesOptimum({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  return (
    <Svg label="Does a table that tracks every capacity reach forty-two, or does it also get stuck near thirty?" h={260}>
      <g opacity={l}>
        <Box x={180} y={100} label="greedy: 30" stroke={C.taupe} textColor={C.taupe} s={13} />
        <Box x={420} y={100} label="table: ?" stroke={C.caramel} textColor={C.caramel} s={13} />
      </g>
      <T x={300} y={160} s={13} f={C.taupe} a="middle" o={l}>
        the state ranges over every capacity, not a sorted prefix
      </T>
      <T x={300} y={200} s={14} f={C.crema} a="middle" o={l}>
        does that change what it can reach?
      </T>
    </Svg>
  );
}

// 3 · StateAndTable. State: (items considered, capacity used). Transition arrow.
export function StateAndTable({ t }: StepCtx) {
  const state = easeOut(seg(t, 0.1, 0.6));
  const trans = easeOut(seg(t, 0.8, 1.6));
  return (
    <Svg label="State: how many items considered and how much capacity used. Transition: skip or take." h={280}>
      <T x={300} y={35} s={13} f={C.latte} a="middle" o={state}>
        state: items considered, capacity used
      </T>
      <g opacity={trans}>
        <Box x={150} y={120} label="skip: f(i-1,j)" s={12} />
        <Box x={450} y={120} label="f(i,j)" stroke={C.caramel} textColor={C.caramel} />
        <Box x={300} y={190} label="take: f(i-1,j-w)+v" s={12} />
        <Draw pts={boxEdge([450, 120], [150, 120], boxWidth('f(i,j)', 14), boxWidth('skip: f(i-1,j)', 12))} t={t} from={1.0} to={1.3} stroke={C.caramel} w={1.4} />
        <Draw pts={boxEdge([450, 120], [300, 190], boxWidth('f(i,j)', 14), boxWidth('take: f(i-1,j-w)+v', 12))} t={t} from={1.0} to={1.3} stroke={C.caramel} w={1.4} />
      </g>
      <T x={300} y={240} s={13} f={C.taupe} a="middle" o={easeOut(seg(t, 1.8, 2.2))}>
        two numbers in the state, not one
      </T>
    </Svg>
  );
}

// 4 · TableReachesFortyTwo. The final row, filled, reaching 42 at capacity 10.
export function TableReachesFortyTwo({ t }: StepCtx) {
  const ROW = [0, 0, 0, 0, 0, 21, 30, 30, 30, 30, 42];
  return (
    <Svg label="The final row of the table, filled, reaching forty-two at capacity ten" h={260}>
      <T x={300} y={30} s={13} f={C.latte} a="middle">
        capacity: zero through ten
      </T>
      {ROW.map((v, j) => {
        const fillAt = 0.3 + j * 0.2;
        const filled = easeOut(seg(t, fillAt, fillAt + 0.18));
        const isFinal = j === 10;
        return (
          <g key={j} opacity={filled}>
            <Box x={CAP_X(j)} y={110} label={String(v)} s={12} stroke={isFinal ? C.caramel : C.taupe} textColor={isFinal ? C.caramel : C.crema} />
          </g>
        );
      })}
      <T x={300} y={165} s={12} f={C.taupe} a="middle" o={easeOut(seg(t, 2.6, 3.0))}>
        reached through items B and C
      </T>
      <T x={300} y={220} s={14} f={C.caramel} a="middle" o={easeOut(seg(t, 3.0, 3.4))}>
        matching brute force over every subset
      </T>
    </Svg>
  );
}

// 5 · PredictDirectionFlip. The rolled code, one line highlighted, direction unresolved.
export function PredictDirectionFlip({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  const arrowL = easeOut(seg(t, 1.0, 1.4));
  const arrowR = easeOut(seg(t, 1.0, 1.4));
  return (
    <Svg label="The rolled array's one capacity loop, direction unresolved — backward or forward?" h={260}>
      <T x={300} y={40} s={13} f={C.latte} a="middle" o={l}>
        for j in capacity .. down to weight:
      </T>
      <T x={300} y={64} s={13} f={C.crema} a="middle" o={l}>
        f[j] = max(f[j], f[j-w]+v)
      </T>
      <g opacity={arrowL}>
        <Draw pts={[[420, 110], [220, 110]]} t={t} from={1.0} to={1.3} stroke={C.taupe} w={1.6} dash="4 3" />
        <T x={220} y={135} s={12} f={C.taupe} a="middle">
          backward
        </T>
      </g>
      <g opacity={arrowR}>
        <Draw pts={[[220, 170], [420, 170]]} t={t} from={1.0} to={1.3} stroke={C.caramel} w={1.6} dash="4 3" />
        <T x={420} y={195} s={12} f={C.caramel} a="middle">
          forward?
        </T>
      </g>
      <T x={300} y={235} s={14} f={C.crema} a="middle" o={l}>
        every other line stays the same
      </T>
    </Svg>
  );
}

// 6 · DirectionFlipResult. Backward reaches 21; forward reaches 24, by reusing one item.
export function DirectionFlipResult({ t }: StepCtx) {
  const left = easeOut(seg(t, 0.1, 1.2));
  const right = easeOut(seg(t, 0.1, 1.2));
  return (
    <Svg label="Backward reaches twenty-one, one of each item; forward reaches twenty-four, reusing one" h={280}>
      <T x={150} y={30} s={13} f={C.latte} a="middle">
        backward
      </T>
      <g opacity={left}>
        <Box x={80} y={100} label="X" s={13} />
        <Box x={150} y={100} label="Y" s={13} />
        <Box x={220} y={100} label="Z" s={13} />
        <T x={150} y={145} s={16} f={C.crema} a="middle">
          twenty-one
        </T>
      </g>
      <T x={450} y={30} s={13} f={C.latte} a="middle">
        forward
      </T>
      <g opacity={right}>
        <Box x={380} y={100} label="X" s={13} stroke={C.caramel} textColor={C.caramel} />
        <Box x={450} y={100} label="X" s={13} stroke={C.caramel} textColor={C.caramel} />
        <Box x={520} y={100} label="Y" s={13} />
        <T x={450} y={145} s={16} f={C.caramel} a="middle">
          twenty-four
        </T>
      </g>
      <T x={300} y={200} s={13} f={C.taupe} a="middle" o={easeOut(seg(t, 1.4, 1.8))}>
        same code, one item reused — only the loop direction changed
      </T>
    </Svg>
  );
}

// 7 · BoundedCount. Each item capped at a count; enumerate 0..k; optimum 11.
export function BoundedCount({ t }: StepCtx) {
  const ITEMS: [string, number][] = [
    ['P (cap two)', 2],
    ['Q (cap one)', 1],
    ['R (cap three)', 3],
  ];
  const fade = easeOut(seg(t, 0.1, 0.8));
  return (
    <Svg label="Each item capped at a count; the transition enumerates zero through the cap" h={280}>
      {ITEMS.map(([label, k], i) => {
        const y = 60 + i * 55;
        return (
          <g key={label} opacity={fade}>
            <T x={90} y={y + 5} s={13} f={C.latte}>
              {label}
            </T>
            {Array.from({ length: k + 1 }).map((_, c) => (
              <circle key={c} cx={320 + c * 26} cy={y} r={8} fill="none" stroke={c === k ? C.caramel : C.taupe} strokeWidth={1.4} opacity={easeOut(seg(t, 0.9 + i * 0.3 + c * 0.1, 1.1 + i * 0.3 + c * 0.1))} />
            ))}
          </g>
        );
      })}
      <T x={300} y={250} s={16} f={C.caramel} a="middle" o={easeOut(seg(t, 2.4, 2.8))}>
        optimum: eleven
      </T>
    </Svg>
  );
}

// 8 · CoinChangeTwoWays. Min coins reaches 2; ways reaches 4; wrong order reaches 9, struck through.
export function CoinChangeTwoWays({ t }: StepCtx) {
  const minP = easeOut(seg(t, 0.1, 1.0));
  const waysP = easeOut(seg(t, 1.1, 2.0));
  const wrongP = easeOut(seg(t, 2.2, 2.8));
  return (
    <Svg label="The same table read for minimum coins, for number of ways, and the wrong-order overcount" h={300}>
      <T x={300} y={30} s={13} f={C.taupe} a="middle">
        coins one, three, four — amount six
      </T>
      <g opacity={minP}>
        <T x={150} y={75} s={13} f={C.latte} a="middle">
          minimum coins
        </T>
        <Box x={150} y={120} label="two" stroke={C.caramel} textColor={C.caramel} />
      </g>
      <g opacity={waysP}>
        <T x={450} y={75} s={13} f={C.latte} a="middle">
          number of ways
        </T>
        <Box x={450} y={120} label="four" stroke={C.crema} />
      </g>
      <g opacity={wrongP}>
        <T x={300} y={185} s={12} f={C.cherryText} a="middle">
          wrong loop order
        </T>
        <T x={300} y={210} s={16} f={C.cherryText} a="middle" w={600}>
          nine
        </T>
        <line x1={275} y1={204} x2={325} y2={204} stroke={C.cherryText} strokeWidth={1.6} />
      </g>
      <T x={300} y={260} s={13} f={C.taupe} a="middle" o={wrongP}>
        coin outer, amount inner —
      </T>
      <T x={300} y={280} s={13} f={C.taupe} a="middle" o={wrongP}>
        or it counts sequences, not combinations
      </T>
    </Svg>
  );
}

// 9 · Recap. Four variants, one table; the pseudo-polynomial line; a faint preview.
export function Recap({ t }: StepCtx) {
  const l1 = easeOut(seg(t, 0.1, 0.5));
  const l2 = easeOut(seg(t, 0.6, 1.0));
  const l3 = easeOut(seg(t, 1.1, 1.5));
  const l4 = easeOut(seg(t, 1.6, 2.0));
  const poly = easeOut(seg(t, 2.2, 2.6));
  const preview = easeOut(seg(t, 2.8, 3.2));
  const rows = [
    ['0/1', 'take at most once, row before'],
    ['unbounded', 'take any number, same row'],
    ['bounded', 'unbounded, capped by a count'],
    ['coin change', 'same table, min or sum'],
  ];
  const opac = [l1, l2, l3, l4];
  return (
    <Svg label="0/1, unbounded, bounded, coin change — one table, four questions" h={360}>
      {rows.map(([k, v], i) => (
        <g key={k} opacity={opac[i]}>
          <T x={80} y={55 + i * 55} s={14} f={C.caramel} w={600}>
            {k}
          </T>
          <T x={80} y={77 + i * 55} s={13} f={C.latte} w={600}>
            {v}
          </T>
        </g>
      ))}
      <T x={300} y={275} s={12} f={C.taupe} a="middle" o={poly}>
        polynomial in the capacity's value,
      </T>
      <T x={300} y={295} s={12} f={C.taupe} a="middle" o={poly}>
        not its bit length
      </T>
      <g opacity={preview}>
        <T x={300} y={325} s={11} f={C.taupe} a="middle">
          next: two sequences, not one
        </T>
        {Array.from({ length: 4 }).map((_, c) => (
          <rect key={c} x={276 + c * 20} y={335} width={14} height={14} fill="none" stroke={C.mocha} strokeWidth={1} />
        ))}
      </g>
    </Svg>
  );
}
