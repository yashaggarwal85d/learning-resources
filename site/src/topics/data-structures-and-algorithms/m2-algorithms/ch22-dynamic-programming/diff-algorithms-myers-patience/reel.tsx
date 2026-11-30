import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Myers' own paper's worked example, A = abcabba, B = cbabac: the edit graph has fourteen match
// points, a longest common subsequence of length four, and a Myers' D (insert/delete-only
// non-diagonal edges) of five — distinct from the ordinary substitution-allowed edit distance of
// four. The frontier algorithm stops the moment the far corner is reached. git-diff's own
// documentation confirms this greedy algorithm is the actual current default. The patience-diff
// example (foo moved after bar, extra added) is built and verified in this topic's own
// examples.py: a plain LCS backtrack cross-matches foo's closing brace onto extra's; patience's
// once-only-line anchors can never do that, since every brace repeats and is excluded by the
// once-only filter.

const reel: Reel = {
  steps: [
    {
      title: 'Two files, one function moved and one added — a mathematically minimal diff still tangles the wrong lines together.',
      body: <>foo moves after bar, and a new function extra appears. Matching every line to its most similar line elsewhere, as cheaply as possible, is not the same as matching it to where it actually went.</>,
      duration: 4.5,
      fig: 'OpeningProblem',
      Visual: S.OpeningProblem,
    },
    {
      title: 'How many non-diagonal moves does the shortest edit from abcabba to cbabac take?',
      body: <>Not edit distance with substitution — this edit graph only has insert and delete moves. A diagonal edge is free; every other step costs one.</>,
      duration: 2.5,
      fig: 'PredictFrontier',
      predict: {
        options: [
          { label: 'Three' },
          { label: 'Four — the ordinary, substitution-allowed edit distance' },
          { label: 'Five — insert/delete only, no substitution edge exists here', correct: true },
          { label: 'Six' },
        ],
        explain: (
          <>
            Four is the right answer to a different question — Wagner-Fischer's edit distance,
            which allows substitution. Myers' edit graph has no substitution edge, only diagonal
            matches and insert/delete steps, so its D is five: the longest common subsequence has
            length four, and five is seven plus six minus eight.
          </>
        ),
      },
      Visual: S.PredictFrontier,
    },
    {
      title: 'The same table, redrawn as a graph: diagonal edges are free, and they sit exactly where the strings already agree.',
      body: <>Every vertex (x,y) on the grid; horizontal and vertical edges always present; a diagonal edge wherever a match point sits. Finding the shortest edit script is finding the cheapest path from the corner to the corner.</>,
      duration: 5,
      fig: 'EditGraph',
      takeaway: 'The DP table is a DAG: free diagonal edges at every match point, cost-one edges everywhere else.',
      Visual: S.EditGraph,
    },
    {
      title: "Each round only extends last round's furthest point on each diagonal — a frontier expanding outward, not a table filling in.",
      body: <>Round D's furthest point on diagonal k is last round's furthest point on an adjacent diagonal, plus one move, plus however long a free diagonal run follows it.</>,
      duration: 5.5,
      fig: 'FurthestReaching',
      takeaway: "A furthest-reaching D-path is last round's point, plus one move, plus the longest free snake after it.",
      Visual: S.FurthestReaching,
    },
    {
      title: 'Which diff algorithm does `git diff` actually run with no flags: Myers, patience, or histogram?',
      body: <>Readable and minimal are different goals. One of these three is the one git actually reaches for by default.</>,
      duration: 2.5,
      fig: 'PredictGitDefault',
      predict: {
        options: [
          { label: 'Myers — the basic greedy algorithm', correct: true },
          { label: 'Patience' },
          { label: 'Histogram' },
        ],
        explain: (
          <>
            git-scm.com's own documentation calls the basic greedy algorithm "currently... the
            default." Patience and histogram exist precisely because this default sometimes
            produces a correct but confusing diff — they're opt-in, not the default.
          </>
        ),
      },
      Visual: S.PredictGitDefault,
    },
    {
      title: "Stop at the first D that reaches the far corner — that's the whole trick behind O(ND), and it's what `git diff` runs by default.",
      body: <>Try D equals zero, one, two, and so on; for each D check every reachable diagonal; stop the moment one of them lands on the far corner. The work done is proportional to D, not to the strings' length.</>,
      duration: 5,
      fig: 'WhyGreedy',
      takeaway: "Stopping at the first D that reaches the corner is what makes the cost O(ND) instead of O(NM).",
      Visual: S.WhyGreedy,
    },
    {
      title: 'A diff can be a provably minimal edit script and still match the wrong closing brace to the wrong function.',
      body: <>foo's closing brace has nowhere unique to go — every brace looks the same — so a plain shortest-path diff is free to match it to whichever brace is cheapest, even extra's.</>,
      duration: 4.5,
      fig: 'PatienceMotivation',
      takeaway: 'A minimal edit script can still pick the wrong pairing wherever two lines look alike.',
      Visual: S.PatienceMotivation,
    },
    {
      title: "Match the easy ends, then anchor on lines that occur exactly once on both sides — in increasing order, that's a longest increasing subsequence.",
      body: <>Braces repeat, so patience ignores them entirely. The lines that occur exactly once on both sides become anchors, and only an increasing run of them can be matched together without crossing.</>,
      duration: 5,
      fig: 'PatienceAlgorithm',
      takeaway: "Patience diff's hard step is a longest-increasing-subsequence problem on once-only lines, in disguise.",
      Visual: S.PatienceAlgorithm,
    },
    {
      title: "One edit graph, two ideas of a good diff: Myers' frontier for speed, patience's anchors — and histogram's extension — for a diff a human can read.",
      body: <>Myers' frontier is git's default, fast and minimal. Patience trades some of that speed for anchors a human agrees with. Histogram goes further, anchoring on lines that are rare, not just unique. The next topic gives patience's anchor step its own algorithm.</>,
      duration: 4.5,
      fig: 'Recap',
      Visual: S.Recap,
    },
  ],
};

export default reel;
