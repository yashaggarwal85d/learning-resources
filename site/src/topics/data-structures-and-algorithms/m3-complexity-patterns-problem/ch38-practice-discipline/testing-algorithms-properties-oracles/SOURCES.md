## Hypothesis documentation — "Quickstart"

URL: https://hypothesis.readthedocs.io/en/latest/quickstart.html
Version: fetched 2026-12-12, Hypothesis 6.173.2 documentation

> @given is the standard entrypoint to Hypothesis. It takes a strategy, which describes the type of inputs you want the decorated function to accept. When we call test_integers, Hypothesis will generate random integers (because we used the integers() strategy) and pass them as n.

> By default, Hypothesis generates 100 random inputs. You can control this with the max_examples setting.

### Contents (item by item, this topic's scope)

- `@given` plus a strategy (`st.integers()`, `st.lists(...)`) as the entrypoint: generates random inputs of a described shape and passes them to the test function. Used as the shape of this topic's own `@given`-decorated property tests.
- The default of 100 random examples per run, adjustable via `max_examples`. Used to state exactly how many inputs this topic's tests actually try, not an unstated "a lot".

### Red team note on this source

The quickstart's own examples use plain integers and strings; this topic's own strategies (arrays with duplicates, operation-sequence lists) are built for topic 125's six structures specifically, not copied from this page — the page is cited for the mechanism (`@given` plus a strategy), not for domain-specific content.

## Hypothesis documentation — "Glossary"

URL: https://hypothesis.readthedocs.io/en/latest/glossary.html
Version: fetched 2026-12-12, Hypothesis 6.173.2 documentation

> The failing test case which has been fully shrunk (minimized) by Hypothesis. Hypothesis reports only the minimal failing test case to the user at the end of the test.

> Here, each of 921, 212, and 10 are failing test cases. 10 is the minimal failing test case.

### Contents (item by item, this topic's scope)

- The precise definition of shrinking: not merely "a smaller example" but the specific minimal failing test case Hypothesis converges to and reports, used as this topic's own definition for its pre-notes and its reel's shrinking demonstration.
- A failing test case is any input that causes the test to fail; among many, one is minimal. Used to frame the hook's predict question (will the failing case from ten thousand random arrays be reported as something huge, or something shrunk to three elements).

### Red team note on this source

The glossary's own example shrinks a trivial `n < 10` integer property; this topic's own shrinking demonstration (quickselect on a generated array) is run and verified directly in `examples.py`, not assumed to behave the same way just because the mechanism is named the same.

## OWASP Foundation — "Fuzzing"

URL: https://owasp.org/www-community/Fuzzing
Version: fetched 2026-12-12, OWASP Foundation wiki, as currently published

> Fuzz testing, or fuzzing, is a software testing technique aimed at identifying bugs, vulnerabilities, or unexpected behavior by automatically providing a program with unexpected, malformed, or semi-malformed inputs.

> Fuzzing is the art of automatic bug finding, and its role is to find software implementation faults, and identify them if possible.

### Contents (item by item, this topic's scope)

- The definition of fuzzing used to distinguish it from a property test (which checks an answer is right) and a differential test (which checks two implementations agree): a fuzzer checks only that the code does not crash or hang, on inputs chosen to be hostile rather than merely random.

### Red team note on this source

OWASP's own examples are security-oriented (buffer overflows, protocol fuzzing); this topic's own fuzz inputs (adversarial duplicate-heavy arrays, overwhelmingly-delete operation sequences) are constructed for this chapter's six structures specifically, following the same "hostile, not random" principle the source states, not copied from a security-fuzzing example.

Note on a source named in CHAPTER.md that could not be fetched: `CHAPTER.md` names Claessen and Hughes, "QuickCheck: A Lightweight Tool for Random Testing of Haskell Programs" (ICFP 2000) as a source to fetch and read, not assume from memory. Every URL found for it in this session failed: the ACM Digital Library copy returns HTTP 403 (bot-blocked), a Tufts-hosted mirror and an archive.org mirror both reset the connection, and ResearchGate returns HTTP 403. Per this project's standing rule ("a source that can't be fetched is replaced by one that can, or its claims are dropped"), no claim in this topic is attributed to or quoted from this paper; it is named once in post-notes.md, by title and venue only, as the historical origin of the technique Hypothesis implements, which is public bibliographic fact, not a claim requiring a fetched quote.

Not a fetched source, but the primary one for every structure this topic tests: `implement-once-from-scratch/examples.py` (topic 125) and `correctness-arguments-edge-cases/examples.py` (topic 126). The six structures and their edge-case findings are read and run directly, and this topic's property tests, oracles, differential tests and fuzz inputs are checked against that real code (see `FACT-CHECK.md`), not against a textbook's generic version of these algorithms.
