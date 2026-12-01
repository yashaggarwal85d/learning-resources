<section data-section="outcomes">

## After this topic you can

- Implement a polynomial rolling hash with O(1) window updates, not recomputed from scratch.
- State the collision probability bound and explain which quantities it depends on, including how
  it scales with the number of comparisons made.
- Explain how the same rolling-hash technique extends to multiple patterns and to 2D matching,
  without re-deriving the rolling update each time.
- Explain concretely why a single fixed hash function is unsafe against an adversarial input, and
  how double hashing closes that gap.

</section>

<section data-section="internals">

## Into the internals

### Worst case vs. expected case

Rabin-Karp's worst-case time is O(mn): if every window happened to collide with the pattern's
hash, every one of the `n - m + 1` windows would pay the full O(m) character comparison. This
isn't a hypothetical corner case invented for an asymptotic bound — an adversary who knows the
hash's exact parameters can engineer exactly this (step 5's double-hashing defense exists because
of this real possibility, not an abstract one). What makes Rabin-Karp useful in practice despite
this worst case is that a well-chosen hash makes collisions rare enough that the *expected* time
is O(n + m): one O(m) pass to hash the pattern, then an expected O(1) amount of extra work per
text position, dominated by the O(n) scan itself.

### The 2D update's own cost

Step 7's row-then-column approach costs O(1) per cell to maintain, the same way the 1D rolling
update does, just applied twice. Rolling every row's hash across its own width costs O(1) per
shift per row, so hashing every row-window in a text grid of height `th` and width `tw` costs
O(th · tw) total (not `th · tw · pw`, since each row's hash rolls rather than recomputing). The
resulting `tw - pw + 1` columns of row-hashes are then each rolled down by the pattern's height
`ph` the same O(1)-per-shift way, costing O(th · (tw - pw + 1)) more. The whole 2D scan is
therefore linear in the text grid's area, not in the area times the pattern's own area — the same
shape of saving the 1D rolling update gives over a naive O(nm) scan, just paid twice.

</section>

<section data-section="lab">

## In the lab

Run `examples.py`. It reproduces the source's own worked rolling-update example exactly
(hash("abr", 256, 101) = 4, rolling to hash("bra", 256, 101) = 30, with every intermediate number
shown: the dropped leading term, the shift, the added trailing term). It computes the collision
probability formula directly at three comparison counts and confirms the source's own stated
scaling (≈10⁻⁹ at one comparison, ≈10⁻³ at a million, ≈1 at the point comparisons start
outnumbering the modulus). It brute-force searches for — and finds — a genuine collision between
two distinct 7-character strings under a small modulus, then confirms an independently-chosen
second modulus does not share that collision, which is the double-hashing defense demonstrated
rather than asserted. It cross-checks the multi-pattern search and the 2D grid search against
brute-force full scans across hundreds of random inputs, with zero discrepancies.

</section>

<section data-section="production">

## In production

### Plagiarism and near-duplicate detection

A practical application named directly by the Wikipedia source: detecting plagiarism by rapidly
searching a paper for sentences lifted from source material, tolerant of superficial differences
like case and punctuation once the text is normalized before hashing. The same fingerprinting idea
— reduce a long passage to a small number, then compare numbers instead of text — is what makes
checking a paper against a large corpus of sources fast enough to be practical at all.

### Content-defined chunking

A different real use of the same rolling-update mechanism: deduplicating storage systems and
sync tools (such as rsync) use a rolling hash to find natural chunk *boundaries* in a file, rather
than to find matches of a fixed pattern — a window's rolling hash is checked against a condition
(e.g. its lowest few bits are all zero) to decide where one chunk ends and the next begins. This
reuses exactly the "roll forward in O(1), check a cheap condition at each position" shape this
topic's search algorithm uses, applied to a different decision at each window.

</section>

<section data-section="next">

## Where this goes next

Rabin-Karp still searches for one or several literal strings, just by a numeric shortcut instead
of a structural one. The next topic breaks the "pattern is a fixed string" assumption entirely: a
pattern that describes a whole language of possible matches needs a fundamentally different kind
of machine.

</section>
