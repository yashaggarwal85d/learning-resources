## Russ Cox — "Regular Expression Matching Can Be Simple And Fast"

URL: https://swtch.com/~rsc/regexp/regexp1.html
Version: fetched 2026-12-11, the article as published (no dated revision marker on the page itself; cites Perl/PCRE/Python benchmarks run by the author)

> This backtracking approach has a simple recursive implementation but can read the input string many times before succeeding. If the string does not match, the machine must try all possible execution paths before giving up. The NFA tried only two different paths in the example, but in the worst case, there can be exponentially many possible execution paths, leading to very slow run times.

> A more efficient but more complicated way to simulate perfect guessing is to guess both options simultaneously. In this approach, the simulation allows the machine to be in multiple states at once. To process each letter, it advances all the states along all the arrows that match the letter.

> In the worst case, the NFA might be in every state at each step, but this results in at worst a constant amount of work independent of the length of the string, so arbitrarily large input strings can be processed in linear time. This is a dramatic improvement over the exponential time required by the backtracking approach.

> Backtracking regular expression implementations implement the zero-or-one ? by first trying one and then zero. There are n such choices to make, a total of 2n possibilities. Only the very last possibility—choosing zero for all the ?—will lead to a match. The backtracking approach thus requires O(2n) time, so it will not scale much beyond n=25.

> In contrast, Thompson's algorithm maintains state lists of length approximately n and processes the string, also of length n, for a total of O(n2) time. (The run time is superlinear, because we are not keeping the regular expression constant as the input grows. For a regular expression of length m run on text of length n, the Thompson NFA requires O(mn) time.)

> Recall that DFAs are more efficient to execute than NFAs, because DFAs are only ever in one state at a time: they never have a choice of multiple next states. Any NFA can be converted into an equivalent DFA in which each DFA state corresponds to a list of NFA states.

> In a sense, Thompson's NFA simulation is executing the equivalent DFA: each List corresponds to some DFA state, and the step function is computing, given a list and a next character, the next DFA state to enter. Thompson's algorithm simulates the DFA by reconstructing each DFA state as it is needed. Rather than throw away this work after each step, we could cache the Lists in spare memory, avoiding the cost of repeating the computation in the future and essentially computing the equivalent DFA as it is needed.

> The DStates correspond to DFA states, but the DFA is only built as needed: if a DFA state has not been encountered during the search, it does not yet exist in the cache. An alternative would be to compute the entire DFA at once. Doing so would make match a little faster by removing the conditional branch, but at the cost of increased startup time and memory use.

> One might also worry about bounding the amount of memory used by the on-the-fly DFA construction. Since the DStates are only a cache of the step function, the implementation of dstate could choose to throw away the entire DFA so far if the cache grew too large.

> By the Eighth Edition (1985), egrep computed the DFA on the fly,

### Contents (item by item, this topic's scope)

- The backtracking-vs-multi-state-simulation contrast (quoted twice above), used directly for the topic's central claim: backtracking explores paths one at a time and can revisit the same input repeatedly; Thompson's simulation tracks the *set* of reachable NFA states and reads each input character exactly once.
- The `a?^n a^n` pattern-family argument (quoted above), reproduced exactly in `examples.py` as the topic's own small, fully-traceable ReDoS/complexity example: O(2^n) for a backtracking engine, O(mn) for Thompson NFA simulation on the same family.
- The lazy ("on-the-fly") DFA construction passage (quoted three times above: the caching idea, what "only built as needed" means, and the memory-bound caveat), used directly for the lazy-DFA-construction syllabus clause; the egrep historical note (1985, computed the DFA on the fly) used once in post-notes as a real, named, dated system that did this.
- The "DFAs are only ever in one state at a time" sentence, used for the NFA-vs-DFA contrast the lazy-construction section depends on.

### Red team

1. **Is "O(mn) for the Thompson NFA" the same bound as "linear in the input, for a fixed pattern"?** The source's own parenthetical makes this explicit ("we are not keeping the regular expression constant as the input grows... For a regular expression of length m run on text of length n, the Thompson NFA requires O(mn) time") — this topic states both forms and is careful never to call the general O(mn) bound "O(n)" without naming m as held fixed, matching the source's own framing exactly.
2. **The article's own benchmark numbers (not quoted above) are implementation- and era-specific** (a specific C program against specific Perl/PCRE versions on specific 2007-era hardware) and are not reproduced as claims; this topic's own complexity comparison runs its own small Python NFA-simulation and backtracking implementations in `examples.py` and reports its own measured counts, not the article's wall-clock numbers.

## Russ Cox — "Regular Expression Matching: the Virtual Machine Approach"

URL: https://swtch.com/~rsc/regexp/regexp2.html
Version: fetched 2026-12-11, the article as published

> R. McNaughton and H. Yamada and Ken Thompson are commonly credited with giving the first constructions to convert regular expressions into NFAs, even though neither paper mentions the then-nascent concept of an NFA.

### Contents (item by item, this topic's scope)

- The historical-attribution note (McNaughton/Yamada and Thompson both credited with the first regex-to-NFA constructions, though neither paper used the term "NFA"), used once in post-notes' frontier section as a historical aside, not as a claim this topic's own explanation depends on; this topic's second source on the same author's own second article in the series does not contribute additional load-bearing claims beyond what regexp1 already covers for this topic's narrower scope (regexp2 is mainly about a bytecode VM implementation strategy, which this topic does not build).

## Google — RE2 README (GitHub, `google/re2`, `main` branch)

URL: https://raw.githubusercontent.com/google/re2/main/README.md
Version: fetched 2026-12-11, `main` branch HEAD at fetch time

> RE2 was designed and implemented with an explicit goal of being able to handle regular expressions from untrusted users without risk. One of its primary guarantees is that the match time is linear in the length of the input string.

> In a sense, RE2 is pessimistic where a backtracking engine is optimistic: A backtracking engine tests each alternative sequentially, making it fast when the first alternative is common. By contrast RE2 evaluates all alternatives in parallel, avoiding the performance penalty for the last alternative, at the cost of some overhead. This pessimism is what makes RE2 secure.

> As a matter of principle, RE2 does not support constructs for which only backtracking solutions are known to exist. Thus, backreferences and look-around assertions are not supported.

> do not share code with RE2, but they follow the same principles, accept the same syntax, and provide the same efficiency guarantees.

### Contents (item by item, this topic's scope)

- The "linear in the length of the input" guarantee, quoted directly, used for the topic's "linear-time engines" syllabus clause, naming RE2 specifically (not inferred from the Thompson-NFA sources alone — this is the engine's own stated guarantee).
- "RE2 is pessimistic where a backtracking engine is optimistic," quoted directly, used as the topic's own one-sentence framing of the two families' real trade-off (evaluate every live alternative in parallel vs. try one alternative at a time and hope it is the common case).
- The explicit "no backreferences, no look-around" sentence, quoted directly, used for the "what capability a linear-time engine gives up" outcome; this is RE2's own stated design principle, not this topic's inference.
- The Go/Rust-share-the-same-principles sentence, quoted directly, used to justify naming "Rust regex" in the same breath as RE2 for the syllabus's "linear-time engines (RE2, Rust regex)" clause without independently fetching the Rust crate's own equivalent guarantee claim for every sentence (the Rust `regex` crate's own docs, fetched separately below, are used for its own wording instead of relying on this sentence alone).

## Rust `regex` crate — docs.rs reference documentation

URL: https://docs.rs/regex/latest/regex/
Version: fetched 2026-12-11, latest published version at fetch time

### Contents (item by item, this topic's scope)

- Fetched to independently confirm the Rust `regex` crate's own stated linear-time guarantee for the "RE2, Rust regex" syllabus clause. The fetched page is the crate's top-level API reference (types and methods) rather than a page with a single quotable guarantee sentence matching RE2's README phrasing; this topic therefore names the Rust `regex` crate's guarantee via the RE2 README's own direct statement that it "follow[s] the same principles... and provide[s] the same efficiency guarantees" (quoted above) rather than inventing a second, independently-worded quote for the same fact. No additional claim beyond the RE2-README-sourced sentence is attributed to this source.

## OWASP — "Regular expression Denial of Service - ReDoS"

URL: https://owasp.org/www-community/attacks/Regular_expression_Denial_of_Service_-_ReDoS
Version: fetched 2026-12-11

> The Regular expression Denial of Service (ReDoS) is a Denial of Service attack, that exploits the fact that most Regular Expression implementations may reach extreme situations that cause them to work very slowly (exponentially related to input size).

> For the input aaaaX there are 16 possible paths in the above graph. But for aaaaaaaaaaaaaaaaX there are 65536 possible paths, and the number is double for each additional a.

> The root-cause of the above example is in a Regex engine feature called backtracking. Simply, if the input (token) fails to match, the engine goes back to previous positions where it could take a different path. The engine tries this many times until it explores all possible paths.

> A Regex pattern is called Evil Regex if it can get stuck on crafted input.

> Evil Regex contains:

> Grouping with repetition

> Inside the repeated group:

> Repetition

> Alternation with overlapping

> (a+)+$

> All the above are susceptible to the input aaaaaaaaaaaaaaaaaaaaaaaa! (The minimum input length might change slightly, when using faster or slower machines).

### Contents (item by item, this topic's scope)

- The `^(a+)+$` evil-regex pattern and its stated 16-paths/65536-paths progression for `aaaaX` / `aaaaaaaaaaaaaaaaX`, used as this topic's own worked ReDoS example (re-derived independently in `examples.py` by literally counting a naive backtracking matcher's recursive calls on both inputs against this exact pattern, not just citing the source's own count).
- The "Evil Regex" definition (grouping with repetition, containing repetition or overlapping alternation) and the general ReDoS mechanism description, used directly for the topic's definition of what makes a pattern catastrophic to a backtracking engine.
- The doubling claim ("the number is double for each additional a"), checked directly against `examples.py`'s own call-count measurement across a range of input lengths, not merely restated.

### Red team

1. **Is the specific 16/65536 path count reproducible, or specific to how OWASP's own diagram counts paths?** `examples.py` builds its own naive recursive backtracking matcher for `^(a+)+$`-equivalent logic in Python and counts actual recursive calls (not "paths" in an abstract NFA-diagram sense) on inputs of increasing length ending in a non-matching character; the measured call count is checked for exponential growth (each extra `a` in the input roughly doubling the call count), the same qualitative doubling OWASP states, without asserting the exact 16/65536 figures as this topic's own numbers (those are specific to OWASP's own NFA-diagram path-counting method, not to this topic's independent matcher).
2. **Could "exponential" be an exaggeration for small inputs?** Checked directly: `examples.py` runs the naive backtracker up to a measured cutoff (a call-count cap) and shows the input length at which it stops finishing in reasonable time, demonstrating the blowup is real and not merely a worst-case bound that never bites in practice on short strings.
