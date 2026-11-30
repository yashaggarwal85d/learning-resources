---
id: dsa.divide-conquer-design
title: Divide-and-conquer design
---

<section data-section="outcomes">

## After this topic you can

- Name the split-solve-combine shape in merge sort and binary search, and in a new algorithm you
  haven't named it in yet.
- Write an algorithm's own recurrence from its recursive calls and its combine step's cost, and
  read its asymptotic bound off the master theorem's three cases.

</section>

<section data-section="internals">

## Into the internals

### Where the master theorem stops applying

The master theorem only covers T(n) = aT(n/b) + f(n) with constant a and b and a polynomial-ish
f(n): every recursive call the same size, every "case" of the three matching cleanly. The moment
the recursive calls are different sizes — a partition into pieces of size n/3 and 2n/3, for
instance — the theorem has nothing to say, and Chapter 1's Akra–Bazzi result is what actually
covers it, by replacing the three cases with a single integral and a characteristic exponent
solved for directly. This topic's two algorithms both split evenly, so the plain master theorem
is enough; it would not be enough the moment a split's two sides stop being equal sizes.

### One bug, shared by every algorithm that computes a midpoint

Binary search's own topic already covers the overflow-safe midpoint in detail. The reason it
belongs here too: Joshua Bloch's 2006 account of finding the bug in a formally proven-correct
binary search (and in the JDK's own implementation) states plainly that "the binary-search bug
applies equally to mergesort, and to other divide-and-conquer algorithms" — because every one of
them computes a midpoint the same way, splitting is one shared mechanism, and a bug in that
mechanism is shared too, however different the two algorithms look from the outside.

### Three further divide-and-conquer wins, named and cited, not built

The syllabus names three more divide-and-conquer algorithms that this refresher does not build,
because each is really about finding a *cheaper combine step*, not a different split:

- **Closest pair of points** — sort by x, split in half, and the clever part is a strip argument
  showing only a constant number of candidates near the midline need checking, giving O(n log n)
  instead of the O(n²) brute force (Preparata & Shamos, *Computational Geometry*, 1985, is the
  standard citation for the strip argument; to verify at the skipped topic's own research time).
- **Karatsuba and Strassen** — Karatsuba's integer multiplication trades one multiplication for
  three additions at each level, giving O(n^1.585) instead of schoolbook's O(n²) (Karatsuba &
  Ofman, 1962); Strassen's matrix multiplication does the analogous trick with seven
  multiplications instead of eight, giving O(n^2.81) (Strassen, *Numerische Mathematik*, 1969).
  Both are to verify at the skipped topics' own research time before any number here is treated
  as settled.
- **Fast Fourier transform for convolution** — the Cooley–Tukey radix-2 recursion turns an O(n²)
  polynomial multiplication into O(n log n) by exploiting that evaluating a degree-n polynomial at
  n paired roots of unity can itself be done divide-and-conquer style (Cooley & Tukey, *Math. of
  Computation*, 1965; to verify at the skipped topic's own research time).

</section>

<section data-section="lab">

## Build, break, measure

No lab in this refresher; the chapter's own lab (comparing Huffman and tANS coders) sits with
topic 73, and the syllabus's FFT-vs-schoolbook-vs-Karatsuba lab depends on the skipped FFT and
Karatsuba topics and is not reproduced anywhere in this chapter (see `CHAPTER.md`, "Notes for the
release run").

</section>

<section data-section="production">

## In production

Merge sort's and binary search's own topics already carry their production stories (Timsort's
run detection, standard-library implementations' exact guarantees); this refresher adds nothing
new there, since it makes no new claim about either algorithm's behaviour in a real system.

</section>

<section data-section="frontier">

## The frontier

Akra–Bazzi (already covered, Chapter 1) is the frontier this refresher opens onto: it solves any
recurrence in the Akra–Bazzi form, including unequal-size recursive calls the plain master
theorem cannot classify, by replacing the three cases with one integral.

</section>

<section data-section="next">

## Where this goes next

The other habit this chapter names, greedy choice, doesn't shrink the problem at all — it commits
to one choice and never revisits it. Exchange arguments and matroids, next.

</section>
