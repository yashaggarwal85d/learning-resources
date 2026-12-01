# Sources — dsa.kmp-prefix-function

## Source: Knuth–Morris–Pratt algorithm (Wikipedia)

URL: https://en.wikipedia.org/wiki/Knuth%E2%80%93Morris%E2%80%93Pratt_algorithm
Fetched: sources/wiki-kmp.txt

> The algorithm was conceived by James H. Morris and independently discovered by Donald Knuth "a few weeks later" from automata theory.

> Morris and Vaughan Pratt published a technical report in 1970.

> The three also published the algorithm jointly in 1977.[1] Independently, in 1969, Matiyasevich[4][5] discovered a similar algorithm, coded by a two-dimensional Turing machine, while studying a string-pattern-matching recognition problem over a binary alphabet. This was the first linear-time algorithm for string matching.[6]

> The KMP algorithm has a better worst-case performance than the straightforward algorithm. KMP spends a little time precomputing a table (on the order of the size of w, O(k)), and then it uses that table to do an efficient search of the string in O(n).

> Let us say we begin to match W and S at position i and p. If W exists as a substring of S at p, then W[0..m] = S[p..p+m].
> Upon success, that is, the word and the text matched at the positions (W[i] = S[p+i]), we increase i by 1.
> Upon failure, that is, the word and the text do not match at the positions (W[i] ≠ S[p+i]), the text pointer is kept still, while the word pointer is rolled back a certain amount (i = T[i], where T is the jump table), and we attempt to match W[T[i]] with S[p+i].
> The maximum number of roll-back of i is bounded by i, that is to say, for any failure, we can only roll back as much as we have progressed up to the failure.
> Then it is clear the runtime is 2n.

> Since the two portions of the algorithm have, respectively, complexities of O(k) and O(n), the complexity of the overall algorithm is O(n + k).

Contents:
- Historical attribution: Morris/Pratt 1970 technical report, joint Knuth–Morris–Pratt publication 1977, and Matiyasevich's independent 1969 discovery (the first linear-time string-matching algorithm).
- The core framing this topic's "failure links never move the text pointer backwards" claim is built on: on a mismatch, the text pointer stays put and only the pattern pointer rolls back, bounding total work to `O(n)` for the search phase.
- The overall two-phase complexity: `O(k)` to build the table, `O(n)` to search, `O(n + k)` total.

## Source: Prefix function (cp-algorithms.com)

URL: https://cp-algorithms.com/string/prefix-function.html
Fetched: sources/cp-algorithms-prefix-function.txt

> The prefix function for this string is an array $\pi$ of length $n$, where $\pi[i]$ is the length of the longest prefix of $s$ that matches a substring ending at position $i$, excluding the whole substring $s[0 \dots i]$ itself.
> The matched string is a proper prefix of $s[0 \dots i]$ (a prefix shorter than the whole substring) that is also its suffix.
> By definition, $\pi[0] = 0$.

> For example, prefix function of string "abcabcd" is $[0, 0, 0, 1, 2, 3, 0]$, and prefix function of string "aabaaab" is $[0, 1, 0, 1, 2, 2, 3]$.

> The first important observation is, that the values of the prefix function can only increase by at most one.

> vector<int> prefix_function(string s) {
> int n = (int)s.length();
> vector<int> pi(n);
> for (int i = 1; i < n; i++) {
> int j = pi[i-1];
> while (j > 0 && s[i] != s[j])
> j = pi[j-1];
> if (s[i] == s[j])
> j++;
> pi[i] = j;
> }
> return pi;
> }

> Given a string $s$ of length $n$.
> We want to find the shortest "compressed" representation of the string, i.e. we want to find a string $t$ of smallest length such that $s$ can be represented as a concatenation of one or more copies of $t$.

> Let us compute the prefix function for $s$.
> Using the last value of it we define the value $k = n - \pi[n - 1]$.
> We will show, that if $k$ divides $n$, then $k$ will be the answer, otherwise there is no effective compression and the answer is $n$.

> Indeed, if there was a smaller compression than $k$, than the prefix function at the end would be greater than $n - k$.
> Therefore $k$ is really the answer.

Contents:
- The prefix function's formal definition (longest proper prefix that is also a suffix of each prefix of `s`) and two fully worked example arrays, used directly as independently-reproducible test cases.
- The "increases by at most one" lemma that justifies the O(n) algorithm's correctness.
- The complete O(n) prefix-function algorithm itself, with its `j = pi[j-1]` fallback loop — the same mechanism this topic's reel calls a "failure link."
- The string-compression / shortest-period application: `k = n - π[n-1]` is the string's shortest period, and `k` is a valid compression length exactly when `k` divides `n` — the source for this topic's border/period claim.
