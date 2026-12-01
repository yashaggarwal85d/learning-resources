# OUTLINE — dsa.kmp-prefix-function

## Learning outcomes

1. Compute the prefix function array for a short string, by hand and by code, and state the definition precisely (longest proper prefix of each prefix that is also its suffix).
2. State and justify why the prefix function can only rise by one step at a time, and why that's what makes the O(n) computation algorithm correct, not merely fast.
3. Trace KMP's search phase, including a fallback that jumps the pattern pointer back by more than one position, and state precisely why the text pointer itself never moves backward.
4. Use the prefix function's final value to find a string's shortest period, and explain why that period is only a valid whole-copies compression when it divides the string's length.

## Reel — 8 steps

### Step 1 — Hook
**Title:** "A naive scan throws out everything it already learned after every mismatch."
**fig:** `NaiveRestartHook`
**Visual:** text "aaaaaaab" and pattern "aaaab" aligned; a naive scan matches 4 characters ("aaaa"), mismatches (pattern wants 'b', text has 'a'), then restarts the pattern from its very first character at the very next text position — re-matching the same 4 characters again before mismatching a second time.
**Moves:** `Draw` the first attempt's 4 green-lit matched cells, mismatch flash, then a naive restart one position over, visibly re-lighting the same 4 cells a second time.
**Final frame:** a counter showing the naive scan has already re-compared 4 characters it didn't need to.
**Caption:** the pattern "aaaab" already told you something about itself before the mismatch ever happened — the naive scan just isn't using it.

*(Corrected from an earlier draft pair that didn't actually reproduce this number — see FACT-CHECK.md / examples.py's `naive_match_count`.)*

### Step 2 — Predict (within first 4 steps)
**Title:** "After matching 'ababa' then failing, which text positions could the next match possibly start at?"
**fig:** `WhereCanRestartPredict`
**predict options:**
- "Any position from the mismatch point onward — nothing is ruled out" (tempting: feels maximally safe)
- "Only positions where the pattern's own prefix lines up with what you already matched" (correct)
- "The very next position, always, no matter what" (the naive scan's actual assumption)
- "No position — you must re-scan from the original start"
**explain:** The 5 matched characters, "ababa", are themselves a fixed string. A new match starting inside that block can only begin where a *prefix* of the pattern coincides with a *suffix* of what's already matched — and the pattern's own structure (not the text) fully determines where those coincidences are. That's exactly what the prefix function will record.
**Visual:** the matched block "ababa" with its own internal prefix-suffix overlaps highlighted (the "aba" at the start lining up with the "aba" at the end).

### Step 3 — Prefix function, defined and traced (no takeaway: the "from" step)
**Title:** "The prefix function: the longest prefix of the pattern that's also a suffix, at every position."
**fig:** `PrefixFunctionTrace`
**Visual:** pattern "abcabcd" (the source's own worked example) traced position by position, each cell showing its π value as it's computed: [0,0,0,1,2,3,0].
**Moves:** `Decode` each π value appearing in sequence under its position; a highlighted overlap bracket shown under the matching prefix/suffix pair whenever π[i] > 0 (e.g. at i=5, "abc" at the start lines up with "abc" ending at position 5).
**Final frame:** the complete array [0,0,0,1,2,3,0] sitting under the pattern.
**Caption:** π[i] is a fact about the pattern alone — it never looks at the text.

### Step 4 — Takeaway + predict: the increase-by-one lemma
**Title:** "Can the prefix function ever jump up by more than one from one position to the next?"
**fig:** `IncreaseLemmaPredict`
**takeaway:** "The prefix function can only rise by one step at a time — that's what makes computing it in O(n) possible."
**predict options:**
- "Yes — it can jump by any amount if the pattern happens to repeat"
- "No — it rises by at most one each step, though it can drop by any amount" (correct)
- "No — it always equals the previous value plus one"
- "It resets to 0 after every step"
**explain:** If π[i+1] were more than one bigger than π[i], the matched suffix ending at i+1 (with its last character removed) would be a *longer* valid match ending at i than π[i] itself — contradicting that π[i] was already the longest one. Dropping is unrestricted (π can fall from 3 straight to 0, as it does from position 5 to 6 in step 3's own trace), but rising is capped at +1.
**Visual:** step 3's same array [0,0,0,1,2,3,0] with each step's change annotated: +0,+0,+1,+1,+1 on the rises, a −3 drop at the end — visually confirming every rise is exactly +1 while the one drop is unrestricted.

### Step 5 — Takeaway: the search phase, text pointer never moves backward
**Title:** "Search text 'abababaca' for pattern 'ababaca': one fallback skips the pattern pointer back by two."
**fig:** `KmpSearchTrace`
**Visual:** text and pattern aligned; the pattern pointer climbs 1,2,3,4,5 matching "ababa", mismatches at text position 5 ('b' vs pattern's 'c'), falls back using π[4]=3 directly to pattern position 3 (a jump of 2, not 1), resumes matching, and completes a full match starting at text position 2.
**Moves:** `Reticle` tracking the pattern pointer's position across the whole trace; a visible fallback arrow jumping from position 5 to position 3 at the mismatch; final match highlighted in cherry.
**takeaway:** "The text pointer only moves forward; the fallback moves the pattern pointer backward instead — the text is never re-read."
**Caption:** every character of the text is looked at a bounded number of times, no matter how the fallback jumps around inside the pattern.

### Step 6 — Takeaway: border, period, and compression
**Title:** "k = n − π[n−1]: 'abcabcabc' compresses to 'abc'; 'abcabca' doesn't compress at all."
**fig:** `BorderPeriodCompression`
**Visual:** two strings side by side: "abcabcabc" (n=9, π[n-1]=6, k=3, 3 divides 9 → compresses to "abc") and "abcabca" (n=7, π[n-1]=4, k=3, 3 does not divide 7 → no compression, answer is the whole string).
**Moves:** `Eq` assembling k = n − π[n−1] for each string; a divides-check animation (3 | 9 ✓ vs 3 ∤ 7 ✗) landing on the two different outcomes.
**takeaway:** "The prefix function's last value gives a string's shortest period in one subtraction — but only a period that divides the length means the string actually compresses."
**Caption:** a border (prefix that's also a suffix) and a period (how far a repeating pattern has to shift to line up with itself) are the same fact about a string, read in two directions.

### Step 7 — Why the total work is O(n): the amortized argument
**Title:** "Every fallback is paid for by an earlier match — so the total work across the whole scan is O(n)."
**fig:** `AmortizedPointerBudget`
**Visual:** the step-5 trace's pattern-pointer value over time as a single rising-and-falling line (a "potential"): it rises by exactly 1 on every character match, and any fallback can only spend potential that an earlier match already banked.
**Moves:** `Plot` the pointer value across all 10 text positions as a line; shaded area under the rises vs. the falls, visually equal.
**Caption:** this is the same style of argument as the potential method (Chapter 1) — bound the total cost by bounding how much "credit" the structure can ever bank.

### Step 8 — Recap
**Title:** "One array, two jobs: never re-reading the text, and reading a string's own repetition."
**fig:** `Recap`
**Visual:** three labelled lines: the prefix function itself (a fact about the pattern), the search phase that reuses it to never backtrack the text, and the border/period reading of the same array — with a line forward to the next topic's different approach to the same search problem.

## Engagement arc

- Hook: step 1 (the naive scan visibly wasting work it could reuse).
- Predicts: step 2 (where a new match could start) and step 4 (the increase-by-one lemma) — both in the first half.
- Takeaways: steps 4, 5, 6 (never step 3, the reel test's "from" step — QUALITY.md #64/#59).
- Surprising number: the prefix function can fall by an arbitrary amount in one step (3 straight to 0 in the step-3 example) but can never rise by more than 1 — an asymmetry that's easy to miss and is exactly what the O(n) algorithm depends on.
- Recap: step 8, naming both uses of the one array and bridging to Rabin–Karp's different approach.

## Narrator's line of thought, per step

1. Names the actual waste in the naive scan concretely (4 characters re-compared) rather than asserting "it's slow" abstractly.
2. Poses the real constraint before revealing the mechanism: what a new match's start position is *forced* to satisfy, given what's already been confirmed.
3. Walks the prefix function as a fact purely about the pattern — emphasizes it never once looks at the text, which is the whole reason it can be precomputed.
4. Turns the lemma adversarial: why would someone assume it could jump arbitrarily, and what exactly breaks if it did.
5. Makes the "text pointer never moves backward" claim concrete with a real jump of more than one position, not just a jump of exactly one (which could be mistaken for the naive algorithm's own behavior).
6. Treats border and period as the same underlying fact read two ways, rather than two separate things to memorize — and insists on checking divisibility, not just computing k.
7. Connects explicitly to the potential method by name, since the amortized argument style is one the learner has already seen applied to a different structure.
8. Recaps by naming both of the one array's jobs plainly, and names what's different about the next topic's whole approach (hashing instead of structure).

## Post-notes headings (Deep dive)

- **Outcomes** — the four learning outcomes above, restated for after-the-reel review.
- **Internals** — historical attribution (Morris/Pratt 1970, Knuth independently, joint 1977 publication, Matiyasevich's independent 1969 algorithm); the failure-link table as a finite automaton (states = prefix-function values) and what that buys beyond a single search (counting prefix occurrences, matching against an implicitly-defined string); the potential-method-style proof of the O(n) total-work bound, spelled out in full (not just sketched, as in the reel).
- **Lab** — run examples.py: the O(n) prefix-function algorithm cross-checked against the O(n³) brute-force definition on random strings; the full KMP search cross-checked against Python's own substring search (`str.find` in a loop, or `re.finditer`) on random text/pattern pairs, including patterns with internal repetition designed to trigger multi-level fallbacks; the shortest-period formula cross-checked against brute-force period testing.
- **Production** — where KMP's guarantee matters in practice: streaming search (the pattern's table is reusable across arbitrarily large text read incrementally, since the text pointer never needs to revisit anything); where it doesn't win in practice (`memmem`/`strstr` implementations in real libraries mostly use something closer to Two-Way or SIMD-accelerated scanning instead, because KMP's worst-case guarantee rarely matters against typical text and those approaches have better average-case constants — named here as a fact about real engineering, deferred in full since this chapter's Boyer–Moore/Two-Way topic is marked skipped).
- **Where this goes next** — the handoff to Rabin–Karp: a completely different way to answer the same question.

## Examples to execute (examples.py)

- `prefix_function_brute(s)`: the O(n³) definition-following implementation; cross-check against the O(n) version on the two source-worked examples ("abcabcd" → [0,0,0,1,2,3,0], "aabaaab" → [0,1,0,1,2,2,3]) and on random strings.
- `prefix_function(s)`: the O(n) algorithm; assert it matches the brute-force version on every test string, and assert the increase-by-one property holds across every adjacent pair of its output.
- `kmp_search(text, pattern)`: full search returning all match start positions; assert it finds the exact occurrence(s) a brute-force search finds, on both the step-5 worked example (text "abababaca", pattern "ababaca" → occurrence at index 2) and on random text/pattern pairs; assert it reproduces the step-5 fallback event (at text index 5, pattern pointer falls from 5 to 3).
- Period/compression: assert `len("abcabcabc") - prefix_function("abcabcabc")[-1] == 3` and `9 % 3 == 0`; assert `len("abcabca") - prefix_function("abcabca")[-1] == 3` and `7 % 3 != 0` (no compression).
- Cross-check `kmp_search` against Python's built-in substring search (`str.find` looped, or the `re` module) on a spread of random text/pattern pairs, confirming identical occurrence sets.

## Bridge (from topic 89's handoff, verbatim)

"Counting and locating bits inside one machine word is as far as a single word goes. The next chapter moves to a much longer sequence — text — and asks the analogous question at that scale: not where a bit is inside a word, but where a pattern is inside a string."

## Handoff (to topic 91, `dsa.rabin-karp-rolling-hashes`, per CHAPTER.md)

KMP's failure links give an exact, deterministic answer with a hard worst-case guarantee, built entirely from the pattern's own internal structure. The next topic throws that structural insight away on purpose, in exchange for a different kind of flexibility.

## Concept ledger

- `introduces`: `kmp-prefix-function`, `string-border-period`, `failure-link-no-backtrack`.
- `uses`: `potential-method` (Chapter 1, already live — named, not re-taught).

## Claims list (source for each)

1. The prefix function π[i] is the length of the longest proper prefix of s[0..i] that's also a suffix. — cp-algorithms-prefix-function.txt.
2. Worked examples: "abcabcd" → [0,0,0,1,2,3,0]; "aabaaab" → [0,1,0,1,2,2,3]. — cp-algorithms-prefix-function.txt.
3. The prefix function rises by at most 1 from one position to the next. — cp-algorithms-prefix-function.txt.
4. The O(n) algorithm: j starts at π[i-1], falls back via j = π[j-1] on mismatch, extends by 1 on match. — cp-algorithms-prefix-function.txt.
5. KMP's search phase: on a mismatch, the text pointer stays put and the pattern pointer rolls back. — wiki-kmp.txt.
6. Overall KMP complexity is O(n + k). — wiki-kmp.txt.
7. Shortest period k = n - π[n-1]; k is a valid compression length iff k divides n. — cp-algorithms-prefix-function.txt.
8. Historical attribution: Morris/Pratt 1970 technical report, Knuth's independent discovery, joint 1977 publication, Matiyasevich's independent 1969 algorithm (first linear-time string matching). — wiki-kmp.txt.
9. The prefix-function table can be built into a finite-state automaton for use beyond single-pattern search. — cp-algorithms-prefix-function.txt (automaton construction section).

## Progress

Research (SOURCES.md, 13/13 quotes verified), expert list (coverage.json, 10 items), and content plan (this file) written. Next: fact-check (section 5), then finalize coverage.json's syllabus/sources maps once reel.tsx exists.
