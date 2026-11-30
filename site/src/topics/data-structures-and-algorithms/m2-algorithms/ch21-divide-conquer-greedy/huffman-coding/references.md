# Sources

Last verified: 2026-11-30. Expert sign-off: pending.

- Sariel Har-Peled, lecture notes, Chapter 22: "Compression, Information and Entropy – Huffman's coding" (UIUC CS 573, Fall 2014, based on Jeff Erickson's course material) — the construction algorithm, Lemma 22.2.1 (full tree), Lemma 22.2.2 (sibling exchange), Theorem 22.2.3 (inductive optimality), Lemma 22.2.4 (the entropy connection), and the real "A Tale of Two Cities" compression numbers, quoted and checked word for word in `SOURCES.md`. Used in place of Huffman's original 1952 paper, whose only freely reachable mirror returned almost no extractable text (an apparent scanned PDF with no usable OCR layer).
- D. A. Huffman, "A Method for the Construction of Minimum-Redundancy Codes," *Proceedings of the I.R.E.* 40(9) (September 1952), 1098–1101 (IEEE Xplore document 4051119) — cited bibliographically only; not independently fetchable in this environment, so not quoted.
- P. Deutsch, RFC 1951: *DEFLATE Compressed Data Format Specification version 1.3* (May 1996), §3.2.1–3.2.2 — the canonical-Huffman-code rules and three-step construction algorithm, quoted and checked in `SOURCES.md`.
- Y. Collet and M. Kucherawy (eds.), RFC 8878: *Zstandard Compression Format* (February 2021), §4.2.1 and §4.2.1.3 — Zstandard's weight-based canonical code and its implied-last-symbol-weight rule, quoted and checked in `SOURCES.md`.
- This topic's own 8-symbol running example (frequencies, Huffman tree, canonical code, zstd weights, fixed-vs-Huffman bit counts) and a brute-force optimality check — independently derived and verified in `examples.py`, not taken from any source.
