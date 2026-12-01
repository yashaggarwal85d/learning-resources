# Sources — dsa.population-count-bit-scanning

## Source: Hamming weight (Wikipedia)

URL: https://en.wikipedia.org/wiki/Hamming_weight
Fetched: sources/wiki-hamming-weight.txt

> The Hamming weight is named after the American mathematician Richard Hamming, although he did not originate the notion.

> Hamming weight can be used to efficiently compute find first set using the identity ffs(x) = pop(x ^ (x - 1)). This is useful on platforms such as SPARC that have hardware Hamming weight instructions but no hardware find first set instruction.

> The population count of a bitstring is often needed in cryptography and other applications. The Hamming distance of two words A and B can be calculated as the Hamming weight of A xor B.

> const uint64_t m1 = 0x5555555555555555; //binary: 0101...
> const uint64_t m2 = 0x3333333333333333; //binary: 00110011..
> const uint64_t m4 = 0x0f0f0f0f0f0f0f0f; //binary: 4 zeros, 4 ones ...
> const uint64_t m8 = 0x00ff00ff00ff00ff; //binary: 8 zeros, 8 ones ...
> const uint64_t m16 = 0x0000ffff0000ffff; //binary: 16 zeros, 16 ones ...
> const uint64_t m32 = 0x00000000ffffffff; //binary: 32 zeros, 32 ones
> const uint64_t h01 = 0x0101010101010101; //the sum of 256 to the power of 0,1,2,3...

> int popcount64a(uint64_t x)
> {
>  x = (x & m1 ) + ((x >> 1) & m1 ); //put count of each 2 bits into those 2 bits
>  x = (x & m2 ) + ((x >> 2) & m2 ); //put count of each 4 bits into those 4 bits
>  x = (x & m4 ) + ((x >> 4) & m4 ); //put count of each 8 bits into those 8 bits
>  x = (x & m8 ) + ((x >> 8) & m8 ); //put count of each 16 bits into those 16 bits
>  x = (x & m16) + ((x >> 16) & m16); //put count of each 32 bits into those 32 bits
>  x = (x & m32) + ((x >> 32) & m32); //put count of each 64 bits into those 64 bits
>  return x;
> }

> The above implementations have the best worst-case behavior of any known algorithm. However, when a value is expected to have few nonzero bits, it may instead be more efficient to use algorithms that count these bits one at a time. As Wegner described in 1960,[14] the bitwise AND of x with x − 1 differs from x only in zeroing out the least significant nonzero bit: subtracting 1 changes the rightmost string of 0s to 1s, and changes the rightmost 1 to a 0. If x originally had n bits that were 1, then after only n iterations of this operation, x will be reduced to zero.

> Some C compilers provide intrinsic functions that provide bit counting facilities. For example, GCC (since version 3.4 in April 2004) includes a builtin function __builtin_popcount that will use a processor instruction if available or an efficient library implementation otherwise.

> In the C++ Standard Library, the bit-array data structure bitset has a count() method that counts the number of bits that are set. In C++20, a new header <bit> was added, containing functions std::popcount and std::has_single_bit, taking arguments of unsigned integer types.

> The 64-bit SPARC version 9 architecture defines a POPC instruction,[12][1] but most implementations do not implement it, requiring it be emulated by the operating system.[27]

Contents:
- Definition and naming history of Hamming weight / population count.
- The `ffs(x) = pop(x ^ (x - 1))` identity linking popcount to find-first-set.
- Hamming distance via popcount of XOR.
- The SWAR masked-add popcount algorithm (`popcount64a`) with its exact constants.
- The Wegner `x & (x-1)` clear-lowest-set-bit loop and its iteration-count guarantee (direct callback to topic 87's `x & (x-1)` isolate/clear-lowest-bit trick).
- Compiler/language intrinsics: GCC `__builtin_popcount`, C++20 `std::popcount`.
- Hardware note: SPARC POPC instruction, often unimplemented/emulated.

## Source: Find first set (Wikipedia)

URL: https://en.wikipedia.org/wiki/Find_first_set
Fetched: sources/wiki-find-first-set.txt

> There are two common variants of find first set, the POSIX definition which starts indexing of bits at 1,[1] herein labelled ffs, and the variant which starts indexing of bits at zero, which is equivalent to ctz.

> Given the following 32-bit word:

> The count trailing zeros operation would return 3, while the count leading zeros operation would return 16. The count leading zeros operation depends on the word size: if this 32-bit word were truncated to a 16-bit word, count leading zeros would return zero. The find first set operation would return 4, indicating the 4th position from the right. The logarithm of this number is log2 32776 = 15.000352, so the truncated base-2 logarithm is 15.

> If the word is zero (no bits set), count leading zeros and count trailing zeros both return the number of bits in the word, while ffs returns zero. Both log base 2 and zero-based implementations of find first set generally return an undefined result for the zero word.

> If bits are labeled starting at 1 (which is the convention used in this article), then count trailing zeros and find first set operations are related by ctz(x) = ffs(x) − 1 (except when the input is zero). If bits are labeled starting at 0, then count trailing zeros and find first set are exactly equivalent operations.

> On platforms with an efficient count leading zeros operation such as ARM and PowerPC, ffs can be computed by:
> ffs(x) = w − clz(x & −x).

> The expression x & −x clears all but the least-significant 1 bit, so that the most- and least-significant 1 bit are the same.

> ffs(x) = popcount(x ^ ~−x)

Contents:
- POSIX 1-indexed `ffs` vs. 0-indexed `ctz` definitions, and `clz`.
- Worked 32-bit example: ctz=3, clz=16, ffs=4 for the word with bits set at positions 3 and 15 (0-indexed from the right).
- Behavior on the zero word (undefined/sentinel results).
- The `ctz(x) = ffs(x) - 1` and `ffs(x) = w - clz(x & -x)` relations, tying ffs/ctz/clz together and to the `x & -x` isolate-lowest-set-bit identity (topic 87).
- The alternate popcount-based identity `ffs(x) = popcount(x ^ ~-x)`.

## Source: x86 Bit manipulation instruction set (Wikipedia)

URL: https://en.wikipedia.org/wiki/X86_Bit_manipulation_instruction_set
Fetched: sources/wiki-x86-bitmanip.txt

> While Intel considers POPCNT as part of SSE4.2 and LZCNT as part of BMI1, both Intel and AMD advertise the presence of these two instructions individually. POPCNT has a separate CPUID flag of the same name, and Intel and AMD use AMD's ABM flag to indicate LZCNT support (since LZCNT combined with BMI1 and BMI2 completes the expanded ABM instruction set).

> F3 0F B8 /r
> POPCNT
> Population count

> F3 0F BD /r
> LZCNT
> Leading zeros count

> LZCNT is related to the Bit Scan Reverse (BSR) instruction, but sets the ZF (if the result is zero) and CF (if the source is zero) flags rather than setting the ZF (if the source is zero). Also, it produces a defined result (the source operand size in bits) if the source operand is zero. For a non-zero argument, sum of LZCNT and BSR results is argument bit width minus 1 (for example, if 32-bit argument is 0x000f0000, LZCNT gives 12, and BSR gives 19).

> The encoding of LZCNT is such that if ABM is not supported, then the BSR instruction is executed instead.

> TZCNT
> Count the number of trailing zero bits

> TZCNT is almost identical to the Bit Scan Forward (BSF) instruction, but sets the ZF (if the result is zero) and CF (if the source is zero) flags rather than setting the ZF (if the source is zero). For a non-zero argument, the result of TZCNT and BSF is equal.

> As with LZCNT, the encoding of TZCNT is such that if BMI1 is not supported, then the BSF instruction is executed instead.

> Intel Nehalem processors and newer (like Sandy Bridge, Ivy Bridge) (POPCNT supported)

> Intel Haswell processors and newer (like Skylake, Broadwell) (ABM, BMI1 and BMI2 supported)

> Jaguar-based processors and newer (ABM and BMI1 supported)

Contents:
- Exact opcodes: POPCNT (`F3 0F B8 /r`), LZCNT (`F3 0F BD /r`).
- LZCNT vs. BSR relationship, flag differences, defined-on-zero behavior, and the worked example (0x000f0000 → LZCNT=12, BSR=19).
- TZCNT vs. BSF relationship (same shape of difference as LZCNT/BSR).
- Fallback-encoding trick: LZCNT decodes as BSR, TZCNT decodes as BSF, on CPUs lacking ABM/BMI1 — so old binaries still run, just without the defined-on-zero guarantee.
- Hardware support history: POPCNT from Nehalem; ABM/BMI1/BMI2 from Haswell (Intel) and Jaguar/Piledriver/Excavator/Zen (AMD).
