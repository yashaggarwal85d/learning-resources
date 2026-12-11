import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Regular expressions: automata vs backtracking. A full topic: Thompson's construction compiling a pattern to an
// NFA, simulating the whole live-state set (never backtracking, reading the input exactly once), the a?^n a^n
// complexity contrast, subset construction, lazy DFA caching, and the (a+)+ evil-regex doubling behind ReDoS. Every
// count is exact and asserted in examples.py.

const reel: Reel = {
  steps: [
    {
      title: "Add one more optional character to the pattern. The backtracking engine's call count climbs to one hundred sixty-three thousand eight hundred sixty-four. The NFA-simulation engine's step count climbs to fourteen and stops.",
      body: <>Same pattern, same input. One engine's count explodes; the other's barely moves.</>,
      duration: 3.6,
      fig: 'ReDoSHook',
      Visual: S.ReDoSHook,
    },
    {
      title: "A regular expression compiles to a graph: alternation branches, concatenation chains, each character its own labelled edge. The pattern a-b-or-a becomes an eight-state automaton — its size tracks the pattern's own length, not the strings it can match.",
      body: <>Alternation branches, concatenation chains: a regex is a small graph.</>,
      duration: 3.8,
      fig: 'ThompsonConstruction',
      Visual: S.ThompsonConstruction,
    },
    {
      title: "Feeding the automaton one character at a time: does it ever have to guess?",
      body: <>Does the automaton ever have to guess which branch to try?</>,
      duration: 2,
      fig: 'MultiStatePredict',
      predict: {
        options: [
          { label: 'Yes — at the branch, it picks one path and backtracks if wrong' },
          { label: "No — it tracks every live state at once, so there's nothing to guess", correct: true },
          { label: "No — because a-b-or-a has no real ambiguity" },
          { label: 'It depends on whether the input matches' },
        ],
        explain: (
          <>
            The branch is never resolved by choosing. Both destinations are tracked at once, as a
            set, and whichever ones stop matching simply fall out of that set. There is nothing to
            undo, because nothing was guessed.
          </>
        ),
      },
      Visual: S.MultiStatePredict,
    },
    {
      title: "Each character advances every live state along every arrow that matches it. On a-b-or-a, reading 'a-b' or reading 'a' alone each finish in exactly as many steps as characters read — the input is read exactly once, left to right, no matter how many ways the pattern could branch.",
      body: <>Every live state advances together. The input is read exactly once.</>,
      duration: 3.2,
      fig: 'NFASimulationTrace',
      takeaway: 'Reading the input once and tracking every live state beats reading it many times and hoping the first guess was right.',
      Visual: S.NFASimulationTrace,
    },
    {
      title: "For a pattern of length m on a text of length n, the automaton costs O of m times n. The backtracking engine, on an adversarial pattern, can cost O of two to the n. At n equals fourteen: one hundred sixty-three thousand eight hundred sixty-four backtracking calls against six hundred fifty-eight units of automaton work — not a bigger number, a different shape of curve.",
      body: <>Backtracking's curve and the automaton's curve aren't close for anything but tiny n.</>,
      duration: 4.5,
      fig: 'ComplexityMeasured',
      takeaway: "O(2^n) and O(mn) aren't close for anything but tiny n — it's a different shape of curve, not just a bigger constant.",
      Visual: S.ComplexityMeasured,
    },
    {
      title: "Every live-state set the simulation ever visits is itself one state of an equivalent deterministic automaton. A DFA never has to track a set, because the set is the state — reading a character becomes one table lookup instead of one set-update.",
      body: <>Every live-state set the NFA visits is itself one DFA state.</>,
      duration: 3,
      fig: 'SubsetConstruction',
      takeaway: 'An NFA’s live-state-set computation and a DFA’s single-state table lookup are the same work, done at a different time.',
      Visual: S.SubsetConstruction,
    },
    {
      title: "Build the whole deterministic automaton ahead of time, or only the states a match actually visits?",
      body: <>Build every DFA state ahead of time, or only the ones matching actually visits?</>,
      duration: 2,
      fig: 'LazyDFAPredict',
      predict: {
        options: [
          { label: "Build it all ahead of time — it's the same automaton either way" },
          { label: 'Build only the states reached during matching, caching each one', correct: true },
          { label: 'Neither — a DFA has to be rebuilt for every new input' },
          { label: 'It only matters for very long patterns' },
        ],
        explain: (
          <>
            The full DFA's state count can grow far faster than the pattern — in the worst case
            exponentially in the number of NFA states — so building every state up front can cost
            far more than any single match will ever use. Building (and caching) a state only the
            first time matching reaches it pays only for the states that get used.
          </>
        ),
      },
      Visual: S.LazyDFAPredict,
    },
    {
      title: "Matching 'a-a-b' against a-b-or-a: the first a builds a new cached state; the second a is a cache hit; the b builds one more. Two states built, three characters read — after the first few characters of any real pattern, most of the DFA that matters is already cached.",
      body: <>Two states built, three characters read. Most of a real DFA is cached fast.</>,
      duration: 3.2,
      fig: 'LazyDFACache',
      takeaway: "Lazy DFA construction gets a precomputed DFA's per-character speed for the states a match actually visits, without paying to build the states it doesn't.",
      Visual: S.LazyDFACache,
    },
    {
      title: "The evil regex: open-paren a-plus close-paren plus, against an input that can never match. At four leading a's: seventy-eight calls. At twenty leading a's: five million two hundred forty-two thousand eight hundred seventy-eight. Each four extra a's costs vastly more than four times the work — repetition nested inside repetition forces the engine to re-derive the same failure exponentially many ways.",
      body: <>Repetition inside repetition: four more a's cost far more than four times the work.</>,
      duration: 4.5,
      fig: 'EvilRegexReveal',
      takeaway: 'A regex with repetition inside repetition can force a backtracking engine to re-derive the same failure exponentially many ways before it gives up.',
      Visual: S.EvilRegexReveal,
    },
    {
      title: "RE2 and Rust's regex engine chose the automaton, on purpose, for exactly this reason, and gave up backreferences to get it: testing a backreference depends on which path reached a state, and reachability throws path identity away on purpose.",
      body: <>The automaton's safety and the backtracking engine's extra features are one trade-off.</>,
      duration: 3.6,
      fig: 'LinearEnginesTradeoff',
      Visual: S.LinearEnginesTradeoff,
    },
    {
      title: "Track every live state at once, and the worst case is just a slower version of the best case: Thompson's construction turns a pattern into a graph, simulation reads the input once with no guessing, a lazy DFA caches only what's visited, and a backtracking engine pays, sometimes exponentially, for every guess it gets wrong. Intervals and geometry, next.",
      body: <>Track every live state at once, and the worst case is just a slower best case.</>,
      duration: 4,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
