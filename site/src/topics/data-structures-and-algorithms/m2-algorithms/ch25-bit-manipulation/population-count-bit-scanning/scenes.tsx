import type { StepCtx } from '../../../../../reels/types';
import { easeOut, seg } from '../../../../../reels/anim';
import { C, Svg, T, Eq } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md visual idea): crema/taupe = default cells; caramel = the bit or
// value an operation currently acts on / a matched lane; cherry/cherryText = a revealed answer;
// cinnamon = a second distinct role (leading vs. trailing direction, the isolated bit).
//
// Every value drawn is examples.py's own, independently verified by direct execution: the
// step-3 SWAR fold on 0b10110110 (-> 5); the step-4 sparse/dense/zero word race; the step-5/6
// worked word 0b00000000000000001000000000001000 (ctz=3, clz=16, ffs=4, cross-checked against
// ffs_from_isolate); the x86 source's own 0x000f0000 (LZCNT=12, BSR=19) pair; the step-1/7 match
// mask 0b10010100 round-tripped to lane positions [2, 4, 7].

const BOX_H = 26;
const CHAR_W = 0.62;

function boxWidth(label: string, s: number): number {
  return Math.max(30, label.length * s * CHAR_W + 14);
}

function Box({ x, y, label, stroke = C.taupe, fill = C.cocoa, textColor = C.crema, s = 14, o = 1 }: { x: number; y: number; label: string; stroke?: string; fill?: string; textColor?: string; s?: number; o?: number }) {
  const w = boxWidth(label, s);
  return (
    <g opacity={o}>
      <rect x={x - w / 2} y={y - BOX_H / 2} width={w} height={BOX_H} rx={5} fill={fill} stroke={stroke} strokeWidth={1.4} />
      <T x={x} y={y + 4} s={s} f={textColor} a="middle">
        {label}
      </T>
    </g>
  );
}

// --- Step 1 / 2 / 7's shared match mask: mask_to_slots(0b10010100) == [2, 4, 7], verified. ---
const MASK_BITS = '10010100';
const MASK_W = 36;
const maskX = (i: number) => 300 - ((MASK_BITS.length - 1) * MASK_W) / 2 + i * MASK_W;
// string index i (left = MSB) holds bit position (7 - i).
const bitPos = (i: number) => 7 - i;

function MaskRow({ y, lit, cleared = [], s = 15 }: { y: number; lit: number; cleared?: number[]; s?: number }) {
  return (
    <>
      {MASK_BITS.split('').map((b, i) => {
        const shown = i < lit;
        const isCleared = cleared.includes(bitPos(i));
        const stroke = isCleared ? C.taupe : shown && b === '1' ? C.caramel : C.taupe;
        const fillText = isCleared ? C.taupe : shown && b === '1' ? C.caramel : C.crema;
        return (
          <g key={i}>
            <rect x={maskX(i) - (MASK_W - 6) / 2} y={y - 13} width={MASK_W - 6} height={26} rx={4} fill={C.cocoa} stroke={stroke} strokeWidth={shown && b === '1' && !isCleared ? 2 : 1.2} />
            <T x={maskX(i)} y={y + 4} s={s} f={fillText} a="middle">
              {shown ? (isCleared ? '0' : b) : ''}
            </T>
          </g>
        );
      })}
    </>
  );
}

// 1 · MatchMaskHook. A SIMD-style compare lands as one mask value — which lanes, and how many?
export function MatchMaskHook({ t }: StepCtx) {
  const laneIn = easeOut(seg(t, 0.1, 0.6));
  const n = MASK_BITS.length;
  const progress = seg(t, 0.8, 2.6) * n;
  const lit = Math.max(0, Math.min(n, Math.floor(progress)));
  const maskLabelIn = easeOut(seg(t, 2.8, 3.2));
  const questionIn = easeOut(seg(t, 3.4, 3.8));
  return (
    <Svg label="A SIMD compare returns a mask of matches — which lanes, and how many?" h={300}>
      <T x={300} y={30} s={13} f={C.taupe} a="middle">
        8 lanes, compared at once
      </T>
      <g opacity={laneIn}>
        <MaskRow y={75} lit={n} s={16} />
      </g>
      <T x={300} y={115} s={12} f={C.taupe} a="middle" o={laneIn}>
        lit cells matched; dark cells didn't
      </T>
      <T x={300} y={155} s={13} f={C.crema} a="middle" o={maskLabelIn}>
        the result lands as one number: mask = 0b{MASK_BITS}
      </T>
      <T x={300} y={195} s={13} f={C.taupe} a="middle" o={maskLabelIn}>
        3 of 8 lanes matched — but which 3?
      </T>
      <T x={300} y={245} s={13} f={C.cherryText} a="middle" o={questionIn}>
        one number can hide many lanes — reading them back isn't free
      </T>
    </Svg>
  );
}

// 2 · TzcntLzcntPredict. Same mask, swept from both ends to the first 1.
export function TzcntLzcntPredict({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.7));
  const sweepIn = easeOut(seg(t, 1.0, 2.0));
  return (
    <Svg label="POPCNT counts a word's set bits in one step. What do TZCNT and LZCNT count?" h={300}>
      <T x={300} y={30} s={13} f={C.taupe} a="middle" o={l}>
        the same mask
      </T>
      <g opacity={l}>
        <MaskRow y={75} lit={MASK_BITS.length} s={16} />
      </g>
      <T x={maskX(0) - 26} y={115} s={11} f={C.cinnamon} a="end" o={sweepIn}>
        leading →
      </T>
      <T x={maskX(MASK_BITS.length - 1) + 26} y={115} s={11} f={C.cinnamon} a="start" o={sweepIn}>
        ← trailing
      </T>
      <T x={300} y={165} s={13} f={C.crema} a="middle" o={l}>
        POPCNT: how many are set.
      </T>
      <T x={300} y={200} s={13} f={C.crema} a="middle" o={l}>
        TZCNT / LZCNT: ?
      </T>
      <T x={300} y={245} s={13} f={C.taupe} a="middle" o={l}>
        zeros counted in from which end?
      </T>
    </Svg>
  );
}

// 3 · SwarPopcountTrace. 0b10110110 folded 2-bit -> 4-bit -> 8-bit, 3 folds, always.
const SWAR_BYTE = '10110110';
const SWAR_ROWS: { values: string[]; y: number }[] = [
  { values: SWAR_BYTE.split(''), y: 60 },
  { values: ['1', '2', '1', '1'], y: 120 },
  { values: ['3', '2'], y: 180 },
  { values: ['5'], y: 240 },
];

function FoldRow({ values, y, cellW, s = 15, fill = C.crema }: { values: string[]; y: number; cellW: number; s?: number; fill?: string }) {
  const startX = 300 - ((values.length - 1) * cellW) / 2;
  return (
    <>
      {values.map((v, i) => (
        <g key={i}>
          <rect x={startX + i * cellW - (cellW - 6) / 2} y={y - 13} width={cellW - 6} height={26} rx={4} fill={C.cocoa} stroke={C.taupe} strokeWidth={1.2} />
          <T x={startX + i * cellW} y={y + 4} s={s} f={fill} a="middle">
            {v}
          </T>
        </g>
      ))}
    </>
  );
}

export function SwarPopcountTrace({ t }: StepCtx) {
  const rowIns = [easeOut(seg(t, 0.1, 0.5)), easeOut(seg(t, 0.8, 1.3)), easeOut(seg(t, 1.6, 2.1)), easeOut(seg(t, 2.4, 2.9))];
  const captionIn = easeOut(seg(t, 3.1, 3.5));
  const widths = [30, 56, 90, 150];
  return (
    <Svg label="Count every bit in a fixed number of folds — pairs, then nibbles, then bytes" h={300}>
      {SWAR_ROWS.map((row, i) => (
        <g key={i} opacity={rowIns[i]}>
          <FoldRow values={row.values} y={row.y} cellW={widths[i]} fill={i === SWAR_ROWS.length - 1 ? C.cherryText : C.crema} />
        </g>
      ))}
      <T x={300} y={270} s={13} f={C.taupe} a="middle" o={captionIn}>
        3 folds for 8 bits, every time — width decides the count
      </T>
    </Svg>
  );
}

// A row of `n` small tick squares, `filled` of them lit.
function Ticks({ x, y, n, filled, w, color }: { x: number; y: number; n: number; filled: number; w: number; color: string }) {
  const startX = x - ((n - 1) * w) / 2;
  return (
    <>
      {Array.from({ length: n }).map((_, i) => (
        <rect key={i} x={startX + i * w - (w - 6) / 2} y={y - 10} width={w - 6} height={20} rx={3} fill={i < filled ? color : C.cocoa} stroke={i < filled ? color : C.taupe} strokeWidth={1.2} />
      ))}
    </>
  );
}

// 4 · KernighanVsSwarPredict. Fixed SWAR folds vs. the Kernighan loop's variable iterations.
export function KernighanVsSwarPredict({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.7));
  const raceProgress = seg(t, 1.0, 3.0);
  const swarTicks = Math.min(5, Math.floor(raceProgress * 5 + 1));
  const loopTicks = Math.min(2, Math.floor(raceProgress * 2 + 1));
  return (
    <Svg label="SWAR's fold count is fixed by width. When does one-bit-at-a-time win instead?" h={300}>
      <T x={300} y={30} s={13} f={C.taupe} a="middle" o={l}>
        a 32-bit word with only 2 bits set
      </T>
      <T x={180} y={75} s={13} f={C.crema} a="middle" o={l}>
        SWAR: fixed folds
      </T>
      <g opacity={l}>
        <Ticks x={180} y={110} n={5} filled={swarTicks} w={22} color={C.cinnamon} />
      </g>
      <T x={420} y={75} s={13} f={C.crema} a="middle" o={l}>
        x {'&'}= x-1 loop
      </T>
      <g opacity={l}>
        <Ticks x={420} y={110} n={2} filled={loopTicks} w={22} color={C.caramel} />
      </g>
      <T x={300} y={175} s={13} f={C.crema} a="middle" o={l}>
        the loop clears one set bit per iteration — how many iterations here?
      </T>
      <T x={300} y={225} s={13} f={C.taupe} a="middle" o={l}>
        and what happens when every bit is set instead?
      </T>
    </Svg>
  );
}

// 5 · FfsFromIsolate. x & -x isolates the lowest bit; feed it to clz; ffs = w - clz(x & -x).
export function FfsFromIsolate({ t }: StepCtx) {
  const xIn = easeOut(seg(t, 0.1, 0.5));
  const isoIn = easeOut(seg(t, 0.9, 1.4));
  const clzIn = easeOut(seg(t, 1.8, 2.3));
  const eqIn = easeOut(seg(t, 2.7, 3.3));
  return (
    <Svg label="ffs(x) = w - clz(x & -x) — topic 87's isolated lowest bit, fed into a leading-zero count" h={300}>
      <Box x={150} y={70} label="x (32-bit word)" s={13} o={xIn} />
      <T x={300} y={70} s={16} f={C.taupe} a="middle" o={isoIn}>
        →
      </T>
      <Box x={420} y={70} label="x & -x = 8" s={13} stroke={C.caramel} textColor={C.caramel} o={isoIn} />
      <T x={300} y={140} s={12} f={C.taupe} a="middle" o={isoIn}>
        x & -x clears every set bit but the lowest one
      </T>
      <Box x={300} y={190} label="clz(8, 32) = 28" s={14} stroke={C.cinnamon} textColor={C.cinnamon} o={clzIn} />
      <Eq x={300} y={245} a="middle" o={eqIn} f={C.cherryText}>
        ffs = 32 − 28 = 4
      </Eq>
    </Svg>
  );
}

// 6 · WorkedCtzClzFfs. The find-first-set source's own worked word, and the zero-word sentinel.
export function WorkedCtzClzFfs({ t }: StepCtx) {
  const barIn = easeOut(seg(t, 0.1, 0.5));
  const labelsIn = easeOut(seg(t, 0.9, 1.6));
  const zeroIn = easeOut(seg(t, 2.6, 3.2));
  // worked word: 32 bits, lowest set bit at position 3 (3 trailing zeros), 16 leading zeros.
  const barX0 = 140;
  const barX1 = 460;
  const dotX = barX1 - ((3 + 1) / 32) * (barX1 - barX0); // schematic position of the lowest set bit
  return (
    <Svg label="The same 32-bit word: ctz=3, clz=16, ffs=4 — and what a zero word returns" h={300}>
      <g opacity={barIn}>
        <rect x={barX0} y={55} width={barX1 - barX0} height={22} rx={4} fill={C.cocoa} stroke={C.taupe} strokeWidth={1.4} />
        <circle cx={dotX} cy={66} r={5} fill={C.caramel} />
      </g>
      <g opacity={labelsIn}>
        <T x={barX0 + 10} y={100} s={12} f={C.cinnamon} a="start">
          clz = 16
        </T>
        <T x={barX1 - 10} y={100} s={12} f={C.caramel} a="end">
          ctz = 3
        </T>
        <T x={300} y={135} s={13} f={C.cherryText} a="middle">
          ffs = 4 (1-based: ctz + 1)
        </T>
      </g>
      <T x={300} y={190} s={12} f={C.taupe} a="middle" o={zeroIn}>
        the same word, but all zero:
      </T>
      <g opacity={zeroIn}>
        <rect x={barX0} y={210} width={barX1 - barX0} height={22} rx={4} fill={C.cocoa} stroke={C.taupe} strokeWidth={1.4} />
      </g>
      <T x={300} y={265} s={13} f={C.cherryText} a="middle" o={zeroIn}>
        ctz = clz = 32 — the word's own width, a defined sentinel
      </T>
    </Svg>
  );
}

// 7 · MaskToSlots. Back to the hook: clear the lowest set bit, read its position, repeat.
export function MaskToSlots({ t }: StepCtx) {
  const n = 3; // 3 set bits in the mask
  const progress = seg(t, 0.2, 3.0) * n;
  const tick = Math.max(0, Math.min(n, Math.floor(progress)));
  const positions = [2, 4, 7];
  const cleared = positions.slice(0, tick);
  const resultIn = easeOut(seg(t, 3.2, 3.6));
  return (
    <Svg label="Back to the match mask: clear the lowest set bit, read its position, repeat" h={300}>
      <T x={300} y={30} s={13} f={C.taupe} a="middle">
        mask = 0b{MASK_BITS}
      </T>
      <MaskRow y={75} lit={MASK_BITS.length} cleared={cleared} />
      <T x={300} y={120} s={12} f={C.taupe} a="middle">
        {tick < n ? `find the lowest set bit, clear it with x & (x-1)` : 'done — mask is zero'}
      </T>
      <T x={300} y={165} s={14} f={C.crema} a="middle">
        recovered positions: [{positions.slice(0, tick).join(', ')}]
      </T>
      <T x={300} y={225} s={13} f={C.cherryText} a="middle" o={resultIn}>
        2, 4, 7 — exactly the lanes that matched in step 1
      </T>
    </Svg>
  );
}

// 8 · Recap. One mask, three distinct jobs.
export function Recap({ t }: StepCtx) {
  const cards = [
    { label: 'POPCNT: how many bits are set', x: 300, y: 70 },
    { label: 'TZCNT / LZCNT: where the nearest edge is', x: 300, y: 125 },
    { label: 'clear-and-repeat: where, exactly, one at a time', x: 300, y: 180 },
  ];
  return (
    <Svg label="One mask, three questions: how many, where's the edge, where exactly" h={280}>
      {cards.map((c, i) => {
        const op = easeOut(seg(t, 0.2 + i * 0.6, 0.6 + i * 0.6));
        return (
          <T key={c.label} x={c.x} y={c.y} s={13} f={C.crema} a="middle" o={op}>
            {c.label}
          </T>
        );
      })}
      <T x={300} y={240} s={13} f={C.crema} a="middle" o={easeOut(seg(t, 2.2, 2.6))}>
        topic 87's x & -x, one chapter earlier, is underneath all three
      </T>
    </Svg>
  );
}
