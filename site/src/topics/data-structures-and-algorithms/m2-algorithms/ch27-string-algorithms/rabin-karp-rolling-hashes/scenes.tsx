import type { StepCtx } from '../../../../../reels/types';
import { easeOut, seg } from '../../../../../reels/anim';
import { C, Svg, T, Eq, Bar } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md visual idea): crema/taupe = default character cells; caramel = the
// window currently being hashed; cherry/cherryText = a confirmed match or collision; cinnamon =
// a second distinct role (an independent hash, a rejected candidate).
//
// Every value drawn is examples.py's own, independently verified by direct execution: the naive
// scan's 27 character-reads vs. the rolling update's 11 (text "abracadabra", window 3); the
// source's own worked rolling update (hash("abr", 256, 101) = 4 -> hash("bra", 256, 101) = 30,
// with every intermediate number); the collision-probability scaling (~1e-9 -> ~1e-3 -> ~1); a
// genuine small-modulus collision pair ("babaaaa"/"aaaaaba", both hash to 31 mod 97) that an
// independently-chosen second modulus (mod 89: 84 vs 16) does not share; the multi-pattern search
// on "abracadabra" for ["abra","cada"] (occurrences at 0, 4, 7); and the 2D grid match at (1, 2).

const CELL_W = 32;

function CharRow({ x, y, chars, color, show, s = 15 }: { x: number; y: number; chars: string; color?: (i: number) => string; show?: (i: number) => boolean; s?: number }) {
  const n = chars.length;
  const startX = x - ((n - 1) * CELL_W) / 2;
  return (
    <>
      {chars.split('').map((ch, i) => {
        const visible = show ? show(i) : true;
        const col = color ? color(i) : C.crema;
        return (
          <g key={i} opacity={visible ? 1 : 0.25}>
            <rect x={startX + i * CELL_W - (CELL_W - 6) / 2} y={y - 14} width={CELL_W - 6} height={28} rx={4} fill={C.cocoa} stroke={col} strokeWidth={visible && col !== C.crema && col !== C.taupe ? 2 : 1.2} />
            <T x={startX + i * CELL_W} y={y + 5} s={s} f={visible ? col : C.taupe} a="middle">
              {ch}
            </T>
          </g>
        );
      })}
    </>
  );
}

function cellX(i: number, x: number, n: number) {
  return x - ((n - 1) * CELL_W) / 2 + i * CELL_W;
}

const TEXT = 'abracadabra';
const S1 = 'babaaaa';
const S2 = 'aaaaaba';

// 1 · NaiveRehashHook. Window slides by 1; naive hash re-reads all 3 cells every time.
export function NaiveRehashHook({ t }: StepCtx) {
  const textIn = easeOut(seg(t, 0.1, 0.5));
  const n = TEXT.length;
  const windows = n - 3 + 1; // 9
  const progress = seg(t, 0.7, 3.6) * windows;
  const shift = Math.max(0, Math.min(windows - 1, Math.floor(progress)));
  const reads = Math.min(27, (shift + 1) * 3);
  const counterIn = easeOut(seg(t, 3.8, 4.2));
  return (
    <Svg label="The window slides by one character. The naive hash recomputes all of them anyway." h={300}>
      <g opacity={textIn}>
        <CharRow x={300} y={70} chars={TEXT} color={(i) => (i >= shift && i < shift + 3 ? C.caramel : C.crema)} />
      </g>
      <T x={300} y={120} s={12} f={C.taupe} a="middle" o={textIn}>
        window {shift + 1} of {windows} — re-reads all 3 characters, even the 2 it already read
      </T>
      <T x={300} y={200} s={14} f={C.crema} a="middle" o={counterIn}>
        {reads} character-reads so far
      </T>
      <T x={300} y={240} s={13} f={C.cherryText} a="middle" o={shift >= windows - 1 ? counterIn : 0}>
        27 reads total — an O(1) rolling update would need only 11
      </T>
    </Svg>
  );
}

// 2 · HashMatchProofPredict. A genuine collision, then the character check that rejects it.
export function HashMatchProofPredict({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.7));
  const checkIn = easeOut(seg(t, 1.0, 1.6));
  return (
    <Svg label="If a window's hash equals the pattern's hash, does that prove the text matches?" h={300}>
      <T x={300} y={30} s={12} f={C.taupe} a="middle" o={l}>
        two different strings, same hash (mod 97, base 31)
      </T>
      <g opacity={l}>
        <CharRow x={300} y={70} chars={S1} color={(i) => (i === 0 ? C.cherryText : C.crema)} s={13} />
        <CharRow x={300} y={110} chars={S2} color={(i) => (i === 0 ? C.cherryText : C.crema)} s={13} />
      </g>
      <Eq x={300} y={150} a="middle">
        hash(s1) = hash(s2) = 31
      </Eq>
      <T x={300} y={190} s={13} f={C.cherryText} a="middle" o={checkIn}>
        first character alone: 'b' ≠ 'a' — not a match
      </T>
      <T x={300} y={235} s={13} f={C.taupe} a="middle" o={checkIn}>
        the hash matched. does that prove the strings do?
      </T>
    </Svg>
  );
}

// 3 · RollingUpdateTrace. The source's own worked example, every intermediate number shown.
export function RollingUpdateTrace({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.5));
  const subIn = easeOut(seg(t, 0.8, 1.3));
  const mulIn = easeOut(seg(t, 1.6, 2.1));
  const addIn = easeOut(seg(t, 2.4, 2.9));
  const doneIn = easeOut(seg(t, 3.2, 3.6));
  return (
    <Svg label="Sliding the window by one character updates the hash in O(1) — never a full recompute." h={320}>
      <g opacity={l}>
        <CharRow x={cellX(0, 300, TEXT.length)} y={55} chars="abr" color={() => C.caramel} s={15} />
        <CharRow x={cellX(1, 300, TEXT.length)} y={55} chars={TEXT.slice(3)} color={() => C.taupe} s={15} />
      </g>
      <Eq x={300} y={95} a="middle" o={l}>
        hash("abr") = 4
      </Eq>
      <T x={300} y={135} s={12} f={C.taupe} a="middle" o={subIn}>
        drop "abr"'s leading 'a': 4 − 97·88 mod 101 = 53
      </T>
      <T x={300} y={170} s={12} f={C.taupe} a="middle" o={mulIn}>
        shift the rest up one place: 53 · 256 mod 101 = 34
      </T>
      <T x={300} y={205} s={12} f={C.taupe} a="middle" o={addIn}>
        add "bra"'s new trailing 'a': 34 + 97 mod 101 = 30
      </T>
      <Eq x={300} y={255} a="middle" o={doneIn}>
        hash("bra") = 30
      </Eq>
      <T x={300} y={290} s={13} f={C.cherryText} a="middle" o={doneIn}>
        'a' and 'b' were never read a second time
      </T>
    </Svg>
  );
}

// 4 · CollisionScalingPredict. Three bars: collision chance climbing with comparison count.
const SCALE = [
  { label: 'k = 1', p: 1e-9, text: '≈ 10⁻⁹' },
  { label: 'k = 1,000,000', p: 1e-3, text: '≈ 10⁻³' },
  { label: 'k ≈ 10¹²', p: 1.0, text: '≈ 1' },
];

export function CollisionScalingPredict({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.7));
  const barsIn = easeOut(seg(t, 1.0, 2.2));
  return (
    <Svg label="One comparison collides about 1 in a billion times. How about a million comparisons?" h={300}>
      <T x={300} y={30} s={12} f={C.taupe} a="middle" o={l}>
        chance of at least one collision, modulus ≈ 10⁹
      </T>
      {SCALE.map((row, i) => {
        const width = Math.max(4, ((9 + Math.log10(row.p)) / 9) * 280);
        return (
          <g key={row.label} opacity={barsIn}>
            <T x={80} y={90 + i * 55} s={12} f={C.crema}>
              {row.label}
            </T>
            <Bar x={80} y={100 + i * 55} w={width} full={280} h={14} fill={i === 2 ? C.cherry : C.caramel} />
            <T x={370} y={111 + i * 55} s={12} f={C.taupe}>
              {row.text}
            </T>
          </g>
        );
      })}
    </Svg>
  );
}

// 5 · AdversarialDoubleHash. The same pair: collides under mod 97, not under mod 89.
export function AdversarialDoubleHash({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.6));
  const secondIn = easeOut(seg(t, 1.0, 1.6));
  return (
    <Svg label="An attacker who knows your hash's base and modulus can build strings that collide on purpose." h={300}>
      <g opacity={l}>
        <CharRow x={300} y={50} chars={S1} s={13} />
        <CharRow x={300} y={85} chars={S2} s={13} />
      </g>
      <Eq x={300} y={125} a="middle" o={l} f={C.cherryText}>
        hash₁ (mod 97): 31 = 31
      </Eq>
      <Eq x={300} y={165} a="middle" o={secondIn} f={C.cherryText}>
        hash₂ (mod 89): 84 ≠ 16
      </Eq>
      <T x={300} y={215} s={13} f={C.crema} a="middle" o={secondIn}>
        this pair defeats hash₁ alone — not the pair (hash₁, hash₂) together
      </T>
      <T x={300} y={255} s={12} f={C.taupe} a="middle" o={secondIn}>
        the same threat model as HashDoS (Chapter 3), applied to a rolling hash
      </T>
    </Svg>
  );
}

// 6 · MultiPatternSearch. One pass, 3 patterns, all occurrences found.
const MP_TEXT = 'abracadabra';
const MP_PATTERNS = ['abra', 'cada'];
const MP_FOUND: [number, string][] = [
  [0, 'abra'],
  [4, 'cada'],
  [7, 'abra'],
];

export function MultiPatternSearch({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.5));
  const scanProgress = seg(t, 0.8, 3.0) * MP_TEXT.length;
  const scanned = Math.max(0, Math.min(MP_TEXT.length, Math.floor(scanProgress)));
  const foundSoFar = MP_FOUND.filter(([i, p]) => i + p.length <= scanned);
  const doneIn = easeOut(seg(t, 3.2, 3.6));
  return (
    <Svg label="Hash every pattern into a set once. One pass over the text checks against all of them." h={300}>
      <T x={300} y={30} s={12} f={C.taupe} a="middle" o={l}>
        patterns: {MP_PATTERNS.join(', ')}
      </T>
      <g opacity={l}>
        <CharRow
          x={300}
          y={75}
          chars={MP_TEXT}
          color={(i) => (foundSoFar.some(([start, p]) => i >= start && i < start + p.length) ? C.cherryText : i < scanned ? C.caramel : C.crema)}
        />
      </g>
      <T x={300} y={120} s={12} f={C.taupe} a="middle" o={l}>
        scanned {scanned} of {MP_TEXT.length}
      </T>
      {MP_FOUND.map(([i, p], k) => (
        <T key={i} x={300} y={165 + k * 30} s={13} f={C.cherryText} a="middle" o={foundSoFar.length > k ? 1 : 0}>
          "{p}" at index {i}
        </T>
      ))}
      <T x={300} y={265} s={12} f={C.crema} a="middle" o={doneIn}>
        one rolling scan, three patterns — O(n + km), not k separate passes
      </T>
    </Svg>
  );
}

// 7 · TwoDMatching. Row hashes rolled, then a column of row-hashes rolled vertically.
const GRID_TEXT = ['xxxxxx', 'xxabcx', 'xxbcdx', 'xxxxxx'];
const GRID_PATTERN = ['abc', 'bcd'];

export function TwoDMatching({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.5));
  const rowIn = easeOut(seg(t, 0.8, 1.6));
  const colIn = easeOut(seg(t, 2.0, 2.8));
  const matchIn = easeOut(seg(t, 3.0, 3.4));
  const cellW = 28;
  const cellH = 28;
  const gx = 300 - (GRID_TEXT[0].length * cellW) / 2;
  const gy = 60;
  const matchRow = 1;
  const matchCol = 2;
  return (
    <Svg label="Roll a hash across each row. Then roll a second hash down the column of row-hashes." h={320}>
      <g opacity={l}>
        {GRID_TEXT.map((row, r) =>
          row.split('').map((ch, c) => {
            const inMatch = r >= matchRow && r < matchRow + GRID_PATTERN.length && c >= matchCol && c < matchCol + GRID_PATTERN[0].length;
            return (
              <g key={`${r}-${c}`}>
                <rect
                  x={gx + c * cellW}
                  y={gy + r * cellH}
                  width={cellW - 3}
                  height={cellH - 3}
                  rx={3}
                  fill={C.cocoa}
                  stroke={inMatch ? (matchIn > 0.5 ? C.cherry : C.caramel) : C.taupe}
                  strokeWidth={inMatch ? 2 : 1}
                  opacity={inMatch ? (r === matchRow ? rowIn : colIn) : 0.5}
                />
                <T x={gx + c * cellW + cellW / 2 - 1.5} y={gy + r * cellH + cellH / 2 + 4} s={12} f={inMatch ? C.crema : C.taupe} a="middle">
                  {ch}
                </T>
              </g>
            );
          }),
        )}
      </g>
      <T x={300} y={gy + 4 * cellH + 25} s={12} f={C.taupe} a="middle" o={rowIn}>
        row 1: hash("abc") rolled across — matches the pattern's first row
      </T>
      <T x={300} y={gy + 4 * cellH + 55} s={12} f={C.taupe} a="middle" o={colIn}>
        the row-hash column then rolls down — matches the pattern's full shape
      </T>
      <T x={300} y={gy + 4 * cellH + 90} s={13} f={C.cherryText} a="middle" o={matchIn}>
        match at row 1, column 2 — confirmed by a direct check
      </T>
    </Svg>
  );
}

// 8 · Recap.
export function Recap({ t }: StepCtx) {
  const cards = [
    { label: 'the rolling update: O(1) per shift, nothing re-read', y: 65 },
    { label: 'a hash match is a candidate, verified by comparison', y: 115 },
    { label: 'double hashing closes the single-hash gap', y: 165 },
    { label: 'multi-pattern and 2D matching reuse the same update', y: 215 },
  ];
  return (
    <Svg label="One number standing in for a string, updated for the price of one character, always double-checked." h={280}>
      {cards.map((c, i) => {
        const op = easeOut(seg(t, 0.2 + i * 0.5, 0.5 + i * 0.5));
        return (
          <T key={c.label} x={300} y={c.y} s={13} f={C.crema} a="middle" o={op}>
            {c.label}
          </T>
        );
      })}
      <T x={300} y={255} s={13} f={C.crema} a="middle" o={easeOut(seg(t, 2.4, 2.8))}>
        next: a pattern that describes a whole language, not a literal string
      </T>
    </Svg>
  );
}
