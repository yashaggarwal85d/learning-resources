- **Proper prefix / proper suffix**: a prefix or suffix of a string that is shorter than the
  string itself (the string's full self doesn't count). *Where you meet it:* the prefix function's
  definition in step 3 is built entirely on "proper" prefixes and suffixes — a string always
  trivially equals itself, so excluding that case is what makes the definition meaningful.
- **Pattern vs. text**: the short string being searched for (the pattern, length `m`) versus the
  long string being searched in (the text, length `n`). *Where you meet it:* every step keeps
  these two roles distinct — the prefix function (steps 3-4) is a fact about the pattern alone;
  the search phase (step 5) is where the pattern gets compared against the text.
- **The potential method**: an amortized-cost argument (already covered, Chapter 1) that bounds a
  sequence of operations' total cost by tracking a "potential" that rises on cheap operations and
  falls to pay for expensive ones. *Where you meet it:* step 7 names this technique directly and
  reuses it, without re-teaching it, to bound KMP's total search-phase work at O(n).
- **Big-O for two separate phases (`O(n + k)`)**: KMP has a one-time table-building cost over the
  pattern (length `k`) and a separate search cost over the text (length `n`); the two add rather
  than multiply because they run one after the other, not nested. *Where you meet it:* the overall
  complexity claim in post-notes assumes this distinction is already clear.
