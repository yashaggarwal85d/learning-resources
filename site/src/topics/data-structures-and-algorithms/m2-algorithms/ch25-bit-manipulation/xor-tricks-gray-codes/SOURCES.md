## Source: Wikipedia — XOR swap algorithm

URL: https://en.wikipedia.org/wiki/XOR_swap_algorithm
Fetched: 2026-12-01 → `sources/wiki-xor-swap.txt`

Quotes:

> In computer programming, the exclusive or swap (sometimes shortened to XOR swap) is an algorithm
> that uses the exclusive or bitwise operation to swap the values of two variables without using
> the temporary variable which is normally required.

> X := Y XOR X; // XOR the values and store the result in X
> Y := X XOR Y; // XOR the values and store the result in Y
> X := Y XOR X; // XOR the values and store the result in X

> However, in the pseudocode or high-level language version or implementation, the algorithm fails
> if x and y use the same storage location, since the value stored in that location will be zeroed
> out by the first XOR instruction, and then remain zero; it will not be "swapped with itself".
> This is not the same as if x and y have the same values.

> The trouble only comes when x and y use the same storage location, in which case their values
> must already be equal. That is, if x and y use the same storage location, then the line:

> X := X XOR Y

> sets x to zero (because x = y so X XOR Y is zero) and sets y to zero (since it uses the same
> storage location), causing x and y to lose their original values.

> void xor_swap(int *x, int *y)
> {
> if (x == y) return;
> *x ^= *y;
> *y ^= *x;
> *x ^= *y;
> }

> The code first checks if the addresses are distinct and uses a guard clause to exit the function
> early if they are equal.

> The XOR swap is also complicated in practice by aliasing. If an attempt is made to XOR-swap the
> contents of some location with itself, the result is that the location is zeroed out and its
> value lost. Therefore, XOR swapping must not be used blindly in a high-level language if aliasing
> is possible. This issue does not apply if the technique is used in assembly to swap the contents
> of two registers.

> L1. Commutativity: A⊕B=B⊕A

> L2. Associativity: (A⊕B)⊕C=A⊕(B⊕C)

> L3. Identity exists: there is a bit string, 0, (of length N) such that A⊕0=A for any A

> L4. Each element is its own inverse: for each A, A⊕A=0.

> On modern CPU architectures, the XOR technique can be slower than using a temporary variable to
> do swapping. At least on recent x86 CPUs, both by AMD and Intel, moving between registers
> regularly incurs zero latency. (This is called MOV-elimination.)

Contents:
- The three-line XOR-swap pseudocode and its correctness proof via the L1-L4 XOR properties.
- The aliasing failure: same storage location zeroes both values, and why that differs from equal
  values at different locations.
- A guarded C implementation (`if (x == y) return;`) as the practical fix.
- Why the trick is a novelty in practice on modern hardware (register-move latency, instruction
  pipelining breaking on the sequential dependency chain).

## Source: Wikipedia — Gray code

URL: https://en.wikipedia.org/wiki/Gray_code
Fetched: 2026-12-01 → `sources/wiki-gray-code.txt`

Quotes:

> The reflected binary code (RBC), also known as reflected binary (RB) or Gray code after Frank
> Gray, is an ordering of the binary numeral system such that two successive values differ in only
> one bit (binary digit).

> resulting in codes assigning to each of a contiguous set of integers, or to each member of a
> circular list, a word of symbols such that no two code words are identical and each two adjacent
> code words differ by exactly one symbol.

> The binary-reflected Gray code list for n bits can be generated recursively from the list for
> n − 1 bits by reflecting the list (i.e. listing the entries in reverse order), prefixing the
> entries in the original list with a binary 0, prefixing the entries in the reflected list with a
> binary 1, and then concatenating the original list with the reversed list.

> 2-bit list:

> 00, 01, 11, 10

> Reflected:

> 10, 11, 01, 00

> Prefix old entries with 0:

> 000, 001, 011, 010,

> Prefix new entries with 1:

> 110, 111, 101, 100

> Concatenated:

> 000, 001, 011, 010,

> 110, 111, 101, 100

> Gn is a permutation of the numbers 0, ..., 2n − 1. (Each number appears exactly once in the
> list.)

> Gn is embedded as the first half of Gn+1.

> Each bit is inverted if the next higher bit of the input value is set to one. This can be
> performed in parallel by a bit-shift and exclusive-or operation if they are available: the nth
> Gray code is obtained by computing n⊕⌊n2⌋.

> uint BinaryToGray(uint num)
> {
> return num ^ (num >> 1); // The operator >> is shift right. The operator ^ is exclusive or.
> }

> Assuming gi is the ith Gray-coded bit (g0 being the most significant bit), and bi is the ith
> binary-coded bit (b0 being the most-significant bit), the reverse translation can be given
> recursively: b0=g0, and bi=gi⊕bi−1.

> In contrast, the Gray code used by position encoders ensures that the codes for any two
> consecutive positions will differ by only one bit and, consequently, only one bit can change at a
> time. In this case, the maximum position error will be small, indicating a position adjacent to
> the actual position.

Contents:
- The defining property (adjacent values, including the wraparound, differ in exactly one bit).
- The recursive reflect-and-prefix construction, worked for n=2 to n=3.
- The closed-form binary-to-Gray formula (`num ^ (num >> 1)`) and why it's equivalent to the
  reflect-and-prefix construction (each bit XORed with the next-higher bit).
- The real-world motivation (rotary position encoders), given as the reason the single-bit-change
  property matters physically, not just combinatorially.

## Source: GeeksforGeeks — Unique Number I

URL: https://www.geeksforgeeks.org/dsa/find-element-appears-array-every-element-appears-twice/
Fetched: 2026-12-01 → `sources/gfg-single-number.txt`

Quotes:

> Input: arr[] = [2, 3, 5, 4, 5, 3, 4]
> Output: 2
> Explanation: Since 2 occurs once, while other numbers occur twice, 2 is the answer.

> [Expected Approach] Using XOR Operation - O(n) Time and O(1) Space

> This approach uses the XOR operation to find the unique element in an array where every other
> element appears twice. XOR of two identical numbers cancels them out (results in zero), so after
> XORing all the elements, only the element that appears once will remain.

> Initialize res as 0
> Traverse the array and for each element, update: res = res ⊕ arr[i]
> Duplicate elements cancel out in overall XOR
> Final value of res will be the unique element

> int findUnique(vector<int>& arr) {
> int n = arr.size();

> int res = 0;

> // Find XOR of all elements
> for (int i = 0; i < n; i++) {
> res = res ^ arr[i];
> }

> return res;
> }

Contents:
- The problem statement (one element appears once, all others appear exactly twice) and a worked
  example instance.
- The expected O(n) time, O(1) space XOR approach, contrasted against the page's own naive
  O(n^2) nested-loop approach and hash-map O(n) time/O(n) space approach.
- The working C++ implementation folding the whole array with XOR.

### Derived: why the single-number trick needs "every other value exactly twice," not just "paired"

The three sources above state the single-number trick, the XOR-swap aliasing trap, and the Gray
code construction directly. The reel's framing of *why* XOR is the one operation where applying
something twice undoes it — connecting `x ^ x == 0` and `x ^ 0 == x` to commutativity and
associativity so that any order of folding a list still cancels every paired value — follows from
combining the swap source's own L1-L4 properties (quoted above, which state the same XOR algebra
the single-number trick depends on) with the GfG page's folding algorithm; neither source states
the general "any order works" argument as its own sentence, so this derivation is checked
independently in FACT-CHECK.md and `examples.py` rather than quoted as if one source said it.
