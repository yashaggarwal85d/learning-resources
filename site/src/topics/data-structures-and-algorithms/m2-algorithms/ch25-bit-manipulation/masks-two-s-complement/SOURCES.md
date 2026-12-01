## Source: GeeksforGeeks — Bit Tricks for Competitive Programming

URL: https://www.geeksforgeeks.org/dsa/bit-tricks-competitive-programming/
Fetched: 2026-12-01 → `sources/gfg-bit-tricks.txt`

Quotes:

> x & (x-1)

> When you subtract 1 from x, all the bits to the right of the lowest set bit become 1, and the
> lowest set bit becomes 0 and performing a bitwise AND operation between x and (x-1) sets each bit
> to 0 except for the bits that are common in both x and (x-1).

> x & ~(x-1);

> When you subtract 1 from x, all the bits to the right of the lowest set bit become 1, and the
> lowest set bit becomes 0 and performing a bitwise AND operation between x and ~(x-1) sets each bit
> to 0 except for the lowest set bit of x.

> When we do arithmetic right shift, every bit is shifted to right and blank position is
> substituted with sign bit of number, 0 in case of positive and 1 in case of negative number.

> int isPowerof2(int x)
> {
> return (x && !(x & x-1));
> }

> All the power of 2 have only single bit set e.g. 16 (00010000). If we minus 1 from this, all the
> bits from LSB to set bit get toggled, i.e., 16-1 = 15 (00001111). Now if we AND x with (x-1) and
> the result is 0 then we can say that x is power of 2 otherwise not.

> int turnOffKthBit(int n, int k) {
> return n & ~(1 << (k - 1));
> }

> int turnOnKthBit(int n, int k) {
> return n | (1 << (k - 1));
> }

> bool isKthBitSet(int n, int k) {
> return (n & (1 << (k - 1))) != 0;
> }

> int toggleKthBit(int n, int k) {
> return n ^ (1 << (k - 1));
> }

Items for the coverage map:
- the four single-bit operations (turn off / turn on / test / toggle the kth bit), each a shifted
  mask combined with one logical operator
- `x & (x-1)` clears the lowest set bit; `x & ~(x-1)` extracts it (both derived from what
  subtracting 1 does to the bits below the lowest set bit)
- the power-of-two check `x && !(x & x-1)`, including the worked instance x = 16
- arithmetic right shift's defining behavior: the vacated high bit is filled with the sign bit,
  not zero

## Source: Wikipedia — Two's complement

URL: https://en.wikipedia.org/wiki/Two%27s_complement
Fetched: 2026-12-01 → `sources/wiki-twos-complement.txt`

Quotes:

> inverting (or flipping) all bits – changing every 0 to 1, and every 1 to 0;

> adding 1 to the entire inverted number, ignoring any overflow. Accounting for overflow will
> produce the wrong value for the result.

> With only one exception, starting with any number in two's-complement representation, if all the
> bits are flipped and 1 added, the two's-complement representation of the negative of that number
> is obtained.

> The two's complement of the most negative number representable (e.g. a one as the
> most-significant bit and all other bits zero) is itself.

Items for the coverage map:
- the invert-then-add-one construction of two's-complement negation (`-x == ~x + 1`), stated as an
  explicit two-step procedure, not merely asserted as a formula
- the one stated exception: the most negative representable value is its own two's complement

## Source: Wikipedia — Arithmetic shift

URL: https://en.wikipedia.org/wiki/Arithmetic_shift
Fetched: 2026-12-01 → `sources/wiki-arithmetic-shift.txt`

Quotes:

> A right arithmetic shift of a binary number by 1. The empty position in the most significant bit
> is filled with a copy of the original MSB.

> A left arithmetic shift of a binary number by 1. The empty position in the least significant bit
> is filled with a zero.

> Logical right shifts are equivalent to division by a power of the radix (usually 2) only for
> positive or unsigned numbers. Arithmetic right shifts are equivalent to logical right shifts for
> positive signed numbers.

> The >> operator in C and C++ is not necessarily an arithmetic shift. Usually it is only an
> arithmetic shift if used with a signed integer type on its left-hand side. If it is used on an
> unsigned integer type instead, it will be a logical shift.

Items for the coverage map:
- the precise distinction between arithmetic and logical right shift: which one replicates the
  sign bit into the vacated position and which one always fills with zero
- the equivalence (and non-equivalence) of arithmetic right shift to division by two, for positive
  vs. negative signed numbers
- the language-level fact that the same `>>` operator means different things depending on whether
  its operand's type is signed or unsigned
