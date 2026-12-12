<section data-section="outcomes">

## Outcomes

By the end of this reel you can run the five-step loop (clarify, brute force, pattern, code, test aloud) on an unseen problem inside a stated time budget, narrating each step; match a new problem to a pattern category using its recognition test, and say what near-miss it is not; and state a concrete spaced-repetition schedule for a missed pattern and explain why immediate re-drilling is weaker than spacing it out. The six structures built, argued and tested over the last three topics are not the subject of this drill — the drill is pattern recognition and delivery speed on new problems, with those structures serving only as the toolbox it draws on.

</section>

<section data-section="internals">

## Into the internals

FSRS schedules reviews around a memory state with three values: Difficulty, Stability and Retrievability. Stability is defined precisely — the number of days required for retrievability to fall from 100% to 90% — which is why "review again sooner" and "review again later" are not vague instructions but a number FSRS computes per item from a learner's own review history. A fixed 1-day/3-day/7-day schedule is a simpler, non-adaptive instance of the same growing-interval shape: it doesn't learn a per-pattern difficulty the way FSRS does, but it still respects the core principle a fixed immediate-repeat schedule violates, that the gap before a review should grow, not stay constant or shrink.

</section>

<section data-section="lab">

## In the lab

Measured directly on Python 3.13.18 (`examples.py`, this topic): on a fixed, seeded 3,000-element array, the brute-force solution to the "longest run of distinct elements" problem takes 134,817 inner-loop steps; the sliding-window solution takes 5,952. Both solutions agree on 500 separately generated random trials — 0 disagreements. A near-miss variant of the same problem (negative numbers allowed, a sum budget instead of distinctness) was checked directly: the window `[1,1]` sums to −100, and growing it to `[1,2]` raises the sum to −95 — a rise, not a fall, which is exactly the non-monotonic behaviour that breaks a sliding window's shrink-from-the-left logic. On the second problem, "k largest elements," a fixed, seeded 10,000-element array was checked against a size-10 min-heap: only 82 of the 10,000 elements ever caused a heap push or replace, and the heap's answer agreed with a full sort on another 500 random trials.

</section>

<section data-section="production">

## In production

Real interview loops at companies that take this seriously score clarifying questions and communication explicitly, not only a working solution at the end — a candidate who writes correct code silently and a candidate who narrates the same five steps out loud are not scored identically, because the second candidate has demonstrated a skill the first one may or may not have. One honest caveat: memorising a large bank of specific solved problems defeats the purpose of the four chapters this course just spent building the underlying discipline — recognising an unfamiliar problem's pattern is the actual skill being tested, and it transfers to problems the candidate has never seen, which memorised solutions do not.

</section>

<section data-section="frontier">

## At the frontier

A fixed 1-day/3-day/7-day schedule treats every missed pattern the same. FSRS's own approach — learning each item's individual difficulty and stability from a learner's actual review history via machine learning, rather than applying one schedule to everything — is the adaptive version of the same growing-interval principle, and it is what a serious long-term practice tool (rather than a simple drill log) would use instead.

</section>

<section data-section="next">

## Where this goes next

That is the course: structures that hold data the way an operation needs it, algorithms that move through them with a proven bound, the judgement to tell which applies from a few numbers in a sentence, the discipline to build one correctly and prove it before testing it, and the composure to do all of it again from scratch in the time a conversation allows. The structures do not stop here — Data Engineering spends them inside real warehouses and streams, and Rust Systems Engineering builds them again under a stricter language with no garbage collector to hide behind — but the course that taught them as themselves ends on this reel.

</section>
