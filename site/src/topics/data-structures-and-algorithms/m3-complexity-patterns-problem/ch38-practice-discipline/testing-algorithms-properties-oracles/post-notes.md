<section data-section="outcomes">

## Outcomes

By the end of this reel you can write a property-based test with a generator and an oracle for a given structure, and read a shrunk failing case; run a differential test between a from-scratch structure and its standard-library counterpart (or a brute-force oracle) on a random operation sequence, and identify the first disagreeing operation; and explain the difference between a property test, a differential test and a fuzzer, and say which of the three would have caught a given bug.

</section>

<section data-section="internals">

## Into the internals

Hypothesis's shrinking is a delta-debugging search: once a generated input makes a test fail, the library doesn't keep the first failure it found — it repeatedly tries smaller variants (fewer operations, smaller values, shorter lists) that still fail, converging on a locally minimal failing case and reporting that instead. This is why a random sequence of dozens of hash-map operations is reported as the same four every time: `insert(8,0)`, `insert(0,0)`, `delete(8)`, `lookup(0)`. A differential test on a stateful structure (a hash map, not a pure function like `sorted`) needs to check after every operation, not just the final state, because an earlier operation's bug can be papered over by a later one that happens to restore agreement by coincidence — checking only the end would have reported no disagreement on exactly such a sequence.

</section>

<section data-section="lab">

## In the lab

Measured directly on Python 3.13.18 with Hypothesis 6.173.2 (`examples.py`, this topic): quickselect against `sorted(arr)[k]` agrees on all 300 generated arrays, including duplicate-heavy ones. The binary heap's pop order and the B-tree's `range_query` each agree with their brute-force oracle on 500 generated cases. The hash map agrees with `dict` on 500 generated operation sequences using uniform-random keys — but with keys drawn only from multiples of 8, so they land in the same initial bucket, the identical test over another 500 sequences finds a real, reproducible bug: `delete` clears a slot back to empty instead of leaving a marker, so the probe loop for a key inserted afterward into the same bucket stops too soon and reports it missing. Hypothesis shrinks every failing sequence to the same minimal four operations. Fixed with a tombstone distinct from empty, threaded through `insert`, `lookup` and `delete`, the identical adversarial generator re-run for 1,000 examples finds nothing.

</section>

<section data-section="production">

## In production

Differential testing a new implementation against an old, trusted one is how teams replace a storage engine or a cache layer without a regression: run both side by side against the same real traffic (shadow traffic) and alert on any disagreement, rather than trusting a migration's own test suite alone. Fuzzing as a continuous process, rather than a one-off run, is how projects like Google's OSS-Fuzz keep finding new crashes in widely used open-source libraries for years after their initial release — a fuzzer's job never really finishes, because new code paths keep appearing. Property-based testing has its deepest industrial roots in Erlang and Haskell systems, where QuickCheck (the tool that popularized the idea) is used to test telecom switches and compilers against stated properties rather than hand-picked examples.

</section>

<section data-section="frontier">

## At the frontier

A plain fuzzer mutates inputs blindly; a coverage-guided fuzzer (the AFL family) instruments the program so it can tell which mutations reach code the corpus hasn't exercised yet, and keeps those mutations to build on — finding deeper bugs far faster than random mutation alone. Rust Systems Engineering's own chapter on fuzzing and sanitizers (Chapter 42) picks this up for a language where the payoff is different again: memory-safety bugs a type system can't rule out at compile time.

</section>

<section data-section="next">

## Where this goes next

Four chapters' worth of practice sits behind every structure in this course now: build it once correctly, argue why it is right, and test it in ways the argument does not reach. None of that is available in an interview room or an incident channel, where the clock is the constraint and there is no time to write a generator. What is left is compressing the same discipline into minutes and saying it out loud while you do it: state the brute force first, recognise the pattern, code, and test aloud from the same edge-case habit, now by memory instead of by a harness. Timed problem-solving and interview communication, next — the last topic of this course.

</section>
