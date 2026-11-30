import type { StepCtx } from '../../../../../reels/types';
import { easeOut, seg } from '../../../../../reels/anim';
import { C, Draw, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md visual idea): crema = the state currently being filled; latte =
// a filled state's settled value; taupe = a state not yet reached; caramel = the transition
// being read right now (the one or two earlier cells a state's value is computed from);
// cinnamon (rare) = the alternative choice considered and rejected at a transition;
// cherryText = a dropped/rolled-away cell that reconstruction would have needed.
//
// Every number drawn is this topic's own running example, independently built and verified in
// examples.py: 8 houses with values 6,2,9,4,5,8,3,7; naive recursion 67 calls; tabulated
// values [6,6,15,15,20,23,23,30]; the optimal set of houses 0,2,5,7 summing to 30.

type Pt = readonly [number, number];

const VALUES = [6, 2, 9, 4, 5, 8, 3, 7];
const TABLE = [6, 6, 15, 15, 20, 23, 23, 30];
const CHOSEN = new Set([0, 2, 5, 7]);
const N = VALUES.length;

const HOUSE_X = (i: number) => 68 + i * 65;
const BOX_W = 54;
const BOX_H = 30;
const CHAR_W = 0.62; // JetBrains Mono's advance width, as a fraction of font size.

/** A label's own box width: wide enough for its text at its font size, never narrower than BOX_W. */
function boxWidth(label: string, s: number): number {
  return Math.max(BOX_W, label.length * s * CHAR_W + 16);
}

/** A rounded box node, centered at (x, y), with a label inside, sized to fit the label. */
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

/** Edge between two boxes' facing edges (never their centers, and never through either label),
 * so a line never crosses a label — each box's real half-width (from its own label) is used. */
function boxEdge(p1: Pt, p2: Pt, w1 = BOX_W, w2 = BOX_W): [Pt, Pt] {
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

// 1 · NaiveBlowup. Eight houses, then the naive recursion's call tree, two subproblems (best(5)
// and best(4)) each lit up at two different tree positions to show the real re-derivation.
export function NaiveBlowup({ t }: StepCtx) {
  const bars = easeOut(seg(t, 0.1, 0.9));
  const tree = easeOut(seg(t, 1.0, 2.0));
  const repeat = easeOut(seg(t, 2.1, 2.6));
  const counter = easeOut(seg(t, 2.8, 3.3));

  const ROOT: Pt = [300, 50];
  const L1: Pt[] = [[160, 110], [440, 110]]; // best(6), best(5)
  const L2: Pt[] = [[90, 175], [230, 175], [370, 175], [510, 175]]; // best(5), best(4), best(4), best(3)
  const l1Labels = ['best(6)', 'best(5)'];
  const l2Labels = ['best(5)', 'best(4)', 'best(4)', 'best(3)'];

  return (
    <Svg label="Eight houses; the naive recursion's call tree re-derives best(5) and best(4) from scratch at two different places each" h={340}>
      {VALUES.map((v, i) => (
        <g key={i} opacity={bars}>
          <rect x={HOUSE_X(i) - 16} y={34 - v * 2.2} width={32} height={v * 2.2} rx={3} fill={C.cocoa} stroke={C.taupe} strokeWidth={1} />
          <T x={HOUSE_X(i)} y={48} s={13} f={C.latte} a="middle">
            {v}
          </T>
        </g>
      ))}
      <g transform="translate(0 58)" opacity={tree}>
        <Box x={ROOT[0]} y={ROOT[1]} label="best(7)" stroke={C.crema} />
        {L1.map((p, i) => (
          <g key={i}>
            <Draw pts={boxEdge(ROOT, p, boxWidth('best(7)', 14), boxWidth(l1Labels[i], 14))} t={t} from={1.0} to={1.3} stroke={C.taupe} w={1.4} />
            <Box x={p[0]} y={p[1]} label={l1Labels[i]} />
          </g>
        ))}
        {L2.map((p, i) => {
          const parent = i < 2 ? L1[0] : L1[1];
          const parentLabel = i < 2 ? l1Labels[0] : l1Labels[1];
          const isRepeat = i === 0 || i === 1 || i === 2; // best(5) and both best(4) boxes
          return (
            <g key={i}>
              <Draw pts={boxEdge(parent, p, boxWidth(parentLabel, 14), boxWidth(l2Labels[i], 13))} t={t} from={1.4} to={1.7} stroke={C.taupe} w={1.2} />
              <Box
                x={p[0]}
                y={p[1]}
                label={l2Labels[i]}
                s={13}
                stroke={isRepeat ? C.caramel : C.taupe}
                textColor={isRepeat ? C.caramel : C.latte}
                o={isRepeat ? 1 : 0.8}
              />
            </g>
          );
        })}
        <T x={300} y={240} s={13} f={C.caramel} a="middle" o={repeat}>
          best(5) and best(4) each get re-derived from scratch, more than once
        </T>
      </g>
      <T x={150} y={332} s={16} f={C.caramel} a="middle" o={counter}>
        67 calls
      </T>
      <T x={450} y={332} s={16} f={C.latte} a="middle" o={counter}>
        answer: 30
      </T>
    </Svg>
  );
}

// 2 · PredictMemoize. The question frame: would caching collapse the tree's repeated work to
// one pass over the eight distinct houses?
export function PredictMemoize({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  return (
    <Svg label="If every repeated question only had to be answered once, would the sixty-seven calls become eight?" h={300}>
      <g opacity={l}>
        <Box x={180} y={90} label="best(5)" stroke={C.caramel} textColor={C.caramel} />
        <Box x={180} y={160} label="best(5)" stroke={C.caramel} textColor={C.caramel} />
        <Draw pts={[[180, 105], [180, 145]]} t={t} from={0.3} to={0.6} stroke={C.caramel} w={1.4} dash="3 3" />
        <T x={260} y={128} s={13} f={C.taupe} a="start">
          the same question, asked twice
        </T>
        <Box x={440} y={90} label="best(4)" stroke={C.caramel} textColor={C.caramel} />
        <Box x={440} y={160} label="best(4)" stroke={C.caramel} textColor={C.caramel} />
        <Draw pts={[[440, 105], [440, 145]]} t={t} from={0.3} to={0.6} stroke={C.caramel} w={1.4} dash="3 3" />
      </g>
      <T x={300} y={222} s={14} f={C.crema} a="middle" o={l}>
        eight houses, eight distinct questions —
      </T>
      <T x={300} y={244} s={14} f={C.crema} a="middle" o={l}>
        how many need answering once?
      </T>
    </Svg>
  );
}

// 3 · StateTransition. Name the state, the transition, the base case.
export function StateTransition({ t }: StepCtx) {
  const state = easeOut(seg(t, 0.1, 0.6));
  const trans = easeOut(seg(t, 0.8, 1.6));
  const base = easeOut(seg(t, 1.8, 2.2));

  return (
    <Svg label="State: house i. Transition: best(i) is the better of skipping house i or taking it plus best(i-2)" h={300}>
      <T x={300} y={40} s={13} f={C.latte} a="middle" o={state}>
        state: which house are we deciding
      </T>
      <g opacity={trans}>
        <Box x={120} y={120} label="best(i-2)" s={12} />
        <Box x={300} y={120} label="best(i-1)" s={12} />
        <Box x={480} y={120} label="best(i)" stroke={C.caramel} textColor={C.caramel} />
        <Draw pts={boxEdge([480, 120], [120, 120], boxWidth('best(i)', 14), boxWidth('best(i-2)', 12))} t={t} from={1.0} to={1.3} stroke={C.caramel} w={1.4} />
        <Draw pts={boxEdge([480, 120], [300, 120], boxWidth('best(i)', 14), boxWidth('best(i-1)', 12))} t={t} from={1.0} to={1.3} stroke={C.caramel} w={1.4} />
      </g>
      <T x={300} y={180} s={14} f={C.crema} a="middle" o={trans}>
        best(i) = max( best(i-1), value(i) + best(i-2) )
      </T>
      <T x={300} y={230} s={13} f={C.latte} a="middle" o={base}>
        base case: best(0) = value(0), best(-1) = 0
      </T>
    </Svg>
  );
}

// 4 · FillTable. The table fills left to right; each fill highlights the one or two cells it
// reads and the rejected option.
export function FillTable({ t }: StepCtx) {
  return (
    <Svg label="Filled left to right, each cell reads only the two cells already behind it" h={260}>
      <T x={300} y={30} s={13} f={C.latte} a="middle">
        evaluation order: i = 0, 1, 2, … 7
      </T>
      {VALUES.map((v, i) => {
        const fillAt = 0.3 + i * 0.35;
        const filled = easeOut(seg(t, fillAt, fillAt + 0.25));
        const reading = easeOut(seg(t, fillAt - 0.15, fillAt));
        return (
          <g key={i}>
            {i >= 1 && (
              <Draw
                pts={boxEdge([HOUSE_X(i), 110], [HOUSE_X(i - 1), 110])}
                t={t}
                from={fillAt - 0.15}
                to={fillAt}
                stroke={C.caramel}
                w={1.3}
                o={reading}
              />
            )}
            {i >= 2 && (
              <Draw
                pts={boxEdge([HOUSE_X(i), 110], [HOUSE_X(i - 2), 110])}
                t={t}
                from={fillAt - 0.15}
                to={fillAt}
                stroke={C.cinnamon}
                w={1.1}
                o={reading * 0.8}
              />
            )}
            <Box x={HOUSE_X(i)} y={110} label={filled > 0.5 ? String(TABLE[i]) : '·'} stroke={filled > 0.5 ? C.latte : C.taupe} textColor={filled > 0.5 ? C.crema : C.taupe} />
            <T x={HOUSE_X(i)} y={145} s={11} f={C.taupe} a="middle">
              v={v}
            </T>
          </g>
        );
      })}
      <T x={300} y={220} s={14} f={C.caramel} a="middle" o={easeOut(seg(t, 3.0, 3.4))}>
        every cell settled before the next cell asks for it
      </T>
    </Svg>
  );
}

// 5 · MemoVsTab. The same recurrence, read top-down with a cache and bottom-up as a fill.
export function MemoVsTab({ t }: StepCtx) {
  const left = easeOut(seg(t, 0.1, 1.2));
  const right = easeOut(seg(t, 0.1, 1.2));
  return (
    <Svg label="Same recurrence: recursion with a cache on the left, the table filled forward on the right" h={280}>
      <T x={150} y={30} s={13} f={C.latte} a="middle">
        top-down, cached
      </T>
      <g opacity={left}>
        <Box x={150} y={80} label="best(7)" />
        <Box x={90} y={140} label="best(6)" />
        <Box x={210} y={140} label="best(5)" stroke={C.caramel} textColor={C.caramel} />
        <Draw pts={boxEdge([150, 80], [90, 140], boxWidth('best(7)', 14), boxWidth('best(6)', 14))} t={t} from={0.3} to={0.6} stroke={C.taupe} w={1.2} />
        <Draw pts={boxEdge([150, 80], [210, 140], boxWidth('best(7)', 14), boxWidth('best(5)', 14))} t={t} from={0.3} to={0.6} stroke={C.taupe} w={1.2} />
        <T x={210} y={175} s={11} f={C.caramel} a="middle">
          cache hit
        </T>
      </g>
      <T x={450} y={30} s={13} f={C.latte} a="middle">
        bottom-up, filled
      </T>
      <g opacity={right}>
        {TABLE.slice(0, 4).map((v, i) => (
          <Box key={i} x={340 + i * 72} y={140} label={String(v)} stroke={C.latte} />
        ))}
      </g>
      <T x={300} y={222} s={14} f={C.crema} a="middle" o={easeOut(seg(t, 1.6, 2.1))}>
        no call stack on the right —
      </T>
      <T x={300} y={244} s={14} f={C.crema} a="middle" o={easeOut(seg(t, 1.6, 2.1))}>
        the full order had to be fixed first
      </T>
    </Svg>
  );
}

// 6 · RollingArray. The table collapses to a two-wide sliding window.
export function RollingArray({ t }: StepCtx) {
  const windowStart = Math.min(6, Math.floor(seg(t, 0.3, 3.0) * 7));
  return (
    <Svg label="Every cell only ever reads the two before it — the window slides, everything behind it fades" h={260}>
      {VALUES.map((_, i) => {
        const inWindow = i === windowStart || i === windowStart + 1;
        const past = i < windowStart;
        const future = i > windowStart + 1;
        const o = past ? 0.25 : future ? 0.4 : 1;
        return (
          <g key={i}>
            <Box
              x={HOUSE_X(i)}
              y={110}
              label={future ? '·' : String(TABLE[i])}
              stroke={inWindow ? C.caramel : C.taupe}
              textColor={inWindow ? C.caramel : past ? C.cherryText : C.latte}
              o={o}
            />
          </g>
        );
      })}
      <T x={300} y={160} s={13} f={C.taupe} a="middle">
        only two cells are ever alive at once
      </T>
      <T x={300} y={220} s={14} f={C.caramel} a="middle" o={easeOut(seg(t, 3.1, 3.5))}>
        the window's width is the transition's whole dependency
      </T>
    </Svg>
  );
}

// 7 · PredictReconstruction. The question frame: can the rolled version still say which houses?
export function PredictReconstruction({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  return (
    <Svg label="The rolled version still returns thirty. Can it still say which four houses were chosen?" h={260}>
      <g opacity={l}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Box key={i} x={HOUSE_X(i)} y={120} label="?" stroke={C.cherry} textColor={C.cherryText} o={0.5} />
        ))}
        <Box x={HOUSE_X(6)} y={120} label="23" stroke={C.caramel} textColor={C.caramel} />
        <Box x={HOUSE_X(7)} y={120} label="30" stroke={C.caramel} textColor={C.caramel} />
      </g>
      <T x={300} y={75} s={14} f={C.taupe} a="middle" o={l}>
        only the last two cells survived the roll
      </T>
      <T x={300} y={180} s={14} f={C.crema} a="middle" o={l}>
        the total survived — did the trail that produced it?
      </T>
    </Svg>
  );
}

// 8 · Reconstruction. Walk the full table backward, lighting up the chosen houses.
export function Reconstruction({ t }: StepCtx) {
  const table = easeOut(seg(t, 0.1, 0.6));
  const walkIdx = Math.max(0, Math.min(N - 1, Math.floor(seg(t, 0.8, 3.2) * N)));
  return (
    <Svg label="A traceback walks backward from the final house, lighting up exactly the houses that were taken" h={280}>
      {VALUES.map((v, i) => {
        const settled = N - 1 - walkIdx <= i;
        const chosen = CHOSEN.has(i) && settled;
        return (
          <g key={i} opacity={table}>
            <Box x={HOUSE_X(i)} y={110} label={String(TABLE[i])} stroke={settled ? (chosen ? C.caramel : C.taupe) : C.mocha} textColor={settled ? (chosen ? C.caramel : C.latte) : C.taupe} />
            <T x={HOUSE_X(i)} y={145} s={11} f={chosen && settled ? C.caramel : C.taupe} a="middle">
              {chosen && settled ? 'taken' : '·'}
            </T>
          </g>
        );
      })}
      <T x={300} y={200} s={13} f={C.taupe} a="middle">
        traceback walks right to left
      </T>
      <T x={300} y={240} s={14} f={C.caramel} a="middle" o={easeOut(seg(t, 3.3, 3.7))}>
        houses 0, 2, 5, 7 — total 30, matching brute force exactly
      </T>
    </Svg>
  );
}

// 9 · Recap. The four decisions, with a faint preview of the next topic's two-dimensional table.
export function Recap({ t }: StepCtx) {
  const l1 = easeOut(seg(t, 0.1, 0.5));
  const l2 = easeOut(seg(t, 0.6, 1.0));
  const l3 = easeOut(seg(t, 1.1, 1.5));
  const l4 = easeOut(seg(t, 1.6, 2.0));
  const preview = easeOut(seg(t, 2.3, 2.8));
  const rows = [
    ['state', 'which subproblem'],
    ['transition', 'how it reads smaller states'],
    ['base case', 'where it stops'],
    ['evaluation order', 'what keeps that true'],
  ];
  const opac = [l1, l2, l3, l4];
  return (
    <Svg label="State, transition, base case, evaluation order — four decisions, answered differently on every table in this chapter" h={320}>
      {rows.map(([k, v], i) => (
        <g key={k} opacity={opac[i]}>
          <T x={80} y={55 + i * 62} s={14} f={C.caramel} w={600}>
            {k}
          </T>
          <T x={80} y={78 + i * 62} s={13} f={C.latte} w={600}>
            {v}
          </T>
        </g>
      ))}
      <g opacity={preview}>
        {Array.from({ length: 3 }).map((_, r) =>
          Array.from({ length: 4 }).map((_, c) => <rect key={`${r}-${c}`} x={420 + c * 20} y={240 + r * 20} width={16} height={16} fill="none" stroke={C.mocha} strokeWidth={1} />),
        )}
        <T x={480} y={208} s={11} f={C.taupe} a="middle">
          next: a table over a
        </T>
        <T x={480} y={236} s={11} f={C.taupe} a="middle">
          sequence and a capacity
        </T>
      </g>
    </Svg>
  );
}
