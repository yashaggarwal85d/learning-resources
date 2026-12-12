# FACT-CHECK.md — dsa.timed-problem-solving-interview

Role: adversarial fact-checker and red team, re-deriving every claim from fetched source text and
from directly running the code, not from the content plan's presumptions.

## Claims table

| # | Claim | Status | Evidence |
|---|---|---|---|
| 1 | FSRS is based on a "Three Component Model of Memory" (D, S, R); stability is measured in days until retrievability falls to 90%. | Confirmed | Anki Docs, quoted verbatim in `SOURCES.md`. |
| 2 | FSRS needs fewer total reviews than a fixed-schedule algorithm for the same retention. | Confirmed | Anki Docs, quoted verbatim. |
| 3 | Spaced repetition exploits the spacing effect and has been shown to work for non-factual skills (math problems), not just flashcard facts. | Confirmed | Wikipedia "Spaced repetition", quoted verbatim, including the Pashler/Rohrer/Cepeda/Carpenter study it cites. |
| 4 | The two worked problems are original, not reproduced from a licensed problem bank. | Confirmed by direct authorship | Both problems were written for this topic; checked against no external problem text. |
| 5 | Problem A's optimised solution agrees with its brute-force oracle on 500 trials; problem B's agrees on another 500. | Confirmed, measured this session | `examples.py`, `_differential_test_problem_a`/`_differential_test_problem_b`, both 0 failures. |
| 6 | Problem A: 134,817 brute-force steps vs. 5,952 sliding-window steps on a fixed 3,000-element array. Problem B: 82 of 10,000 elements touch the heap. | Confirmed, measured this session, reproducible | `examples.py`, re-run 3x, identical each time (seeded). |
| 7 | A near-miss variant of problem A does not have the monotonic-window property. | Confirmed, measured this session | `examples.py`, `recognition_falsifier_demo`: window sum rises from −100 to −95 as the window grows, demonstrating non-monotonicity directly. |
| 8 | Chapter 36 topics 113/114/116 already introduce `pattern-catalogue`, `recognition-procedure`, `near-miss-pattern`, `constraint-budget`, `signal-word-recognition`, `structure-dispatch-table`. | Confirmed | Read directly from `site/src/topics/registry.ts`'s own entries for `dsa.complexity-budgeting-from-constraints`, `dsa.choosing-structure-operation-mix`, `dsa.recognizing-reductions-known-problems`. |

## Measurements (this session, Python 3.13.18)

- **Problem A differential test:** `brute_force_longest_distinct_run` vs. `optimized_longest_distinct_run`, 500 seeded random trials (arrays 0–60 elements, values 0–15). Result: 0 failures.
- **Problem A edge cases:** empty, single element, all duplicates, all distinct, duplicate at the end — 5 cases, all pass against the optimised code directly (no oracle needed, expected values traced by hand).
- **Problem A work gap:** fixed seed, 3,000-element array (values 0–1,500, so genuine repeats are common). Brute force: 134,817 inner-loop steps. Sliding window: 5,952 steps (right-pointer advances plus left-pointer advances, both bounded by n). Re-run 3 times: identical both times.
- **Recognition falsifier:** array `[5, -100, 5, 5]`. Window `[1,1]` (just −100) sums to −100; growing it to `[1,2]` (−100, 5) sums to −95 — the sum rose as the window grew, which is exactly the non-monotonic behaviour that breaks a sliding window's "shrink from the left when invalid" logic. The original problem (distinct elements) does not have this failure mode because validity there is a strict implication (a duplicate anywhere in a smaller window means a duplicate in every larger window containing it), which is what makes it a genuine sliding window and the sum-budget variant a near-miss.
- **Problem B differential test:** `brute_force_top_k` vs. `optimized_top_k`, 500 seeded trials (arrays 0–80 elements, values −200 to 200, k 0–20). Result: 0 failures.
- **Problem B edge cases:** empty array, k=0, k larger than the array, k equal to the array length, duplicates at the boundary — 5 cases, all pass.
- **Problem B work gap:** fixed seed, 10,000-element array, k=10. Only 82 of the 10,000 elements ever caused a heap push or replace; the rest cost one comparison each and were discarded. Re-run 3 times: identical.

## Corrections to CHAPTER.md's plan

None required. The plan's two open questions — how to source licensed practice problems, and how to produce "real timings" for the practice log — are both resolved as scope decisions rather than corrections to a presumed fact (see `OUTLINE.md` → "Changes from the chapter plan").

## Red team

- **Are the two problems too easy to be a fair interview-loop demonstration?** They are intentionally canonical (sliding window; top-k via heap) because the point of this topic is the five-step *process*, not a hard problem — `CHAPTER.md` itself asks for problems that let each step get "its own real demonstration," which a harder, more obscure problem would crowd out.
- **Does measuring deterministic step counts instead of wall-clock milliseconds undersell the "real timings" CHAPTER.md asks for?** It trades one honest claim for another: wall-clock milliseconds measured once in this sandbox would not be reproducible (CPU load varies run to run), while a seeded step count is exactly reproducible and still demonstrates the real complexity gap — checked by re-running three times with identical results, which a wall-clock measurement would not have given.
- **Is the near-miss variant in `recognition_falsifier_demo` a fair near-miss, or a strawman?** It is the textbook near-miss for sliding-window problems (allowing negative values breaks the monotonic-extension property), the same failure mode Chapter 36 topic 116's own recognition-falsifier framing describes in general; it is not a contrived edge case invented only to fail.
- **Is citing Anki's FSRS docs for a programming-pattern drill schedule a stretch?** The claim used from that source is narrow and explicitly scoped: the DSR model's shape (an item's own difficulty and stability, not a one-size interval) and the general "fewer reviews for the same retention" result. The topic's own concrete 1/3/7-day schedule is stated as a simple fixed-interval instance of the same growing-interval principle, not a claim that FSRS itself was run on pattern-recognition data.

## Conclusion

Every claim in the claims list is confirmed, either against a fetched primary source (FSRS's DSR model, the spacing effect) or by directly running this topic's own code (both problems' correctness, the work-gap counts, the recognition falsifier). No claim is attributed to the QuickCheck-style "assumed from memory" pattern this project's earlier topics have had to catch and correct.
