# Sources — dsa.huffman-coding

## RFC 1951 — DEFLATE Compressed Data Format Specification version 1.3

URL: https://www.rfc-editor.org/rfc/rfc1951.html
Version: RFC 1951, P. Deutsch, May 1996 (fetched as the HTML rendering; the plain-text rendering of this RFC silently drops large sections because its literal `<...>` placeholder syntax elsewhere in the text confuses the fetch tool's HTML-tag stripper — the HTML rendering is complete and was checked against the plain-text copy for this reason)

> Prefix coding represents symbols from an a priori known
> alphabet by bit sequences (codes), one code for each symbol, in
> a manner such that different symbols may be represented by bit
> sequences of different lengths, but a parser can always parse
> an encoded string unambiguously symbol-by-symbol.

> We define a prefix code in terms of a binary tree in which the
> two edges descending from each non-leaf node are labeled 0 and
> 1 and in which the leaf nodes correspond one-for-one with (are
> labeled with) the symbols of the alphabet; then the code for a
> symbol is the sequence of 0's and 1's on the edges leading from
> the root to the leaf labeled with that symbol.

> Given an alphabet with known symbol frequencies, the Huffman
> algorithm allows the construction of an optimal prefix code
> (one which represents strings with those symbol frequencies
> using the fewest bits of any possible prefix codes for that
> alphabet). Such a code is called a Huffman code.

> The Huffman codes used for each alphabet in the "deflate"
> format have two additional rules:
>
> * All codes of a given bit length have lexicographically
> consecutive values, in the same order as the symbols
> they represent;
>
> * Shorter codes lexicographically precede longer codes.

> We could recode the example above to follow this rule as
> follows, assuming that the order of the alphabet is ABCD:

> I.e., 0 precedes 10 which precedes 11x, and 110 and 111 are
> lexicographically consecutive.

> Given this rule, we can define the Huffman code for an alphabet
> just by giving the bit lengths of the codes for each symbol of
> the alphabet in order; this is sufficient to determine the
> actual codes. In our example, the code is completely defined
> by the sequence of bit lengths (2, 1, 3, 3).

> 1) Count the number of codes for each code length. Let
> bl_count[N] be the number of codes of length N, N >= 1.
>
> 2) Find the numerical value of the smallest code for each
> code length:
>
> code = 0;
> bl_count[0] = 0;
> for (bits = 1; bits <= MAX_BITS; bits++) {
> code = (code + bl_count[bits-1]) << 1;
> next_code[bits] = code;
> }
>
> 3) Assign numerical values to all codes, using consecutive
> values for all codes of the same length with the base
> values determined at step 2. Codes that are never used
> (which have a bit length of zero) must not be assigned a
> value.

> Consider the alphabet ABCDEFGH, with bit lengths (3, 3, 3, 3,
> 3, 2, 4, 4). After step 1, we have:

> Step 2 computes the following next_code values:

> Step 3 produces the following code values:

### Contents (item by item, this topic's scope)

- Prefix codes defined via a binary tree; decoding walks the tree bit by bit.
- A code is a Huffman code when it minimizes total bits for the given frequencies.
- DEFLATE's canonical-code constraint: codes of the same length are lexicographically consecutive in symbol order, and shorter codes precede longer codes.
- Why the constraint is useful: a Huffman code is then fully specified by its sequence of code *lengths* alone — no tree or explicit codeword table has to travel with the data.
- The three-step canonical-code-assignment algorithm (count codes per length, find each length's starting code via the running `next_code` formula, assign consecutive codes within a length) with a worked 8-symbol ABCDEFGH example.

## RFC 8878 — Zstandard Compression Format

URL: https://www.rfc-editor.org/rfc/rfc8878.txt
Version: RFC 8878, Y. Collet & M. Kucherawy (eds.), February 2021

> Prefix coding represents symbols from an a priori known alphabet by
> bit sequences (codewords), one codeword for each symbol, in a manner
> such that different symbols may be represented by bit sequences of
> different lengths, but a parser can always parse an encoded string
> unambiguously, symbol by symbol.

> Given an alphabet with known symbol frequencies, the Huffman
> algorithm allows the construction of an optimal prefix code using the
> fewest bits of any possible prefix codes for that alphabet.

> The prefix code must not exceed a maximum code length. More bits
> improve accuracy but yield a larger header size and require more
> memory or more complex decoding operations. This specification
> limits the maximum code length to 11 bits.

> All literal values from zero (included) to the last present one
> (excluded) are represented by Weight with values from 0 to
> Max_Number_of_Bits. Transformation from Weight to Number_of_Bits
> follows this pseudocode:

> The last symbol's Weight is deduced from previously decoded ones, by
> completing to the nearest power of 2. This power of 2 gives
> Max_Number_of_Bits the depth of the current tree.

> All present symbols will now have a Weight value. It is possible to
> transform weights into Number_of_Bits, using this formula:

> Symbols are sorted by Weight. Within the same Weight, symbols keep
> natural sequential order. Symbols with a Weight of zero are removed.
> Then, starting from the lowest Weight, prefix codes are distributed
> in sequential order.

> Sorting by weight and then the natural sequential order yields the
> following distribution:

### Contents (item by item, this topic's scope)

- The same optimal-prefix-code goal as RFC 1951, restated for Zstandard's literals alphabet, with an explicit maximum code length (11 bits) the real construction must respect.
- Zstandard stores a per-symbol "Weight" instead of a code length directly; `Weight = 0` means the symbol is unused, and larger weight means a *shorter* code (the formula inverts around `Max_Number_of_Bits`).
- The last symbol's weight is never transmitted — it is implied by completing the weight sum to the next power of two — illustrating how canonical-code schemes squeeze redundant information out of the length table itself.
- The final assignment rule (sort by weight, keep natural order within a weight, distribute codes in that order) is the same canonical-code principle as DEFLATE's, applied through weights instead of raw lengths, with a fully worked 6-symbol example.

## Sariel Har-Peled, UIUC CS 573 (Fall 2014), Lecture notes, Chapter 22: "Compression, Information and Entropy – Huffman's coding"

URL: https://courses.engr.illinois.edu/cs573/fa2014/lec/slides/22_notes.pdf
Version: CS 573: Algorithms, Fall 2014, November 11, 2014 (based on Jeff Erickson's course material, the same authorial lineage as this chapter's matroid source). Used in place of Huffman's original 1952 paper (D. A. Huffman, "A Method for the Construction of Minimum-Redundancy Codes," *Proceedings of the I.R.E.* 40(9):1098–1101, September 1952, via IEEE Xplore document 4051119), whose only freely reachable mirror returned almost no extractable body text (an apparent scanned PDF with no usable OCR layer) and so is cited bibliographically only, not quoted.

> binary/prefix code is prefix-free if no code is a prefix of any other.

> Morse code is binary+prefix code but not prefix-free.

> (A) take two least frequent characters in frequency table...
> (B) ... merge them into a tree, and put the root of merged tree back into table.
> (C) ...instead of the two old trees.
> (D) Algorithm stops when there is a single tree.

> Algorithm is due to David Huffman (1952).

> Lemma 22.2.1. (A) T: optimal code tree (prefix free!).

> (B) Then T is a full binary tree.
> (C) ... every node of T has either 0 or 2 children.
> (D) If height of T is d, then there are leafs nodes of height d that are sibling.

> Lemma 22.2.2. x, y: two least frequent characters (breaking ties arbitrarily).
> ∃ optimal code tree in which x and y are siblings.

> (H) x: one of the two least frequent characters.
> ...but α is not.
> (I) =⇒ f [α] ≥ f [x].
> (J) Swapping x and α does not increase cost.
> (K) T: optimal code tree, swapping x and α does not decrease cost.
> (L) T 0 is also an optimal code tree

> Theorem 22.2.3. Huffman codes are optimal prefix-free binary codes.

> (A) A tale of two cities: 779,940 bytes.

> (B) using above Huffman compression results in a compression to a file of size 439,688 bytes.

> (D) gzip: 301,295 bytes
> bzip2: 220,156 bytes!

> Lemma 22.2.4. 1, . . . , n: symbols.
> Assume, for i = 1, . . . , n:
> (A) pi = 1/2li : probability for the ith symbol
> (B) li ≥ 0: integer.
> Then, in Huffman coding for this input, the code for i is of length li .

### Contents (item by item, this topic's scope)

- Prefix-free codes defined, with Morse code as the standard counterexample of a prefix code that is *not* prefix-free (S's dot-dot-dot contains E's single dot as a prefix).
- The construction algorithm in prose: repeatedly merge the two least-frequent nodes into a new tree, feed the merged tree's weight back into the pool, stop at one tree. Attributed to David Huffman (1952).
- Lemma 22.2.1 (an optimal prefix-free tree is full — every node has 0 or 2 children — so it has two leaves at maximum depth that are siblings) and its proof sketch (a one-child internal node can always be shortcut to a strictly cheaper tree).
- Lemma 22.2.2 and its full exchange-argument proof: the two globally least-frequent symbols have *some* optimal tree in which they are siblings — proved by swapping a least-frequent symbol into a deepest-sibling position and showing the swap cannot increase cost, so by optimality in both directions the swapped-in and swapped-out symbols have equal frequency.
- Theorem 22.2.3 and its inductive proof: merging the two least-frequent symbols into a single combined symbol and recursing preserves optimality, so the greedy merge order Huffman's algorithm uses actually builds an optimal tree.
- The real "A Tale of Two Cities" compression numbers (779,940 bytes raw; 439,688 bytes under this character-frequency Huffman code, tree-storage cost excluded; compared with gzip's 301,295 bytes and bzip2's 220,156 bytes) — concrete evidence that plain per-character Huffman coding, while optimal for *this* code shape, is well short of what context-modelling compressors achieve.
- Lemma 22.2.4 (the entropy connection): when every symbol's probability is an exact power of two, 1/2^l_i, Huffman coding gives every symbol exactly length l_i, so the average code length becomes the Shannon entropy of the distribution in that special case.
