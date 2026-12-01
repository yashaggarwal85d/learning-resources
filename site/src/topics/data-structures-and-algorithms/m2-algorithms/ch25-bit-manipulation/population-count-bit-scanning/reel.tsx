import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Every traced instance reused exactly from examples.py, hand-verified by direct execution: the
// SWAR fold on 0b10110110 (-> 5, 3 folds); the sparse (2-bit), dense (32-bit) and zero-bit races
// between SWAR and the Kernighan x & (x-1) loop; the x & -x = 8 isolate feeding clz(8, 32) = 28
// into ffs = 32 - 28 = 4; the find-first-set source's own worked word (ctz=3, clz=16, ffs=4) and
// its zero-word sentinel (ctz=clz=32); the match mask 0b10010100 round-tripped to lane positions
// [2, 4, 7].

const reel: Reel = {
  steps: [
    {
      title: 'A SIMD compare returns a mask of matches. Which lanes, and how many?',
      body: <>Eight lanes compared at once land as a single mask value. The mask says which lanes matched — but reading the actual positions back out of it isn't free.</>,
      duration: 4,
      fig: 'MatchMaskHook',
      Visual: S.MatchMaskHook,
    },
    {
      title: 'POPCNT counts a word’s set bits in one instruction. What do TZCNT and LZCNT count?',
      body: <>POPCNT answers "how many". TZCNT and LZCNT answer a different question entirely.</>,
      duration: 2.5,
      fig: 'TzcntLzcntPredict',
      predict: {
        options: [
          { label: 'Also the total number of set bits, just with different names' },
          { label: 'Zero bits counted in from one end — trailing from the right, leading from the left', correct: true },
          { label: "The position of the word's single highest set bit, as a power of two" },
          { label: "Nothing new — they're identical to POPCNT on every platform" },
        ],
        explain: (
          <>
            POPCNT answers "how many." TZCNT and LZCNT answer "where's the nearest edge" — how
            many zeros sit before the first 1, counted from the low end (trailing) or the high end
            (leading). The same word gives different trailing- and leading-zero counts, which a
            plain count of set bits never could.
          </>
        ),
      },
      Visual: S.TzcntLzcntPredict,
    },
    {
      title: 'Count every bit in a fixed number of folds — pairs, then nibbles, then bytes.',
      body: <>Fold an 8-bit word three times: pairs into 2-bit counts, pairs of those into 4-bit counts, then into the final 8-bit total. Three folds, regardless of which 5 of the 8 bits were set.</>,
      duration: 4,
      fig: 'SwarPopcountTrace',
      Visual: S.SwarPopcountTrace,
    },
    {
      title: "SWAR's fold count is fixed by width. When does one-bit-at-a-time win instead?",
      body: <>Topic 87's x & (x-1) clears exactly the lowest set bit each time. Loop it until the word is zero, and it costs one iteration per set bit — not per bit of width.</>,
      duration: 2.5,
      fig: 'KernighanVsSwarPredict',
      takeaway: "SWAR's step count is fixed by the word's width — never by how many bits are set.",
      predict: {
        options: [
          { label: 'Never — SWAR is always at least as fast' },
          { label: 'When almost none of the bits are set — the loop runs once per set bit', correct: true },
          { label: 'Only on 64-bit words, never on 32-bit words' },
          { label: 'Only when the word is exactly zero' },
        ],
        explain: (
          <>
            For a 32-bit word with only 2 bits set, the loop finishes in 2 iterations against
            SWAR's fixed folds. But the loop's worst case is every bit set — 32 iterations on a
            32-bit word — where SWAR's fixed fold count wins outright. Sparse bits favor the
            loop; dense bits favor SWAR.
          </>
        ),
      },
      Visual: S.KernighanVsSwarPredict,
    },
    {
      title: 'ffs(x) = w − clz(x & −x) — topic 87’s isolated lowest bit, fed into a leading-zero count.',
      body: <>x & -x isolates the lowest set bit, exactly as in topic 87. Count the zeros above that one bit, subtract from the word's width, and that's find-first-set.</>,
      duration: 4,
      fig: 'FfsFromIsolate',
      takeaway: 'Isolate the lowest set bit, count zeros above it, subtract from the width — that’s find-first-set.',
      Visual: S.FfsFromIsolate,
    },
    {
      title: "The same 32-bit word: ctz=3, clz=16, ffs=4 — and what a zero word returns.",
      body: <>The find-first-set source's own worked word gives three different numbers for three different questions. An all-zero word doesn't crash or return garbage — hardware TZCNT/LZCNT return the word's own bit width.</>,
      duration: 4,
      fig: 'WorkedCtzClzFfs',
      takeaway: 'On a zero word, hardware TZCNT/LZCNT return the word’s own bit width — a defined sentinel, not an undefined crash.',
      Visual: S.WorkedCtzClzFfs,
    },
    {
      title: 'Back to the match mask: clear the lowest set bit, read its position, repeat.',
      body: <>Run the same x & (x-1) loop on step 1's mask: find the lowest set bit's position, record it, clear it, repeat. Three ticks recover exactly the three lanes that matched.</>,
      duration: 4,
      fig: 'MaskToSlots',
      Visual: S.MaskToSlots,
    },
    {
      title: 'One mask, three questions: how many, where’s the edge, where exactly.',
      body: <>POPCNT, TZCNT/LZCNT, and the clear-and-repeat loop answer three different questions about the same word — all built on topic 87's bit tricks.</>,
      duration: 3.5,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
