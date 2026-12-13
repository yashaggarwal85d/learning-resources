<section data-section="outcomes">

## Outcomes

By the end of this reel you can build a Count-Min sketch and compute its (ε, δ) parameters from a desired error bound; state and justify why Count-Min never under-counts while CountSketch's median-of-signed-estimates can occasionally go either way, with a tighter ℓ₂-style guarantee on typical data; and explain, from the structures' own linearity, why a hashed sketch supports decrements where Misra–Gries and SpaceSaving (topic 99's identity-indexed, no-hashing structures) cannot.

</section>

<section data-section="internals">

## Into the internals

Both sketches depend on their row hash functions actually behaving like a pairwise-independent family — topic 98's `pairwise-independent-hashing` assumption, used here rather than re-taught. In practice, the number of rows d is kept small (Cormode's own encyclopedia entry notes it is "often less than 10"), because d is the only cost that scales the per-update time (each update touches exactly d cells, in O(d) total), while the width w is the knob that actually buys accuracy. This is the opposite trade-off from a plain hash table: making the structure "more accurate" here means making it wider, not deeper.

</section>

<section data-section="lab">

## In the lab

`examples.py` runs Count-Min and CountSketch on the chapter's shared skewed stream (200 URLs, Zipf-like weights, 10,000 events), sized for ε = 0.02, δ = 0.05 (giving w = 136, d = 3): Count-Min's worst-case bound is εN = 200, but the measured maximum over-error is only 88, and every single estimate is confirmed never below the truth. CountSketch, on the exact same sketch dimensions and stream, shows genuinely two-sided error (both over- and under-estimates occur) with a measured maximum absolute error of 275 — worse than Count-Min's on this particular run, which is the honest, measured result, not a claim that CountSketch is always better: the two structures make different kinds of guarantees (ℓ₁ vs ℓ₂-tied), not strictly ordered ones. Conservative update, run on the same Count-Min sketch, cuts the measured over-error from 88 to 50 while an explicit check confirms the one-sided bound still holds for every item. A small hand-built turnstile example inserts 5 into one item's estimate and then removes exactly 5, confirming the estimate returns to precisely its pre-insert value — an operation topic 99's identity-indexed structures have no equivalent of. Try it yourself: lower d to 1 and watch the one-sided bound still hold (a single row is still a valid, if looser, upper bound) while the probability of a large error rises sharply.

</section>

<section data-section="production">

## In production

Redis ships a Count-Min sketch as part of its probabilistic data types (the `CMS` commands in RedisBloom / Redis Stack), and its own documentation parameterizes it exactly the way this topic's theorem does: an error rate and a certainty/probability, with the same honest caveat the theorem implies — a count near the error floor should be treated as noise, not a precise frequency. This is the same chapter's first turnstile-capable structure put to real, production use: anywhere a frequency estimate over a high-volume stream is worth more than its exact cost in memory.

</section>

<section data-section="frontier">

## At the frontier

Beyond the classical Count-Min and CountSketch, later work designs sketches that adapt their counter resolution to the data (Count-Min-Log, trading a small amount of accuracy for smaller counters) and sketches learned from a workload's own distribution rather than assuming nothing about it. Neither is built here; both are named so a reader knows this reel's two structures are a foundation, not the end of the line.

</section>

<section data-section="questions">

## Questions worth sitting with

- Step 3 showed every cell an item hashes to is at least its true count. Does that same argument say anything about how *tight* a single cell's over-estimate is, or only that it's never an under-estimate?
- CountSketch's variance bound (step 7) is tied to the sum of squares of colliding items' counts, not their sum. On a stream where one item is far larger than all others combined, which bound — Count-Min's ℓ₁ or CountSketch's ℓ₂-tied one — would you expect to be tighter, and why?
- Conservative update only works for insertion-only streams. If you needed turnstile support *and* wanted conservative update's smaller error, what would have to change about the rule itself, not just when it's applied?

</section>

<section data-section="next">

## Where this goes next

Count-Min and CountSketch answer "how often" for any item, with and without decrements, by hashing into counters. The next question is different in kind, not degree: not how often does an item occur, but how many distinct items occurred at all — and the trick that answers it does not count anything, it watches how unlikely a hash value's pattern of bits is. From Flajolet–Martin to HyperLogLog, next.

</section>
