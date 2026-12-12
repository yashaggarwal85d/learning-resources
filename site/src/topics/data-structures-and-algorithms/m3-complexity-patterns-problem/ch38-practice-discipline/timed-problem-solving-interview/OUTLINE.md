# OUTLINE.md — dsa.timed-problem-solving-interview

## Learning outcomes

- Run the five-step loop (clarify, brute force, pattern, code, test aloud) on an unseen problem inside a stated time budget, narrating each step.
- Match a new problem to one of Chapter 36's pattern categories using its recognition test, and say what near-miss it is not.
- State a concrete spaced-repetition schedule for a missed pattern and explain why immediate re-drilling is weaker than spacing it out.

## Engagement arc

- Hook: step 1 — a candidate who skips clarify and brute force and starts typing in the first 30 seconds.
- Predicts: steps 1, 4, 7 (three).
- Surprising number / finding: step 1's own measured result (skipping the first two steps costs time, via backtracking, not saves it) and step 4's recognition falsifier (a near-miss problem where the sliding window's own precondition breaks).
- Takeaways: steps 3, 4, 6, 8.
- Recap: step 8, closing the entire 38-chapter, 128-topic DSA domain — no next topic.

## Steps

### Step 1 — Hook / predict

**Title:** A candidate is handed a problem, a blank editor and forty-five minutes — and starts typing in the first thirty seconds.
**fig:** `SkipAheadRace`
**Body:** Two runs of the same problem, side by side: one that clarifies and states the brute force first, one that starts coding immediately.
**Predict:**
- Skipping clarify and brute force saves time inside the forty-five minutes
- Skipping them costs time — **correct**
- It depends on the problem
**Visual idea:** two timer bars racing; the "skip ahead" one looks faster at first, then backtracks and finishes later.

### Step 2 — Clarify

**Title:** The problem as given is a little ambiguous, on purpose — the first step is asking what it actually means.
**fig:** `ClarifyingQuestions`
**Body:** "Longest run with no repeated element" — can the array be empty? Can it hold duplicates at all? Contiguous, or any order? Each question ties to an edge case topic 126 already named.

### Step 3 — State the brute force

**Title:** The brute force is too slow to submit — and stated anyway, out loud, before any optimisation.
**fig:** `BruteForceAsAnchor`
**Body:** Every start, extend while distinct: order n squared. Too slow at scale, but correct by construction, and the thing the optimised version gets checked against.
**takeaway:** "A brute force stated first is a correctness anchor, not a wasted step — it is what the optimised version gets checked against."

### Step 4 — Optimize by pattern

**Title:** The structural fact — once a window holds a duplicate, no larger window starting there is valid either — is exactly what a sliding window needs.
**fig:** `RecognitionAndFalsifier`
**Body:** The recognition test from Chapter 36: a sliding window needs window validity to be monotonic. A near-miss problem (negative numbers allowed, a sum budget instead of distinctness) does not have that property — demonstrated directly, not assumed.
**Predict:**
- The near-miss problem also fits a sliding window
- The near-miss problem does not fit a sliding window — **correct**
- Both problems need a totally different structure
**takeaway:** "A near-miss that breaks the pattern's own precondition is what makes a recognition test a test, not a guess."

### Step 5 — Code

**Title:** The chosen structure is written to the same standard as the last two chapters: a stated invariant first, not patched in after a bug appears.
**fig:** `CodeToStandard`
**Body:** The sliding window's invariant (the window is always valid, or it has just been shrunk until it is) stated before the loop, not discovered by debugging it afterward.

### Step 6 — Test aloud

**Title:** The same edge-case habit from last chapter, now performed from memory, out loud, with no generator running.
**fig:** `TestAloudFromMemory`
**Body:** Empty array, single element, all duplicates, duplicate at the very end — each one traced by hand against the finished code, the exact cases the clarifying step raised.
**takeaway:** "Testing aloud from memory is topic 127's discipline with the harness removed — it only works because the habit was built with the harness first."

### Step 7 — Second problem, generalising, and spaced repetition

**Title:** A second, unrelated problem, same five steps, same clock — and a missed pattern gets a schedule, not an immediate redo.
**fig:** `SecondProblemAndSchedule`
**Body:** "K largest elements": the structural fact is that only the k largest matter, not their order, and k is usually much smaller than n — a min-heap of size k, not a full sort. Of ten thousand elements, only a small fraction ever touch the heap.
**Predict:**
- A missed pattern should be drilled again immediately, while it's fresh
- A missed pattern should be drilled again after a growing interval — **correct**
- It doesn't matter when it's drilled again, only how many times
**takeaway:** "Immediate repetition measures short-term memory of the one problem just seen, not durable recognition of the pattern on a new one."

### Step 8 — Recap and the course's close

**Title:** Built once, argued correct, tested by machine, and now delivered under a clock — thirty-eight chapters end here, not thirty-nine.
**fig:** `CourseClose`
**Body:** Milestone 1 built the vocabulary, Milestone 2 the algorithms that act on it, Milestone 3 the judgement of when each applies, inside a real system, and under a clock. No next topic: Data Engineering and Rust Systems Engineering keep spending the same structures, but the course that taught them as themselves ends here.
**takeaway:** "Four disciplines in sequence — build, argue, test, deliver under a clock — catch what any one alone would miss, and that is the whole of this chapter."

## Post-notes headings

- **Outcomes** — the three learning outcomes above.
- **Into the internals** — the DSR (difficulty/stability/retrievability) model FSRS schedules around, at a conceptual level; why a growing interval, not a fixed one, is the shape every serious spaced-repetition system converges on.
- **In the lab** — the exact verified numbers: problem A's step counts, problem B's heap-touch count, the recognition falsifier's two sums, the stated 1/3/7-day schedule.
- **In production** — real interview loops at companies that explicitly score clarifying questions and communication, not just a working solution; a brief, honest note that memorising solutions defeats the purpose this chapter just spent four topics building.
- **At the frontier** — adaptive spaced-repetition systems (FSRS's own machine-learned per-item intervals) as the next step up from a fixed 1/3/7 schedule.
- **Where this goes next** — the handoff below, verbatim (closes the domain, no next topic).

## Claims list (claim → source)

1. FSRS is based on a "Three Component Model of Memory" (Difficulty, Stability, Retrievability); stability is the time in days for retrievability to fall from 100% to 90%. — Anki Docs, "What spaced repetition algorithm does Anki use?".
2. FSRS requires fewer total reviews than a fixed-schedule algorithm to reach the same retention. — Anki Docs, same page.
3. Spaced repetition (reviewing after a growing interval) exploits the psychological spacing effect and has been shown to increase the rate of learning, including for non-factual skills such as solving math problems in a spaced vs. massed schedule. — Wikipedia, "Spaced repetition".
4. Problem A (a sliding-window shape) and problem B (a top-k-via-heap shape) are original problems written for this topic, not reproduced from any specific problem bank, because major competitive-programming platforms license their problem text restrictively. — this topic's own `SOURCES.md`.
5. The sliding window's optimised solution agrees with its brute-force oracle on 500 generated trials; the top-k heap's optimised solution agrees with its brute-force oracle on another 500. — measured in this topic's own `examples.py`.
6. On a fixed, seeded 3,000-element array, the brute-force solution to problem A takes 134,817 inner-loop steps against the sliding window's 5,952. On a fixed, seeded 10,000-element array, only 82 elements ever touch problem B's size-10 heap. — measured in this topic's own `examples.py`.
7. A near-miss variant of problem A (negative numbers allowed, a sum budget) does not have the monotonic-window property a sliding window needs — demonstrated directly: a window's running sum can rise back above a smaller window's sum as it grows. — measured in this topic's own `examples.py`.
8. Chapter 36 topics 113, 114 and 116 (complexity budgeting from constraints; choosing the structure for the operation mix; recognizing reductions to known problems) already built the pattern catalogue and recognition procedure this topic times a candidate against. — this topic's own registry cross-reference, read directly.

## Bridge / handoff / concept ledger

- **Bridge:** word for word, topic 127's handoff (quoted in `CHAPTER.md`).
- **Handoff:** closes the domain — `CHAPTER.md`'s planned closing text, quoted verbatim, no next topic.
- **Introduces:** `interview-problem-loop`, `spaced-repetition-pattern-drill`, `brute-force-as-oracle-under-time`.
- **Uses:** `pattern-catalogue`, `recognition-procedure`, `near-miss-pattern`, `constraint-budget`, `signal-word-recognition`, `structure-dispatch-table` (Chapter 36, topics 113/114/116), `loop-invariant`, `edge-case-checklist`, `failure-mode-catalog` (topic 126), `brute-force-oracle` (topic 127), `from-scratch-build-discipline` (topic 125).

## Final step titles (locked)

1. A candidate is handed a problem, a blank editor and forty-five minutes — and starts typing in the first thirty seconds.
2. The problem as given is a little ambiguous, on purpose — the first step is asking what it actually means.
3. The brute force is too slow to submit — and stated anyway, out loud, before any optimisation.
4. The structural fact — once a window holds a duplicate, no larger window starting there is valid either — is exactly what a sliding window needs.
5. The chosen structure is written to the same standard as the last two chapters: a stated invariant first, not patched in after a bug appears.
6. The same edge-case habit from last chapter, now performed from memory, out loud, with no generator running.
7. A second, unrelated problem, same five steps, same clock — and a missed pattern gets a schedule, not an immediate redo.
8. Built once, argued correct, tested by machine, and now delivered under a clock — thirty-eight chapters end here, not thirty-nine.

## Changes from the chapter plan

`CHAPTER.md` asks for "a public, licence-checked source of practice problems" — resolved by writing two original problems using generic, decades-old pattern shapes rather than reproducing any specific platform's problem text (recorded in `SOURCES.md`). The "real timings" CHAPTER.md asks for in the practice log are recorded as deterministic, seeded step/operation counts rather than wall-clock milliseconds, matching the house style already used in topics 125–127 (a measured, reproducible number, not an unstable one) rather than fabricating human timing data this session cannot honestly produce.

`CHAPTER.md`'s visual idea asks for a single five-segment timer bar (clarify, brute force, pattern, code, test) running throughout the whole reel. The built reel instead gives each of those five sub-steps its own reel step (steps 2–6), with the timer-race idea realised directly only in step 1's two-bar comparison. This keeps each sub-step's own content legible at reel scale, rather than compressing all five into one running bar with little room for each one's own point; found during content review (self-review) when `pre-notes.md` was caught claiming a "five-segment timer this topic's reel runs throughout" that the shipped reel does not have — `pre-notes.md` fixed to describe what is actually there.

## Progress

Research, expert list, SOURCES.md, examples.py (verified) and this outline done. Next: FACT-CHECK.md, the full coverage.json, then build.
