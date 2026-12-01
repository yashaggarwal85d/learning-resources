import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Every traced instance reused exactly from examples.py, hand-verified by direct execution: the
// naive scan's 27 character-reads vs. the rolling update's 11 (text "abracadabra", window 3); the
// source's own worked rolling update (hash("abr", 256, 101) = 4 -> hash("bra", 256, 101) = 30);
// the collision-probability scaling (~1e-9 -> ~1e-3 -> ~1 at m ≈ 10^9); a genuine small-modulus
// collision pair that an independently-chosen second modulus does not share; the multi-pattern
// search on "abracadabra" for ["abra","cada"]; and the 2D grid match at row 1, column 2.

const reel: Reel = {
  steps: [
    {
      title: 'The window slides by one character. The naive hash recomputes all of them anyway.',
      body: <>A 3-character window slides across "abracadabra". Every shift, the naive hash re-reads all 3 characters from scratch — even the 2 it already read a moment ago.</>,
      duration: 4.6,
      fig: 'NaiveRehashHook',
      Visual: S.NaiveRehashHook,
    },
    {
      title: "If a window's hash equals the pattern's hash, does that prove the text matches?",
      body: <>A hash is a many-to-one map — two different strings really can land on the same number. A hash match earns a direct character check, never a verdict on its own.</>,
      duration: 2.5,
      fig: 'HashMatchProofPredict',
      predict: {
        options: [
          { label: 'Yes — equal hashes mean equal strings' },
          { label: 'No — different strings can share a hash; the match only earns a direct check', correct: true },
          { label: 'No — hash functions never actually produce equal values for different inputs' },
          { label: 'Only if the modulus is prime' },
        ],
        explain: (
          <>
            A hash maps many strings onto few values, so two different strings genuinely can
            collide — shown here with a real pair that hashes identically under modulus 97.
            Rabin-Karp treats a hash match as a candidate, never a verdict: it always runs the
            character comparison before reporting a match, and that comparison is what actually
            rejects a false positive like this one.
          </>
        ),
      },
      Visual: S.HashMatchProofPredict,
    },
    {
      title: 'Sliding the window by one character updates the hash in O(1) — never a full recompute.',
      body: <>The source's own worked example: hash("abr") = 4 at base 256, modulus 101. Drop the old leading term, shift the rest up, add the new trailing term — hash("bra") = 30, reached without re-reading "a" or "b".</>,
      duration: 4.8,
      fig: 'RollingUpdateTrace',
      Visual: S.RollingUpdateTrace,
    },
    {
      title: 'One comparison collides about 1 in a billion times. How about a million comparisons?',
      body: <>The same tiny per-comparison chance, multiplied across more and more comparisons, stops being tiny.</>,
      duration: 2.5,
      fig: 'CollisionScalingPredict',
      takeaway: 'A tiny per-comparison collision chance stops being tiny once you make enough comparisons.',
      predict: {
        options: [
          { label: "Still about 1 in a billion — the chance per comparison doesn't change" },
          { label: 'About 1 in a thousand', correct: true },
          { label: 'Exactly 1 in a billion times a million' },
          { label: 'Zero — a well-chosen modulus prevents all collisions' },
        ],
        explain: (
          <>
            With collision chance ≈1/m per comparison and m≈10⁹, k independent comparisons push
            the chance of at least one collision toward 1 − (1 − 1/m)^k ≈ k/m. At k = 1,000,000
            that's ≈10⁻³ — about 1 in a thousand, not 1 in a billion anymore, and not zero either:
            a prime modulus lowers the odds, it doesn't remove them.
          </>
        ),
      },
      Visual: S.CollisionScalingPredict,
    },
    {
      title: "An attacker who knows your hash's base and modulus can build strings that collide on purpose.",
      body: <>The same pair that collided under modulus 97 doesn't collide under an independently-chosen modulus 89 — so requiring both to agree closes the gap a single fixed hash leaves open.</>,
      duration: 4.2,
      fig: 'AdversarialDoubleHash',
      takeaway: 'A single fixed hash is a known target; two independent hashes multiply the escape routes together.',
      Visual: S.AdversarialDoubleHash,
    },
    {
      title: 'Hash every pattern into a set once. One pass over the text checks against all of them.',
      body: <>Three patterns, hashed into a set before the scan starts. The same rolling pass that checked one pattern now checks all of them, flagging every window whose hash lands in that set.</>,
      duration: 4.2,
      fig: 'MultiPatternSearch',
      takeaway: 'Searching for k patterns together costs O(n + km) — not k separate O(n + m) passes.',
      Visual: S.MultiPatternSearch,
    },
    {
      title: 'Roll a hash across each row. Then roll a second hash down the column of row-hashes.',
      body: <>A small text grid and a smaller pattern grid. Each row gets a rolling hash of the pattern's width; that column of row-hashes itself gets rolled down by the pattern's height.</>,
      duration: 4.2,
      fig: 'TwoDMatching',
      Visual: S.TwoDMatching,
    },
    {
      title: 'One number standing in for a string, updated for the price of one character, always double-checked.',
      body: <>The rolling update, the verify-before-reporting rule, the double-hashing defense, and the multi-pattern/2D reuse — four ideas built from one mechanism.</>,
      duration: 3.8,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
