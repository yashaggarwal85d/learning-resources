## Anki Docs — "What spaced repetition algorithm does Anki use?"

URL: https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm
Version: fetched 2026-12-12, Anki Docs, as currently published (describes Anki 23.10+ and FSRS)

> FSRS aims to learn your memory patterns and schedule reviews more efficiently than SM-2. FSRS is based on the "Three Component Model of Memory". The model asserts that three variables are sufficient to describe the status of a unitary memory in a human brain.

> Stability (S): The time, in days, required for R to decrease from 100% to 90%. For example, S = 365 means that an entire year will pass before the probability of recalling a particular card drops to 90%.

### Contents (item by item, this topic's scope)

- The DSR model (Difficulty, Stability, Retrievability) that FSRS schedules reviews around, and the fact that stability is measured in days until recall probability falls to 90%. Used to state this topic's spaced-repetition schedule concretely (a missed pattern's stability is low at first, so its next review is close; a growing interval raises it) rather than inventing a schedule from memory.
- FSRS targets a specific retention value and requires fewer total reviews than a fixed schedule to hit the same retention. Used to frame why a growing-interval schedule, not immediate re-drilling, is the stated recommendation for a missed pattern.

### Red team note on this source

Anki's FSRS schedules flashcard recall, not algorithm-pattern recognition; this topic borrows the DSR model's shape (an item's own difficulty and stability, not a one-size schedule) as the general principle, and states its own concrete schedule (one day, then three days, then a week) as a simple, explainable fixed-interval instance of the same idea, not a claim that FSRS itself was run on pattern data.

## Wikipedia — "Spaced repetition"

URL: https://en.wikipedia.org/wiki/Spaced_repetition
Version: fetched 2026-12-12

> Spaced repetition is an evidence-based learning technique that is usually performed with flashcards. Newly introduced and more difficult flashcards are shown more frequently, while older and less difficult flashcards are shown less frequently in order to exploit the psychological spacing effect. The use of spaced repetition has been proven to increase the rate of learning.

> Spaced repetition is a method where the subject is asked to remember a certain fact with the time intervals increasing each time the fact is presented or said. If the subject is able to recall the information correctly the time is doubled to further help them keep the information fresh in their mind to recall in the future.

### Contents (item by item, this topic's scope)

- The spacing effect itself (reviewing after a growing interval beats reviewing immediately, for recall) is the direct justification for the reel's claim that immediate re-drilling of a missed pattern is weaker than spacing it out.
- The "double the interval on success" shape, used as one concrete, citable version of a growing schedule, distinct from FSRS's own machine-learned intervals.

### Red team note on this source

Wikipedia's own examples are about flashcard-style factual recall, not multi-step problem-solving skill; this topic treats "recognising a pattern" as the unit being spaced, which is an extension of the cited principle to a skill rather than a fact, and this topic's own practice log (in `examples.py`) is what actually demonstrates the extension, not the source itself.

Not a fetched source, but self-authored for this topic: the two worked practice problems. `CHAPTER.md` asks for "a public, licence-checked source of practice problems." Checked at research time: the well-known competitive-programming problem banks (LeetCode, HackerRank, Codeforces's own problem stock) publish their specific problem statements under restrictive, platform-specific terms, not a licence that permits reproduction here. The underlying problem *shapes* this topic needs (a sliding-window substring problem; a top-k-via-heap problem) are generic, decades-old textbook patterns with no single owner — the same shapes topic 116 catalogues by name, not by citing one platform's wording. Both worked problems in this topic's `examples.py` are therefore original statements of these generic shapes, written for this topic, not reproduced or adapted from any specific platform's problem text.

Not a fetched source, but the primary one for this topic's catalogue and recognition test: `recognizing-reductions-known-problems/examples.py` and `complexity-budgeting-from-constraints`/`choosing-structure-operation-mix`'s own registry entries (Chapter 36, topics 113, 114, 116) — the pattern names, ids and recognition tests this topic times a candidate against are the ones already built there, read directly, not re-invented.
