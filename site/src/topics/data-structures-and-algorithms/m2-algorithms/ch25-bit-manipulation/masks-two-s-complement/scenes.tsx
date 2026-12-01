import type { StepCtx } from '../../../../../reels/types';
import { easeOut, seg } from '../../../../../reels/anim';
import { C, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md visual idea): crema/taupe = default bit cells; caramel = the bit(s)
// an operation currently acts on; cherry = a revealed answer; cinnamon = a second distinct role
// (the wrong trace, the logical-shift fill, the newly-widened bits).
//
// Every bit pattern drawn is examples.py's own, independently verified by direct execution:
// GfG's own worked instance x = 10101010 for clear/isolate lowest set bit; the power-of-two
// instance x = 16; the two's-complement negation of every 8-bit value cross-checked against
// Python's own arithmetic; the all-ones (-1) arithmetic-vs-logical shift divergence; the
// sign-extension of -42 from 8 to 16 bits.

const BIT_W = 32;
const BIT_H = 32;

function bitsOf(x: number, width: number): string[] {
  return x
    .toString(2)
    .padStart(width, '0')
    .split('');
}

function BitRow({ x, y, bits, highlight = [], cinnamonAt = [], label, s = 14, cellW = BIT_W }: { x: number; y: number; bits: string[]; highlight?: number[]; cinnamonAt?: number[]; label?: string; s?: number; cellW?: number }) {
  const n = bits.length;
  const startX = x - (n * cellW) / 2;
  return (
    <g>
      {bits.map((b, i) => {
        const isHi = highlight.includes(i);
        const isCin = cinnamonAt.includes(i);
        return (
          <g key={i}>
            <rect x={startX + i * cellW} y={y - BIT_H / 2} width={cellW - 2} height={BIT_H} rx={4} fill={C.cocoa} stroke={isCin ? C.cinnamon : isHi ? C.caramel : C.taupe} strokeWidth={isHi || isCin ? 2 : 1.2} />
            <T x={startX + i * cellW + cellW / 2 - 1} y={y + 5} s={s} f={isCin ? C.cinnamon : isHi ? C.caramel : C.crema} a="middle">
              {b}
            </T>
          </g>
        );
      })}
      {label && (
        <T x={300} y={y - BIT_H / 2 - 8} s={12} f={C.taupe} a="middle">
          {label}
        </T>
      )}
    </g>
  );
}

// 1 · FourBitOps. One word, four operations traced live: set, clear, test, toggle.
export function FourBitOps({ t }: StepCtx) {
  const base = 0b01001010;
  const k = 2; // 0-indexed bit position highlighted (bit index 2 from the right)
  const ops = [
    { name: 'set', result: base | (1 << k) },
    { name: 'clear', result: base & ~(1 << k) & 0xff },
    { name: 'toggle', result: base ^ (1 << k) },
  ];
  const n = ops.length;
  const progress = seg(t, 0.1, 3.0) * n;
  const idx = Math.max(0, Math.min(n - 1, Math.floor(progress)));
  const resultIn = easeOut(seg(t, 3.2, 3.6));
  const bitIdxFromLeft = 7 - k;
  return (
    <Svg label="One shifted mask, one operator: set, clear, toggle, test" h={280}>
      <BitRow x={300} y={70} bits={bitsOf(base, 8)} highlight={[bitIdxFromLeft]} label="start" />
      <BitRow x={300} y={120} bits={bitsOf(ops[idx].result, 8)} highlight={[bitIdxFromLeft]} label={ops[idx].name} />
      <T x={300} y={170} s={13} f={C.crema} a="middle" o={resultIn}>
        each one: a mask built from 1 shifted left by k, then one operator
      </T>
    </Svg>
  );
}

// 2 · ClearLowestSetBit. x & (x-1) traced bit by bit on GfG's own instance.
export function ClearLowestSetBit({ t }: StepCtx) {
  const x = 0b10101010;
  const xMinus1 = x - 1;
  const result = x & xMinus1;
  const rowsIn = easeOut(seg(t, 0.1, 0.5));
  const highlightIn = easeOut(seg(t, 1.0, 1.5));
  const resultIn = easeOut(seg(t, 2.0, 2.5));
  // bits below and including the lowest set bit of x, counted from the left (8-bit)
  const lowestBitFromRight = 1; // x = 10101010, lowest set bit at index 1
  const belowFromLeft = [8 - 1 - lowestBitFromRight, 8 - 1 - 0];
  return (
    <Svg label="Subtracting one flips the lowest set bit and everything below it" h={300}>
      <g opacity={rowsIn}>
        <BitRow x={300} y={60} bits={bitsOf(x, 8)} label="x" />
        <BitRow x={300} y={105} bits={bitsOf(xMinus1, 8)} cinnamonAt={highlightIn > 0 ? belowFromLeft : []} label="x-1" />
        <BitRow x={300} y={150} bits={bitsOf(result, 8)} label="x & (x-1)" />
      </g>
      <T x={300} y={200} s={13} f={C.crema} a="middle" o={resultIn}>
        the lowest set bit and every bit below it flip in x-1
      </T>
    </Svg>
  );
}

// 3 · PredictPowerOfTwo question frame has no dedicated scene content beyond the setup;
// shown via the predict step's own options UI. Render the same clear-bit trace as context.
export function PredictPowerOfTwo({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  const x = 16;
  const result = x & (x - 1);
  return (
    <Svg label="You know what clears the lowest set bit — what does it mean when nothing is left?" h={260}>
      <g opacity={l}>
        <BitRow x={300} y={70} bits={bitsOf(x, 8)} label="x = 16" />
        <BitRow x={300} y={115} bits={bitsOf(result, 8)} label="x & (x-1)" />
      </g>
      <T x={300} y={170} s={13} f={C.crema} a="middle" o={l}>
        what does x && !(x & (x-1)) actually test?
      </T>
    </Svg>
  );
}

// 4 · IsolateLowestSetBit. x & -x traced via the carry chain of ~x + 1.
export function IsolateLowestSetBit({ t }: StepCtx) {
  const x = 0b10101010;
  const notX = (~x) & 0xff;
  const negX = (notX + 1) & 0xff;
  const result = x & negX;
  const rows = [
    { bits: bitsOf(x, 8), label: 'x' },
    { bits: bitsOf(notX, 8), label: '~x' },
    { bits: bitsOf(negX, 8), label: '-x = ~x + 1' },
    { bits: bitsOf(result, 8), label: 'x & -x' },
  ];
  const n = rows.length;
  const progress = seg(t, 0.1, 3.2) * n;
  const idx = Math.max(0, Math.min(n - 1, Math.floor(progress)));
  const resultIn = easeOut(seg(t, 3.4, 3.8));
  return (
    <Svg label="Negation's own carry chain turns that clear into an isolate" h={360}>
      {rows.slice(0, idx + 1).map((r, i) => (
        <BitRow key={i} x={300} y={65 + i * 58} bits={r.bits} label={r.label} highlight={i === idx ? [6] : []} />
      ))}
      <T x={300} y={310} s={13} f={C.cherryText} a="middle" o={resultIn}>
        one bit survives the AND: the lowest set bit of x
      </T>
    </Svg>
  );
}

// 5 · ShiftSignFill. Arithmetic vs logical right shift on the same negative value, side by side.
export function ShiftSignFill({ t }: StepCtx) {
  const allOnes = 0b11111111; // -1 in 8-bit two's complement
  const arith = 0b11111111; // arithmetic shift right by 1: sign-filled, stays -1
  const logical = 0b01111111; // logical shift right by 1: zero-filled, becomes 127
  const startIn = easeOut(seg(t, 0.1, 0.5));
  const arithIn = easeOut(seg(t, 0.8, 1.4));
  const logicalIn = easeOut(seg(t, 1.6, 2.2));
  const resultIn = easeOut(seg(t, 2.4, 2.8));
  return (
    <Svg label="Arithmetic shift repeats the sign bit; logical shift always fills with zero" h={300}>
      <g opacity={startIn}>
        <BitRow x={300} y={55} bits={bitsOf(allOnes, 8)} label="x (= -1)" />
      </g>
      <g opacity={arithIn}>
        <BitRow x={300} y={105} bits={bitsOf(arith, 8)} highlight={[0]} label="arith >> 1" />
      </g>
      <g opacity={logicalIn}>
        <BitRow x={300} y={150} bits={bitsOf(logical, 8)} cinnamonAt={[0]} label="logical >> 1" />
      </g>
      <T x={300} y={200} s={13} f={C.crema} a="middle" o={resultIn}>
        same bits, different number: still -1, versus 127
      </T>
    </Svg>
  );
}

// 6 · SignExtend. Widening -42 from 8 bits to 16 bits by repeating the sign bit leftward.
export function SignExtend({ t }: StepCtx) {
  const x8 = 0b11010110; // -42 in 8-bit two's complement
  const x16 = 0b1111111111010110; // -42 in 16-bit two's complement
  const narrowIn = easeOut(seg(t, 0.1, 0.6));
  const wideIn = easeOut(seg(t, 1.0, 1.8));
  const resultIn = easeOut(seg(t, 2.0, 2.4));
  const newBits = [0, 1, 2, 3, 4, 5, 6, 7]; // the 8 newly-added high bits, from the left
  return (
    <Svg label="Widening a value repeats that same sign bit leftward instead" h={280}>
      <g opacity={narrowIn}>
        <BitRow x={300} y={60} bits={bitsOf(x8, 8)} label="8 bits" s={13} />
      </g>
      <g opacity={wideIn}>
        <BitRow x={300} y={110} bits={bitsOf(x16, 16)} cinnamonAt={newBits} label="16 bits" s={11} />
      </g>
      <T x={300} y={160} s={13} f={C.crema} a="middle" o={resultIn}>
        the added bits copy the original sign bit — still -42
      </T>
    </Svg>
  );
}

// 7 · Recap. Four cards: single-bit ops, clear/isolate lowest bit, power-of-two, sign-aware shift.
export function Recap({ t }: StepCtx) {
  const cards = [
    { label: 'set/clear/toggle/test', x: 150, y: 80 },
    { label: 'clear/isolate lowest bit', x: 450, y: 80 },
    { label: 'power-of-two check', x: 150, y: 180 },
    { label: 'sign-aware shift/extend', x: 450, y: 180 },
  ];
  return (
    <Svg label="One shifted mask, a carry chain, and a sign bit that must survive" h={280}>
      {cards.map((c, i) => {
        const op = easeOut(seg(t, 0.2 + i * 0.5, 0.6 + i * 0.5));
        return (
          <g key={c.label} opacity={op}>
            <T x={c.x} y={c.y} s={12} f={C.crema} a="middle">
              {c.label}
            </T>
          </g>
        );
      })}
      <T x={300} y={240} s={13} f={C.crema} a="middle" o={easeOut(seg(t, 2.4, 2.8))}>
        next: a whole-word property, not a single bit
      </T>
    </Svg>
  );
}
