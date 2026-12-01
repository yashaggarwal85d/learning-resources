import type { StepCtx } from '../../../../../reels/types';
import { easeOut, seg } from '../../../../../reels/anim';
import { C, Svg, T, Eq, Plot } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md visual idea): crema/taupe = default character cells; caramel = the
// characters an operation is currently comparing; cherry/cherryText = a confirmed match; cinnamon
// = a second distinct role (a fallback jump, a rejected compression).
//
// Every value drawn is examples.py's own, independently verified by direct execution: the hook's
// naive-restart re-match count on text "aaaaaaab" against pattern "aaaab" (4, 4, 4, then 5 on the
// full match); the prefix function of "abcabcd" (-> [0,0,0,1,2,3,0]) and its increase-by-one
// deltas ([0,0,1,1,1,-3]); the search of text "abababaca" for pattern "ababaca" (one occurrence
// at index 2, one fallback event at text index 5 taking the pattern pointer from 5 to 3); the
// period/compression contrast between "abcabcabc" (k=3, compresses) and "abcabca" (k=3, doesn't).

const CELL_W = 34;

// A row of character cells. `color(i)` returns each cell's stroke/text colour; `show(i)`
// (default true) lets a caller reveal cells progressively.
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

// --- Shared worked instances (examples.py). ---
const TEXT = 'abababaca';
const PAT = 'ababaca';
const PI_ABCABCD = [0, 0, 0, 1, 2, 3, 0]; // prefix_function("abcabcd")
const PAT_ABCABCD = 'abcabcd';
const HOOK_TEXT = 'aaaaaaab';
const HOOK_PAT = 'aaaab';

// 1 · NaiveRestartHook. Match 4, mismatch, naive restart one position over re-matches the same 4.
export function NaiveRestartHook({ t }: StepCtx) {
  const textIn = easeOut(seg(t, 0.1, 0.5));
  const matchProgress = seg(t, 0.7, 1.8) * 4;
  const matched = Math.max(0, Math.min(4, Math.floor(matchProgress)));
  const mismatchIn = easeOut(seg(t, 2.0, 2.4));
  const restartProgress = seg(t, 2.8, 3.8) * 4;
  const restartMatched = Math.max(0, Math.min(4, Math.floor(restartProgress)));
  const restartMismatchIn = easeOut(seg(t, 3.9, 4.2));
  const counterIn = easeOut(seg(t, 4.3, 4.6));
  return (
    <Svg label="A naive scan re-compares characters it already matched after a mismatch" h={300}>
      <g opacity={textIn}>
        <CharRow x={300} y={60} chars={HOOK_TEXT} />
      </g>
      <g opacity={textIn}>
        <CharRow
          x={cellX(0, 300, HOOK_TEXT.length)}
          y={105}
          chars={HOOK_PAT}
          color={(i) => (i < matched ? C.caramel : i === matched ? C.cinnamon : C.taupe)}
          show={(i) => i <= matched}
          s={14}
        />
      </g>
      <T x={300} y={150} s={13} f={C.crema} a="middle" o={mismatchIn}>
        {matched >= 4 ? "matched 'aaaa', then mismatched (pattern wants 'b', text has 'a')" : 'matching…'}
      </T>
      <g opacity={restartMismatchIn > 0 ? 1 : mismatchIn}>
        <CharRow
          x={cellX(1, 300, HOOK_TEXT.length)}
          y={195}
          chars={HOOK_PAT}
          color={(i) => (i < restartMatched ? C.cinnamon : i === restartMatched ? C.cinnamon : C.taupe)}
          show={(i) => i <= restartMatched}
          s={14}
        />
      </g>
      <T x={300} y={235} s={12} f={C.taupe} a="middle" o={restartMismatchIn}>
        restarted one position over — re-matches the same 4 characters, then mismatches again
      </T>
      <T x={300} y={270} s={13} f={C.cherryText} a="middle" o={counterIn}>
        4 characters re-compared for nothing
      </T>
    </Svg>
  );
}

// 2 · WhereCanRestartPredict. The matched block's own internal prefix/suffix overlap.
export function WhereCanRestartPredict({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.7));
  const overlapIn = easeOut(seg(t, 1.0, 1.8));
  return (
    <Svg label="After matching 'ababa' then failing, where could the next match possibly start?" h={300}>
      <T x={300} y={30} s={13} f={C.taupe} a="middle" o={l}>
        the matched block
      </T>
      <g opacity={l}>
        <CharRow x={300} y={75} chars="ababa" s={16} color={(i) => (i < 3 ? C.caramel : i >= 2 ? C.cinnamon : C.crema)} />
      </g>
      <T x={cellX(0, 300, 5) + CELL_W} y={115} s={11} f={C.caramel} a="middle" o={overlapIn}>
        prefix "aba"
      </T>
      <T x={cellX(4, 300, 5) - CELL_W} y={115} s={11} f={C.cinnamon} a="middle" o={overlapIn}>
        suffix "aba"
      </T>
      <T x={300} y={165} s={13} f={C.crema} a="middle" o={overlapIn}>
        the pattern's own prefix lines up with its own suffix here
      </T>
      <T x={300} y={220} s={13} f={C.taupe} a="middle" o={overlapIn}>
        is that overlap the only place a new match can start?
      </T>
    </Svg>
  );
}

// 3 · PrefixFunctionTrace. pi("abcabcd") built up position by position.
export function PrefixFunctionTrace({ t }: StepCtx) {
  const patIn = easeOut(seg(t, 0.1, 0.5));
  const n = PAT_ABCABCD.length;
  const progress = seg(t, 0.8, 3.2) * n;
  const revealed = Math.max(0, Math.min(n, Math.floor(progress)));
  const captionIn = easeOut(seg(t, 3.4, 3.8));
  return (
    <Svg label="The prefix function: the longest prefix of the pattern that's also a suffix, everywhere" h={300}>
      <g opacity={patIn}>
        <CharRow x={300} y={70} chars={PAT_ABCABCD} s={16} />
      </g>
      <g opacity={patIn}>
        {PAT_ABCABCD.split('').map((_, i) => (
          <T key={i} x={cellX(i, 300, n)} y={120} s={15} f={i < revealed ? (PI_ABCABCD[i] > 0 ? C.cherryText : C.crema) : C.taupe} a="middle">
            {i < revealed ? PI_ABCABCD[i] : ''}
          </T>
        ))}
      </g>
      <T x={300} y={165} s={12} f={C.taupe} a="middle" o={patIn}>
        π[i]: longest prefix of the pattern that's also a suffix ending at i
      </T>
      <T x={300} y={225} s={13} f={C.crema} a="middle" o={captionIn}>
        π[i] is a fact about the pattern alone — it never looks at the text
      </T>
    </Svg>
  );
}

// 4 · IncreaseLemmaPredict. Same array, deltas annotated: rises capped at +1, drops unrestricted.
export function IncreaseLemmaPredict({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.7));
  const deltaIn = easeOut(seg(t, 1.0, 2.0));
  const n = PAT_ABCABCD.length;
  const deltas = ['', '+0', '+0', '+1', '+1', '+1', '−3'];
  return (
    <Svg label="Can the prefix function ever jump up by more than one from one position to the next?" h={300}>
      <g opacity={l}>
        <CharRow x={300} y={55} chars={PAT_ABCABCD} s={14} />
      </g>
      <g opacity={l}>
        {PI_ABCABCD.map((v, i) => (
          <T key={i} x={cellX(i, 300, n)} y={95} s={14} f={C.crema} a="middle">
            {v}
          </T>
        ))}
      </g>
      <g opacity={deltaIn}>
        {deltas.map((d, i) => (
          <T key={i} x={cellX(i, 300, n)} y={130} s={11} f={d.startsWith('−') ? C.cinnamon : C.cherryText} a="middle">
            {d}
          </T>
        ))}
      </g>
      <T x={300} y={185} s={13} f={C.crema} a="middle" o={deltaIn}>
        every rise is exactly +1 — the one drop is unrestricted
      </T>
      <T x={300} y={230} s={13} f={C.taupe} a="middle" o={deltaIn}>
        so can π ever rise by more than one step?
      </T>
    </Svg>
  );
}

// 5 · KmpSearchTrace. The search phase: text pointer forward only, one fallback jump of 2.
// jtrace[k] is the pattern pointer's value after processing the first k text characters
// (text "abababaca", pattern "ababaca"), verified in examples.py: one fallback event at text
// index 5 takes the pointer from 5 down to 3 (π[4] = 3), and the full match completes at k = 9.
const KMP_J_TRACE = [0, 1, 2, 3, 4, 5, 4, 5, 6, 7];

export function KmpSearchTrace({ t }: StepCtx) {
  const textIn = easeOut(seg(t, 0.1, 0.5));
  const n = TEXT.length;
  const progress = seg(t, 0.7, 3.4) * n;
  const k = Math.max(0, Math.min(n, Math.floor(progress)));
  const j = KMP_J_TRACE[k];
  const showFallback = k >= 6;
  const matched = k >= n;
  const matchIn = easeOut(seg(t, 3.6, 4.0));
  return (
    <Svg label="Search 'abababaca' for 'ababaca': one fallback skips the pattern pointer back by two" h={320}>
      <g opacity={textIn}>
        <CharRow x={300} y={55} chars={TEXT} color={(i) => (i < k ? C.caramel : C.crema)} s={15} />
      </g>
      <g opacity={textIn}>
        <CharRow x={cellX(2, 300, TEXT.length)} y={100} chars={PAT} color={(i) => (i < j ? (matched ? C.cherryText : C.caramel) : C.taupe)} show={(i) => i < j} s={14} />
      </g>
      <T x={300} y={140} s={12} f={C.taupe} a="middle" o={textIn}>
        pattern pointer: {j}
      </T>
      <T x={300} y={180} s={12} f={showFallback && !matched ? C.cinnamon : C.taupe} a="middle" o={textIn}>
        {showFallback && !matched ? 'fallback at text index 5: pointer 5 → 3 (π[4] = 3), text pointer unmoved' : matched ? '' : 'matching forward…'}
      </T>
      <T x={300} y={240} s={13} f={C.cherryText} a="middle" o={matched ? matchIn : 0}>
        full match found starting at text index 2
      </T>
      <T x={300} y={285} s={13} f={C.crema} a="middle" o={matched ? matchIn : 0}>
        the text pointer only ever moved forward
      </T>
    </Svg>
  );
}

// 6 · BorderPeriodCompression. k = n - π[n-1]; divides n or doesn't.
export function BorderPeriodCompression({ t }: StepCtx) {
  const aIn = easeOut(seg(t, 0.1, 0.6));
  const bIn = easeOut(seg(t, 1.4, 2.0));
  return (
    <Svg label="k = n - π[n-1]: 'abcabcabc' compresses to 'abc'; 'abcabca' doesn't compress" h={320}>
      <g opacity={aIn}>
        <CharRow x={300} y={55} chars="abcabcabc" s={14} />
        <Eq x={300} y={100} a="middle" f={C.crema}>
          k = 9 − 6 = 3
        </Eq>
        <T x={300} y={135} s={13} f={C.cherryText} a="middle">
          3 divides 9 — compresses to "abc"
        </T>
      </g>
      <g opacity={bIn}>
        <CharRow x={300} y={195} chars="abcabca" s={14} />
        <Eq x={300} y={240} a="middle" f={C.crema}>
          k = 7 − 4 = 3
        </Eq>
        <T x={300} y={275} s={13} f={C.cinnamon} a="middle">
          3 does not divide 7 — no compression
        </T>
      </g>
    </Svg>
  );
}

// 7 · AmortizedPointerBudget. The pattern pointer's value over the whole search, as a line.
export function AmortizedPointerBudget({ t }: StepCtx) {
  const l = easeOut(seg(t, 0.1, 0.6));
  const pts = KMP_J_TRACE.map((j, i) => ({ x: 100 + i * 44, y: 230 - j * 22 }));
  return (
    <Svg label="Every fallback is paid for by an earlier match — total work across the scan is O(n)" h={300}>
      <g opacity={l}>
        <Plot pts={pts} t={t} start={0.8} beat={0.25} fill={C.caramel} />
      </g>
      <T x={300} y={30} s={12} f={C.taupe} a="middle" o={l}>
        pattern pointer j over the 10 text positions
      </T>
      <T x={300} y={260} s={13} f={C.crema} a="middle" o={easeOut(seg(t, 3.2, 3.6))}>
        rises by 1 per match, falls only where an earlier rise paid for it
      </T>
      <T x={300} y={285} s={12} f={C.taupe} a="middle" o={easeOut(seg(t, 3.2, 3.6))}>
        same style of argument as the potential method (Chapter 1)
      </T>
    </Svg>
  );
}

// 8 · Recap. One array, two jobs.
export function Recap({ t }: StepCtx) {
  const cards = [
    { label: 'the prefix function: a fact about the pattern alone', y: 70 },
    { label: 'the search phase: text pointer forward only, pattern pointer falls back', y: 125 },
    { label: 'borders and periods: the same array, read two ways', y: 180 },
  ];
  return (
    <Svg label="One array, two jobs: never re-reading the text, and reading its own repetition" h={280}>
      {cards.map((c, i) => {
        const op = easeOut(seg(t, 0.2 + i * 0.6, 0.6 + i * 0.6));
        return (
          <T key={c.label} x={300} y={c.y} s={13} f={C.crema} a="middle" o={op}>
            {c.label}
          </T>
        );
      })}
      <T x={300} y={240} s={13} f={C.crema} a="middle" o={easeOut(seg(t, 2.2, 2.6))}>
        next: the same search, answered by a number instead of a structure
      </T>
    </Svg>
  );
}
