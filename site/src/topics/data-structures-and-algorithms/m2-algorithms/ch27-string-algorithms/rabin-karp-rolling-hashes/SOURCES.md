# Sources — dsa.rabin-karp-rolling-hashes

## Source: String Hashing (cp-algorithms.com)

URL: https://cp-algorithms.com/string/string-hashing.html
Fetched: sources/cp-algorithms-string-hashing.txt

> The idea behind the string hashing is the following: we map each string into an integer and compare those instead of the strings.

> The good and widely used way to define the hash of a string $s$ of length $n$ is
>
> $$\begin{align}
> \text{hash}(s) &= s[0] + s[1] \cdot p + s[2] \cdot p^2 + ... + s[n-1] \cdot p^{n-1} \mod m \\
> &= \sum_{i=0}^{n-1} s[i] \cdot p^i \mod m,
> \end{align}$$
>
> where $p$ and $m$ are some chosen, positive numbers.
> It is called a polynomial rolling hash function.

> It is reasonable to make $p$ a prime number roughly equal to the number of characters in the input alphabet.
> For example, if the input is composed of only lowercase letters of the English alphabet, $p = 31$ is a good choice.

> Obviously $m$ should be a large number since the probability of two random strings colliding is about $\approx \frac{1}{m}$.

> A good choice for $m$ is some large prime number.

> Using hashing will not be 100% deterministically correct, because two complete different strings might have the same hash (the hashes collide).
> However, in a wide majority of tasks, this can be safely ignored as the probability of the hashes of two different strings colliding is still very small.

> Quite often the above mentioned polynomial hash is good enough, and no collisions will happen during tests.
> Remember, the probability that collision happens is only $\approx \frac{1}{m}$.
> For $m = 10^9 + 9$ the probability is $\approx 10^{-9}$ which is quite low.
> But notice, that we only did one comparison.
> What if we compared a string $s$ with $10^6$ different strings.
> The probability that at least one collision happens is now $\approx 10^{-3}$.
> And if we want to compare $10^6$ different strings with each other (e.g. by counting how many unique strings exists), then the probability of at least one collision happening is already $\approx 1$.
> It is pretty much guaranteed that this task will end with a collision and returns the wrong result.

> There is a really easy trick to get better probabilities.
> We can just compute two different hashes for each string (by using two different $p$, and/or different $m$), and compare these pairs instead.
> If $m$ is about $10^9$ for each of the two hash functions than this is more or less equivalent as having one hash function with $m \approx 10^{18}$.
> When comparing $10^6$ strings with each other, the probability that at least one collision happens is now reduced to $\approx 10^{-6}$.

Contents:
- The polynomial rolling hash's exact definition, the role of base `p` and modulus `m`, and why `p` should be prime and roughly alphabet-sized.
- The collision probability bound (`≈ 1/m` for one comparison), and its growth with the number of comparisons made (the birthday-style scaling this topic's reel traces numerically: `10^-9` → `10^-3` → `≈1` as comparison count grows from 1 to `10^6` to `10^6` pairwise).
- The double-hashing defense: two independent hashes (different `p` and/or `m`) compared as a pair, reducing the effective collision probability to roughly the product of the two individual probabilities.

## Source: Rabin–Karp algorithm (Wikipedia)

URL: https://en.wikipedia.org/wiki/Rabin%E2%80%93Karp_algorithm
Fetched: sources/wiki-rabin-karp.txt

> It uses a rolling hash to quickly filter out positions of the text that cannot match the pattern, and then checks for a match at the remaining positions. Generalizations of the same idea can be used to find more than one match of a single pattern, or to find matches for more than one pattern.

> Additionally, the hash function used should be a rolling hash, a hash function whose value can be quickly updated from each position of the text to the next. Recomputing the hash function from scratch at each position would be too slow.

> The Rabin–Karp algorithm proceeds by computing, at each position of the text, the hash value of a string starting at that position with the same length as the pattern. If this hash value equals the hash value of the pattern, it performs a full comparison at that position.

> To find any of a large number, say k, fixed length patterns in a text, a simple variant of the Rabin–Karp algorithm uses a Bloom filter or a set data structure to check whether the hash of a given string belongs to a set of hash values of patterns we are looking for:

> A naïve way to search for k patterns is to repeat a single-pattern search taking O(n+m) time, totaling in O((n+m)k) time. In contrast, the above algorithm can find all k patterns in O(n+km) expected time, assuming that a hash table check works in O(1) expected time.

Contents:
- The core Rabin-Karp framing: a rolling hash as an O(1)-per-position filter, with a full character comparison only on a hash match (the "fingerprint match isn't proof" point this topic's reel makes visually).
- The multi-pattern extension: hashing every pattern into a set once, then a single text pass checking each window's hash against that set — `O(n + km)` instead of repeating a single-pattern search `k` times (`O((n+m)k)`).
- The rolling-update requirement itself (recomputing from scratch would be too slow) as the source's own stated motivation for using a rolling hash at all.
