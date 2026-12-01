import type { StepCtx } from '../../../../../reels/types';
import { easeOut, seg } from '../../../../../reels/anim';
import { C, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md visual idea): crema/taupe = default cells; caramel = the bit or
// value an operation currently acts on; cherry/cherryText = a revealed answer; cinnamon = a
// second distinct role (the XOR swap's aliasing trap, a Gray-code neighbour).
//
// Every value drawn is examples.py's own, independently verified by direct execution: the hook
// fold arr = [4, 1, 2, 1, 2] (trace 0, 4, 5, 7, 6, 4; all 120 permutations checked to the same
// answer); the XOR swap on x = 12, y = 5; the aliased-cell trace from 5 (zeroes in one step); the
// n=2-to-n=3 reflect-and-prefix instance, cross-checked against the closed-form g = b ^ (b>>1).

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

// A fixed-width bit cell, for drawing codewords. `w` is both the cell's own width and the
// spacing a caller should use between adjacent cells, so cells never overlap.
function Bit({ x, y, b, w = 20, hi = false, cin = false, s = 13 }: { x: number; y: number; b: string; w?: number; hi?: boolean; cin?: boolean; s?: number }) {
  return (
    <g>
      <rect x={x - w / 2 + 1} y={y - 13} width={w - 2} height={26} rx={3} fill={C.cocoa} stroke={cin ? C.cinnamon : hi ? C.caramel : C.taupe} strokeWidth={hi || cin ? 2 : 1.2} />
      <T x={x} y={y + 4} s={s} f={cin ? C.cinnamon : hi ? C.caramel : C.crema} a="middle">
        {b}
      </T>
    </g>
  );
}

// --- Hook fold: arr = [4, 1, 2, 1, 2], trace = [0, 4, 5, 7, 6, 4], verified in examples.py. ---
const HOOK = [4, 1, 2, 1, 2];
const TRACE = [0, 4, 5, 7, 6, 4];
const hookX = (i: number) => 300 - ((HOOK.length - 1) * 70) / 2 + i * 70;

// 1 · FoldHook. The shuffled list, folded live with XOR, one value per beat.
export function FoldHook({ t }: StepCtx) {
  const boxesIn = easeOut(seg(t, 0.1, 0.5));
  const n = HOOK.length;
  const progress = seg(t, 0.8, 3.0) * n;
  const idx = Math.max(0, Math.min(n - 1, Math.floor(progress)));
  const resultIn = easeOut(seg(t, 3.2, 3.6));
  return (
    <Svg label="Fold a shuffled list with XOR and watch the unpaired value survive" h={280}>
      <g opacity={boxesIn}>
        {HOOK.map((v, i) => (
          <Box key={i} x={hookX(i)} y={70} label={String(v)} s={14} stroke={i <= idx ? C.caramel : C.taupe} />
        ))}
      </g>
      <T x={300} y={110} s={12} f={C.taupe} a="middle" o={boxesIn}>
        running XOR
      </T>
      <Box x={300} y={145} label={String(TRACE[idx + 1])} s={16} stroke={C.caramel} textColor={C.caramel} />
      <T x={300} y={200} s={13} f={C.cherryText} a="middle" o={resultIn}>
        {idx === n - 1 ? 'only the unpaired value, 4, survives' : 'folding one value at a time…'}
      </T>
    </Svg>
  );
}

// 2 · WhichOpPredict. The same list, four candidate operations, unresolved.
export function WhichOpPredict({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  const ops = ['XOR', 'addition', 'AND', 'OR'];
  return (
    <Svg label="Which operation, folded in any order, leaves only the unpaired value?" h={300}>
      <g opacity={l}>
        {HOOK.map((v, i) => (
          <Box key={i} x={hookX(i)} y={60} label={String(v)} s={14} />
        ))}
      </g>
      <g opacity={l}>
        {ops.map((op, i) => (
          <T key={op} x={300} y={120 + i * 32} s={14} f={C.crema} a="middle">
            {op}
          </T>
        ))}
      </g>
      <T x={300} y={270} s={13} f={C.taupe} a="middle" o={l}>
        only one of the four cancels a repeated value back to nothing
      </T>
    </Svg>
  );
}

// 3 · SingleNumberFold. The binary trace, then the same list reordered, same final answer.
export function SingleNumberFold({ t }: StepCtx) {
  const traceIn = easeOut(seg(t, 0.1, 2.2));
  const reorderIn = easeOut(seg(t, 2.6, 3.6));
  const n = HOOK.length;
  const traceProgress = Math.max(0, Math.min(n, Math.floor(seg(t, 0.1, 2.2) * (n + 1))));
  return (
    <Svg label="Any fold order cancels the same pairs, because XOR is commutative and associative" h={320}>
      <g opacity={traceIn}>
        {TRACE.slice(0, traceProgress + 1).map((v, i) => (
          <T key={i} x={100 + i * 90} y={70} s={13} f={i === traceProgress ? C.caramel : C.taupe} a="middle">
            {i === 0 ? `0` : `${TRACE[i - 1]}^${HOOK[i - 1]}=${v}`}
          </T>
        ))}
      </g>
      <g opacity={reorderIn}>
        <T x={300} y={160} s={13} f={C.crema} a="middle">
          reordered: [1, 2, 4, 2, 1] folds to the same answer
        </T>
        <Box x={300} y={210} label="4" s={18} stroke={C.cherryText} textColor={C.cherryText} />
      </g>
      <T x={300} y={270} s={13} f={C.taupe} a="middle" o={reorderIn}>
        x^x=0 and x^0=x — order never changes which pairs cancel
      </T>
    </Svg>
  );
}

// 4 · XorSwapTrace. x = 12, y = 5, swapped in three XOR assignments, no third cell.
export function XorSwapTrace({ t }: StepCtx) {
  const steps = [
    { x: '12', y: '5', label: 'start' },
    { x: '9', y: '5', label: 'x := x^y  (12^5=9)' },
    { x: '9', y: '12', label: 'y := x^y  (9^5=12)' },
    { x: '5', y: '12', label: 'x := x^y  (9^12=5)' },
  ];
  const n = steps.length;
  const progress = seg(t, 0.1, 3.4) * n;
  const idx = Math.max(0, Math.min(n - 1, Math.floor(progress)));
  const resultIn = easeOut(seg(t, 3.6, 4.0));
  return (
    <Svg label="Three XOR assignments swap two cells with no third cell" h={280}>
      <Box x={220} y={90} label={`x = ${steps[idx].x}`} s={15} stroke={C.caramel} />
      <Box x={380} y={90} label={`y = ${steps[idx].y}`} s={15} stroke={C.caramel} />
      <T x={300} y={140} s={13} f={C.crema} a="middle">
        {steps[idx].label}
      </T>
      <T x={300} y={200} s={13} f={C.cherryText} a="middle" o={resultIn}>
        {idx === n - 1 ? 'swapped — no temporary variable used' : ''}
      </T>
    </Svg>
  );
}

// 5 · AliasingPredict. The same two cells, now the same memory location.
export function AliasingPredict({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  return (
    <Svg label="The same three lines, but x and y now name the same cell" h={260}>
      <g opacity={l}>
        <Box x={300} y={80} label="x = y = 5" s={15} stroke={C.cinnamon} />
      </g>
      <T x={300} y={140} s={13} f={C.crema} a="middle" o={l}>
        x := x^y; y := x^y; x := x^y — same three lines, one cell
      </T>
      <T x={300} y={190} s={13} f={C.taupe} a="middle" o={l}>
        what comes out the other side?
      </T>
    </Svg>
  );
}

// 6 · AliasingTraced. The aliased cell zeroed by the first XOR, then stuck at zero.
export function AliasingTraced({ t }: StepCtx) {
  const steps = ['cell = 5', 'cell := cell^cell = 0', 'cell := cell^cell = 0', 'cell := cell^cell = 0'];
  const n = steps.length;
  const progress = seg(t, 0.1, 3.2) * n;
  const idx = Math.max(0, Math.min(n - 1, Math.floor(progress)));
  const resultIn = easeOut(seg(t, 3.4, 3.8));
  return (
    <Svg label="The first XOR zeroes the aliased cell, and it stays zero" h={280}>
      <Box x={300} y={90} label={idx === 0 ? '5' : '0'} s={18} stroke={idx === 0 ? C.caramel : C.cinnamon} textColor={idx === 0 ? C.caramel : C.cinnamon} />
      <T x={300} y={140} s={13} f={C.crema} a="middle">
        {steps[idx]}
      </T>
      <T x={300} y={200} s={13} f={C.cherryText} a="middle" o={resultIn}>
        the value is gone — not "unchanged," erased
      </T>
    </Svg>
  );
}

// --- Gray code: the n=2 to n=3 reflect-and-prefix instance, verified against g = b^(b>>1). ---
const GRAY2 = ['00', '01', '11', '10'];
const GRAY3 = ['000', '001', '011', '010', '110', '111', '101', '100'];

function codeX(i: number, n: number, spacing: number) {
  return 300 - ((n - 1) * spacing) / 2 + i * spacing;
}

// Draws one codeword (a string of bits) centered at (x, y), each bit cell `w` units wide.
function Codeword({ code, x, y, w, s = 12, cin = false, hiAt = -1 }: { code: string; x: number; y: number; w: number; s?: number; cin?: boolean; hiAt?: number }) {
  const bits = code.split('');
  const startX = x - ((bits.length - 1) * w) / 2;
  return (
    <>
      {bits.map((b, j) => (
        <Bit key={j} x={startX + j * w} y={y} b={b} w={w} s={s} cin={cin} hi={j === hiAt} />
      ))}
    </>
  );
}

// 7 · GrayReflectBuild. Reflect the 2-bit list, prefix 0/1, concatenate into the 3-bit list.
export function GrayReflectBuild({ t }: StepCtx) {
  const baseIn = easeOut(seg(t, 0.1, 0.6));
  const reflectIn = easeOut(seg(t, 1.0, 1.8));
  const prefixIn = easeOut(seg(t, 2.2, 2.8));
  const finalIn = easeOut(seg(t, 3.2, 3.8));
  const formulaIn = easeOut(seg(t, 4.0, 4.4));
  const row1 = GRAY3.slice(0, 4);
  const row2 = GRAY3.slice(4, 8);
  return (
    <Svg label="Reflect the 2-bit list, prefix with 0 then 1, concatenate into the 3-bit Gray code" h={360}>
      <g opacity={baseIn}>
        <T x={300} y={25} s={13} f={C.taupe} a="middle">
          2-bit list
        </T>
        {GRAY2.map((code, i) => (
          <Codeword key={`b${i}`} code={code} x={codeX(i, 4, 110)} y={50} w={24} s={13} />
        ))}
      </g>
      <g opacity={reflectIn}>
        <T x={300} y={90} s={13} f={C.cinnamon} a="middle">
          reflected
        </T>
        {[...GRAY2].reverse().map((code, i) => (
          <Codeword key={`r${i}`} code={code} x={codeX(i, 4, 110)} y={115} w={24} s={13} cin />
        ))}
      </g>
      <g opacity={prefixIn}>
        <T x={300} y={150} s={13} f={C.taupe} a="middle">
          prefix 0 on the original half, 1 on the reflected half
        </T>
      </g>
      <g opacity={finalIn}>
        <T x={300} y={185} s={13} f={C.crema} a="middle">
          3-bit list (concatenated)
        </T>
        {row1.map((code, i) => {
          const idx = i;
          const next = GRAY3[(idx + 1) % GRAY3.length];
          const diffBit = code.split('').findIndex((b, j) => b !== next[j]);
          return <Codeword key={`f1-${i}`} code={code} x={codeX(i, 4, 140)} y={215} w={22} s={13} hiAt={diffBit} />;
        })}
        {row2.map((code, i) => {
          const idx = i + 4;
          const next = GRAY3[(idx + 1) % GRAY3.length];
          const diffBit = code.split('').findIndex((b, j) => b !== next[j]);
          return <Codeword key={`f2-${i}`} code={code} x={codeX(i, 4, 140)} y={255} w={22} s={13} hiAt={diffBit} />;
        })}
      </g>
      <T x={300} y={300} s={13} f={C.cherryText} a="middle" o={finalIn}>
        every neighbor, including the wraparound, differs in exactly one bit
      </T>
      <T x={300} y={335} s={14} f={C.crema} a="middle" o={formulaIn}>
        the same rule, one formula: g = b ^ (b{'>>'}1)
      </T>
    </Svg>
  );
}

// 8 · Recap. One XOR fact, three directions: cancel, compose in reverse, step by one bit.
export function Recap({ t }: StepCtx) {
  const cards = [
    { label: 'XOR folds pairs away, in any order', x: 300, y: 80 },
    { label: 'XOR swap: no temp — but aliasing zeroes it', x: 300, y: 140 },
    { label: 'Gray code: reflect, prefix, concatenate', x: 300, y: 200 },
  ];
  return (
    <Svg label="One XOR fact, used three different directions" h={280}>
      {cards.map((c, i) => {
        const op = easeOut(seg(t, 0.2 + i * 0.6, 0.6 + i * 0.6));
        return (
          <g key={c.label} opacity={op}>
            <T x={c.x} y={c.y} s={13} f={C.crema} a="middle">
              {c.label}
            </T>
          </g>
        );
      })}
      <T x={300} y={250} s={13} f={C.crema} a="middle" o={easeOut(seg(t, 2.2, 2.6))}>
        next: not which bit, but how many, and where the first one is
      </T>
    </Svg>
  );
}
