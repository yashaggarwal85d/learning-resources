import type { StepCtx } from '../../../../../reels/types';
import { easeOut, seg } from '../../../../../reels/anim';
import { C, Svg, T } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md visual idea): crema/latte = default array values; caramel = the
// pointer(s) or window currently being read, or the thing to look at; cinnamon (rare) = a second,
// distinct pointer role or a rejected candidate shown alongside the winner; cherry/cherryText =
// unused here (nothing on screen is a wrong answer being corrected — every rejected pair is a
// provably-no-better candidate, not a mistake).
//
// Every number drawn is examples.py's own, independently verified against brute force: the
// opposite-ends instance (arr=[-3,-1,0,1,2], target=-2, found pair (-3,1) in 2 comparisons); the
// container instance (height=[1,8,6,2,5,4,8,3,7], max area 49 at 0-indexed (1,8), in 8
// comparisons); the dedup instance (nums=[0,0,1,1,1,2,2,3,3,4], k=5); and the 3Sum instance
// (arr=[-4,-2,-1,0,3,5], triple (-4,-1,5) found fixing index 0).

const BOX_H = 26;
const CHAR_W = 0.62;

function boxWidth(label: string, s: number): number {
  return Math.max(30, label.length * s * CHAR_W + 14);
}

/** A rounded box node, centered at (x, y), sized to fit its own label. */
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

/** A pointer marker: a small triangle below a box, pointing up at it, with a one-letter label. */
function Pointer({ x, y, label, color = C.caramel, o = 1 }: { x: number; y: number; label: string; color?: string; o?: number }) {
  return (
    <g opacity={o}>
      <polygon points={`${x - 6},${y + 16} ${x + 6},${y + 16} ${x},${y + 4}`} fill={color} />
      <T x={x} y={y + 34} s={13} f={color} a="middle">
        {label}
      </T>
    </g>
  );
}

// --- Array-row helpers (shared by every scene in this topic) ---
const ROW_GAP = 60;
const rowX = (i: number, n: number, cx = 300) => cx - ((n - 1) * ROW_GAP) / 2 + i * ROW_GAP;

// 1 · OpeningProblem. Five sorted boxes, a target above, a nested-loop pair-check counter ticking
// to 10, then fading as two markers drop onto the array's two ends.
export function OpeningProblem({ t }: StepCtx) {
  const values = [-3, -1, 0, 1, 2];
  const n = values.length;
  const boxesIn = easeOut(seg(t, 0.1, 0.6));
  const targetIn = easeOut(seg(t, 0.6, 0.9));
  const countProgress = easeOut(seg(t, 1.0, 2.4));
  const count = Math.round(10 * countProgress);
  const fadeCount = 1 - easeOut(seg(t, 2.5, 2.8));
  const markersIn = easeOut(seg(t, 2.6, 3.1));
  const caption = easeOut(seg(t, 3.2, 3.6));
  return (
    <Svg label="Checking every pair of a sorted array took ten comparisons; two pointers can beat that" h={300}>
      <g opacity={boxesIn}>
        {values.map((v, i) => (
          <Box key={i} x={rowX(i, n)} y={90} label={String(v)} s={14} />
        ))}
      </g>
      <T x={300} y={50} s={13} f={C.latte} a="middle" o={targetIn}>
        target: -2
      </T>
      <g opacity={fadeCount}>
        <T x={300} y={150} s={13} f={C.taupe} a="middle">
          checking every pair (i, j)...
        </T>
        <T x={300} y={180} s={18} f={C.crema} a="middle">
          {count} / 10 comparisons
        </T>
      </g>
      <g opacity={markersIn}>
        <Pointer x={rowX(0, n)} y={90} label="L" color={C.caramel} />
        <Pointer x={rowX(n - 1, n)} y={90} label="R" color={C.caramel} />
      </g>
      <T x={300} y={250} s={14} f={C.crema} a="middle" o={caption}>
        10 checks for 5 elements — two markers can do it in at most 4
      </T>
    </Svg>
  );
}

// 2 · PredictPointerMove. The two end markers, current sum and target shown, before either moves.
export function PredictPointerMove({ t }: StepCtx) {
  const values = [-3, -1, 0, 1, 2];
  const n = values.length;
  const l = easeOut(seg(t, 0.1, 0.8));
  return (
    <Svg label="Sum is -1, target is -2 — which marker moves, left or right?" h={260}>
      <g opacity={l}>
        {values.map((v, i) => (
          <Box key={i} x={rowX(i, n)} y={90} label={String(v)} s={14} stroke={i === 0 || i === n - 1 ? C.caramel : C.taupe} />
        ))}
        <Pointer x={rowX(0, n)} y={90} label="L" color={C.caramel} />
        <Pointer x={rowX(n - 1, n)} y={90} label="R" color={C.caramel} />
      </g>
      <T x={300} y={160} s={14} f={C.crema} a="middle" o={l}>
        sum = -3 + 2 = -1
      </T>
      <T x={300} y={185} s={14} f={C.latte} a="middle" o={l}>
        target = -2
      </T>
      <T x={300} y={220} s={13} f={C.taupe} a="middle" o={l}>
        the sum is too big — which marker should move?
      </T>
    </Svg>
  );
}

// --- The two-pointer trace on arr=[-3,-1,0,1,2], target=-2: (l=0,r=4,sum=-1) -> (l=0,r=3,sum=-2,match).
const TWOSUM_TRACE: { l: number; r: number; sum: number; match: boolean }[] = [
  { l: 0, r: 4, sum: -1, match: false },
  { l: 0, r: 3, sum: -2, match: true },
];

// 3 · TwoPointerScan. The full trace: the right marker moves once, the match locks, the one
// rejected pair (the right marker's old position) fades out alongside it.
export function TwoPointerScan({ t }: StepCtx) {
  const values = [-3, -1, 0, 1, 2];
  const n = values.length;
  const boxesIn = easeOut(seg(t, 0.05, 0.4));
  const step0 = easeOut(seg(t, 0.5, 1.0));
  const moveR = easeOut(seg(t, 1.2, 1.8));
  const rPos = 4 - moveR; // animates r from index 4 to index 3
  const step1 = easeOut(seg(t, 2.0, 2.5));
  const rejected = easeOut(seg(t, 2.6, 3.0));
  const matchLock = easeOut(seg(t, 3.1, 3.6));
  return (
    <Svg label="Moving the right marker rules out every pair it could still form, not just one" h={300}>
      <g opacity={boxesIn}>
        {values.map((v, i) => (
          <Box key={i} x={rowX(i, n)} y={90} label={String(v)} s={14} stroke={i === n - 1 && rejected > 0.5 ? C.cinnamon : i === 0 || i === 1 ? C.caramel : C.taupe} o={i === n - 1 ? 1 - rejected * 0.5 : 1} />
        ))}
      </g>
      <Pointer x={rowX(0, n)} y={90} label="L" color={C.caramel} o={boxesIn} />
      <Pointer x={rowX(4, n) - (4 - rPos) * ROW_GAP} y={90} label="R" color={C.caramel} o={boxesIn} />
      <T x={300} y={150} s={14} f={C.crema} a="middle" o={step0}>
        -3 + 2 = -1 (too big) — move R left
      </T>
      <T x={300} y={180} s={14} f={C.crema} a="middle" o={step1}>
        -3 + 1 = -2 — match
      </T>
      <T x={300} y={215} s={12} f={C.cinnamon} a="middle" o={rejected}>
        every pair with arr[4]=2 beyond this point is now ruled out
      </T>
      <T x={300} y={250} s={14} f={C.crema} a="middle" o={matchLock}>
        found in 2 comparisons, not 10
      </T>
    </Svg>
  );
}

// --- The container instance, height=[1,8,6,2,5,4,8,3,7], and its two-pointer trace, verified in
// examples.py: 8 steps, winning pair 0-indexed (1,8), area 49.
const HEIGHTS = [1, 8, 6, 2, 5, 4, 8, 3, 7];
const CONTAINER_TRACE: { i: number; j: number; area: number; best: number }[] = [
  { i: 0, j: 8, area: 8, best: 8 },
  { i: 1, j: 8, area: 49, best: 49 },
  { i: 1, j: 7, area: 18, best: 49 },
  { i: 1, j: 6, area: 40, best: 49 },
  { i: 1, j: 5, area: 16, best: 49 },
  { i: 1, j: 4, area: 15, best: 49 },
  { i: 1, j: 3, area: 4, best: 49 },
  { i: 1, j: 2, area: 6, best: 49 },
];
const BAR_GAP = 56;
const barX = (i: number) => 300 - (4 * BAR_GAP) + i * BAR_GAP;
const barScale = 10;
const barBase = 200;

// 4 · ContainerWithWater. Nine bars to scale; the two markers narrow in, the shaded rectangle
// recomputing area at each step, the running maximum ticking up.
export function ContainerWithWater({ t }: StepCtx) {
  const barsIn = easeOut(seg(t, 0.1, 0.6));
  const stepCount = CONTAINER_TRACE.length;
  const raceProgress = seg(t, 0.8, 3.4) * stepCount;
  const stepIdx = Math.max(0, Math.min(stepCount - 1, Math.floor(raceProgress)));
  const cur = CONTAINER_TRACE[stepIdx];
  const final = easeOut(seg(t, 3.5, 3.9));
  return (
    <Svg label="Same two ends, now hunting a maximum instead of a match: height=[1,8,6,2,5,4,8,3,7]" h={340}>
      <g opacity={barsIn}>
        {HEIGHTS.map((h, i) => (
          <rect key={i} x={barX(i) - 16} y={barBase - h * barScale} width={32} height={h * barScale} fill={i === cur.i || i === cur.j ? C.caramel : C.cocoa} stroke={C.mocha} strokeWidth={1} />
        ))}
      </g>
      <rect x={barX(cur.i) + 16} y={barBase - Math.min(HEIGHTS[cur.i], HEIGHTS[cur.j]) * barScale} width={barX(cur.j) - barX(cur.i) - 32} height={Math.min(HEIGHTS[cur.i], HEIGHTS[cur.j]) * barScale} fill={C.caramel} opacity={0.18} />
      <Pointer x={barX(cur.i)} y={barBase + 10} label="i" color={C.caramel} o={barsIn} />
      <Pointer x={barX(cur.j)} y={barBase + 10} label="j" color={C.caramel} o={barsIn} />
      <T x={300} y={barBase + 80} s={13} f={C.crema} a="middle" o={barsIn}>
        area = {cur.area}, best so far = {cur.best}
      </T>
      <T x={300} y={barBase + 108} s={14} f={C.crema} a="middle" o={final}>
        best area: 49, after 8 comparisons
      </T>
    </Svg>
  );
}

// 5 · PredictContainerMove. A shorter-left, taller-right configuration, before either moves.
export function PredictContainerMove({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.8));
  const iDemo = 3;
  const jDemo = 6;
  return (
    <Svg label="The left wall is shorter — which pointer should move?" h={340}>
      <g opacity={l}>
        {HEIGHTS.map((h, i) => (
          <rect key={i} x={barX(i) - 16} y={barBase - h * barScale} width={32} height={h * barScale} fill={i === iDemo || i === jDemo ? C.caramel : C.cocoa} stroke={C.mocha} strokeWidth={1} />
        ))}
        <Pointer x={barX(iDemo)} y={barBase + 10} label="i" color={C.caramel} />
        <Pointer x={barX(jDemo)} y={barBase + 10} label="j" color={C.caramel} />
      </g>
      <T x={300} y={barBase + 80} s={13} f={C.crema} a="middle" o={l}>
        height[i] = 2, height[j] = 8
      </T>
      <T x={300} y={barBase + 108} s={13} f={C.taupe} a="middle" o={l}>
        the left wall is shorter — which marker moves?
      </T>
    </Svg>
  );
}

// --- The dedup instance, nums=[0,0,1,1,1,2,2,3,3,4], and its read/write trace, verified in
// examples.py: k=5, first five slots [0,1,2,3,4].
const DEDUP_NUMS = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4];
const DEDUP_TRACE: { read: number; write: number; action: 'copy' | 'skip' }[] = [
  { read: 1, write: 1, action: 'skip' },
  { read: 2, write: 1, action: 'copy' },
  { read: 3, write: 2, action: 'skip' },
  { read: 4, write: 2, action: 'skip' },
  { read: 5, write: 2, action: 'copy' },
  { read: 6, write: 3, action: 'skip' },
  { read: 7, write: 3, action: 'copy' },
  { read: 8, write: 4, action: 'skip' },
  { read: 9, write: 4, action: 'copy' },
];

// 6 · SameDirectionPartition. A read marker scans ahead; a trailing write marker only advances
// (and copies) on a new value; the final frame highlights the five compacted slots.
export function SameDirectionPartition({ t }: StepCtx) {
  const n = DEDUP_NUMS.length;
  const boxesIn = easeOut(seg(t, 0.05, 0.3));
  const stepCount = DEDUP_TRACE.length;
  const progress = seg(t, 0.5, 3.0) * stepCount;
  const stepIdx = Math.max(0, Math.min(stepCount - 1, Math.floor(progress)));
  const cur = DEDUP_TRACE[stepIdx];
  const finalK = easeOut(seg(t, 3.1, 3.5));
  return (
    <Svg label="A read pointer and a trailing write pointer compact duplicates, because the array is sorted" h={340}>
      <g opacity={boxesIn}>
        {DEDUP_NUMS.map((v, i) => (
          <Box key={i} x={rowX(i, n, 300)} y={90} label={String(v)} s={13} stroke={finalK > 0.5 && i < 5 ? C.caramel : C.taupe} o={finalK > 0.5 && i >= 5 ? 0.35 : 1} />
        ))}
      </g>
      <Pointer x={rowX(cur.read, n, 300)} y={90} label="read" color={C.caramel} />
      <Pointer x={rowX(cur.write, n, 300)} y={150} label="write" color={C.cinnamon} />
      <T x={300} y={218} s={13} f={cur.action === 'copy' ? C.caramel : C.taupe} a="middle">
        {cur.action === 'copy' ? `copy: write advances, nums[${cur.write}] = nums[${cur.read}]` : `skip: nums[${cur.read}] already written`}
      </T>
      <T x={300} y={260} s={14} f={C.crema} a="middle" o={finalK}>
        k = 5 — only 5 of 10 reads triggered a write
      </T>
    </Svg>
  );
}

// 7 · Reconstruction (trace). The full 9-row read/write/action replay, drawn as a small table.
export function Reconstruction({ t }: StepCtx) {
  const headerIn = easeOut(seg(t, 0.1, 0.4));
  const rowH = 24;
  const y0 = 70;
  return (
    <Svg label="Every skipped step was forced by sortedness; there was never a choice to make" h={340}>
      <g opacity={headerIn}>
        <T x={180} y={y0 - 28} s={13} f={C.latte} a="middle">
          read
        </T>
        <T x={300} y={y0 - 28} s={13} f={C.latte} a="middle">
          write
        </T>
        <T x={430} y={y0 - 28} s={13} f={C.latte} a="middle">
          action
        </T>
      </g>
      {DEDUP_TRACE.map((row, idx) => {
        const rowIn = easeOut(seg(t, 0.5 + idx * 0.28, 0.5 + idx * 0.28 + 0.22));
        const y = y0 + idx * rowH;
        return (
          <g key={idx} opacity={rowIn}>
            <T x={180} y={y} s={13} f={C.crema} a="middle">
              {row.read}
            </T>
            <T x={300} y={y} s={13} f={C.crema} a="middle">
              {row.write}
            </T>
            <T x={430} y={y} s={13} f={row.action === 'copy' ? C.caramel : C.taupe} a="middle">
              {row.action}
            </T>
          </g>
        );
      })}
      <T x={300} y={y0 + DEDUP_TRACE.length * rowH + 24} s={13} f={C.crema} a="middle" o={easeOut(seg(t, 3.2, 3.6))}>
        every skip was forced by the row right before it
      </T>
    </Svg>
  );
}

// --- The 3Sum instance, arr=[-4,-2,-1,0,3,5], fixed i=0 (-4), inner scan finds (-4,-1,5).
const THREESUM_ARR = [-4, -2, -1, 0, 3, 5];
const THREESUM_TRACE: { lo: number; hi: number; sum: number; match: boolean }[] = [
  { lo: 1, hi: 5, sum: 3, match: false },
  { lo: 2, hi: 5, sum: 4, match: true },
];

// 8 · SpeedUp. One index pinned; an inner opposite-ends scan over the rest finds a zero-sum
// triple — the same invariant, nested one level deeper.
export function SpeedUp({ t }: StepCtx) {
  const n = THREESUM_ARR.length;
  const boxesIn = easeOut(seg(t, 0.05, 0.4));
  const stepCount = THREESUM_TRACE.length;
  const progress = seg(t, 0.6, 2.4) * stepCount;
  const stepIdx = Math.max(0, Math.min(stepCount - 1, Math.floor(progress)));
  const cur = THREESUM_TRACE[stepIdx];
  const found = easeOut(seg(t, 2.6, 3.0));
  const forward = easeOut(seg(t, 3.1, 3.6));
  return (
    <Svg label="Fix one index, two-pointer the rest, and the same invariant finds a zero-sum triple" h={320}>
      <g opacity={boxesIn}>
        {THREESUM_ARR.map((v, i) => (
          <Box key={i} x={rowX(i, n, 300)} y={90} label={String(v)} s={14} stroke={i === 0 ? C.cinnamon : i === cur.lo || i === cur.hi ? C.caramel : C.taupe} />
        ))}
      </g>
      <Pointer x={rowX(0, n, 300)} y={90} label="fixed" color={C.cinnamon} />
      <Pointer x={rowX(cur.lo, n, 300)} y={122} label="lo" color={C.caramel} />
      <Pointer x={rowX(cur.hi, n, 300)} y={122} label="hi" color={C.caramel} />
      <T x={300} y={180} s={13} f={C.crema} a="middle">
        -4 + arr[lo] + arr[hi] = {cur.sum + -4} (need 0)
      </T>
      <T x={300} y={230} s={14} f={C.crema} a="middle" o={found}>
        triple found: (-4, -1, 5)
      </T>
      <T x={300} y={260} s={12} f={C.taupe} a="middle" o={forward}>
        same idea, different speed — next. same idea, a growing window — after that.
      </T>
    </Svg>
  );
}

// 9 · Recap. Four-card strip: the chapter's four shapes built so far.
export function Recap({ t }: StepCtx) {
  const cards = [
    { label: 'opposite ends converge', x: 150, y: 80 },
    { label: 'container: seek a max', x: 450, y: 80 },
    { label: 'same direction, sorted', x: 150, y: 180 },
    { label: 'nests inside a loop', x: 450, y: 180 },
  ];
  return (
    <Svg label="Four cards: opposite ends, container, same direction, nesting" h={300}>
      {cards.map((c, i) => {
        const op = easeOut(seg(t, 0.2 + i * 0.5, 0.6 + i * 0.5));
        return (
          <g key={c.label} opacity={op}>
            <Box x={c.x} y={c.y} label={c.label} s={12} />
          </g>
        );
      })}
      <T x={300} y={250} s={13} f={C.crema} a="middle" o={easeOut(seg(t, 2.4, 2.8))}>
        two positions, three invariants — next: speed
      </T>
    </Svg>
  );
}
