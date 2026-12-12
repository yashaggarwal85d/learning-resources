## The Space Complexity of Approximating the Frequency Moments (Alon, Matias, Szegedy)

URL: https://web.math.princeton.edu/~nalon/PDFS/amsz4.pdf
Version: Journal of Computer and System Sciences 58, 137–147 (1999); author-hosted copy dated 22 February 2002 (STOC 1996 conference version cited for attribution)

> In particular, F0 is the number of distinct elements appearing in the sequence, F1 ( = m) is the

> Flajolet and Martin [7] designed an algorithm for approximating F0 using O(log n) bits of memory.

> In Section 3 we present our lower bounds which are mostly
> based on techniques from communication complexity.

> Consider two parties with unlimited computing power, that wish to compute the value
> of a Boolean function f (x, y), where x and y are binary vectors of length n, the first party possesses
> x and the second possesses y. To perform the computation, the parties are allowed to send messages
> to each other, and each of them can make random decisions as well.

> Let DISn : {0, 1}n × {0, 1}n 7→ {0, 1} denote the Boolean function (called the Disjointness
> function) where DISn (x, y) is 1 iff the subsets of {1, 2, . . . , n} whose characteristic vectors are x and
> y intersect.

> a result in [3], Kalyanasundaram and Schnitger [13] proved that for any fixed

> The desired result thus follows from the theorem of [13] mentioned above.

> Proposition 3.1 Any randomized algorithm that outputs, given a sequence A of at most 2n elements

> Given an algorithm as above that uses s memory bits, we describe a simple communication
> protocol for two parties possessing x and y respectively to compute DISn (x, y), using only s bits
> of communication. Let |x| and |y| denote the numbers of 1-entries of x and y, respectively. Let A
> be the sequence of length |x| + |y| consisting of all members of the subset of N whose characteristic
> vector is x (arranged arbitrarily) followed by all members of the subset of N whose characteristic
> vector is y.
> The first party, knowing x, runs the approximation algorithm on the first |x| members of A. It
> then sends the content of the memory to the second party which, knowing y, continues to run the

> “disjoint” (or 0) iff the output of the approximation algorithm is smaller than 4/3; else it outputs 1.

> Note that in the above lower bound proof we only need a lower bound for the one-way probabilistic
> communication complexity of the disjointness function, as in the protocol described above there is
> only one communication, from the first party to the second one.

Contents (item by item, for the coverage map):
- F0, F1, F2 definitions and that they can be approximated in logarithmic space (§1).
- Flajolet–Martin's O(log n)-bit algorithm for approximating F0, cited as prior work (§1, §2 comments).
- The formal definition of ε-error probabilistic communication complexity Cε(f) (Yao) and the Disjointness function DISn (§3).
- Kalyanasundaram–Schnitger's Ω(n) communication-complexity lower bound for DISn, cited as an existing result (§3).
- Proposition 3.1: the one-way communication reduction from DISn to any randomized streaming approximation of F∞ (the max item frequency), giving an Ω(n)-memory-bits lower bound for approximating F∞ within a constant factor (§3.1).
- The remark that only *one-way* communication is needed, so the bound holds even for algorithms that see the stream a constant number of times (§3.1).
- Theorem 3.2: the harder Ω(n^(1-5/k)) lower bound for approximating Fk, k > 5 (§3.2) — out of scope for this topic, named only.

## Data Streams: Algorithms and Applications (S. Muthukrishnan)

URL: https://www.cs.princeton.edu/courses/archive/spr04/cos598B/bib/Muthu-Survey.pdf
Version: Foundations and Trends in Theoretical Computer Science, Vol. 1, No. 2 (2005), course-archived copy

> Input stream a1 , a2 , . . . arrives sequentially, item by item, and describes an underlying signal A, a onedimensional function A : [1 . . . N ] → R.

> Cash Register Model. Here ai ’s are increments to A[j]’s. Think of ai = (j, Ii ), Ii ≥ 0, to mean
> Ai [j] = Ai−1 [j] + Ii where Ai is the state of the signal after seeing the ith item in the stream.
> Much as in a cash register, multiple ai ’s could increment a given A[j] over time. This is perhaps the
> most popular data stream model.

> Here ai ’s are updates to A[j]’s.

> Ui where Ai is the signal after seeing the ith item in the stream, and Ui may be positive or negative.
> This is the most general model. It is mildly inspired by a busy NY subway train station where the
> turnstile keeps track of people arriving and departing continuously.

> There is a small detail: in some cases, Ai [j] ≥ 0 for all i. We refer to this as the strict Turnstile model.

> The models in decreasing order of generality are as follows: Turnstile, Cash Register, Time Series.

> Find the number of distinct items in a Cash Register data stream.

> Finding frequent items in a Cash Register data stream.

> Using variants of L1 sketches and other algorithmic techniques, we can dynamically track most frequent items [92], wavelets and histograms [93], etc. in the Turnstile data stream model.

Contents (item by item, for the coverage map):
- The three data stream models (Time Series, Cash Register, Turnstile), each precisely defined by how aᵢ updates the signal A (§4.1).
- The strict-Turnstile restriction (Aᵢ[j] ≥ 0 for all i), and that it is the common case in practice (§4.1).
- The three models ordered by generality: Turnstile ⊇ Cash Register ⊇ Time Series (§4.1).
- Performance measures tracked for stream algorithms: per-item processing time, storage, and compute time (§4.1).
- Named open/solved problems, including distinct counting and frequent-item-finding, explicitly classified by which model (Cash Register vs Turnstile) they are posed in (§4.1 problem list).
