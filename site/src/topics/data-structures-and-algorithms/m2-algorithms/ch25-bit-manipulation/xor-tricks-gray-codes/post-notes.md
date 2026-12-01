<section data-section="outcomes">

## After this topic you can

- Solve the single-number class of problem using only XOR's self-inverse property, and explain why
  the fold's order never matters.
- State precisely why the XOR swap corrupts aliased operands, and recognize when two references
  could alias before applying it.
- Construct a Gray code sequence from the reflect-and-prefix rule, and verify the single-bit-
  transition property, including the wraparound, on the result.

</section>

<section data-section="internals">

## Into the internals

### Decoding a Gray code back to binary

The forward direction (binary to Gray) is a single XOR: `g = b ^ (b >> 1)`. The reverse direction
can't be done with one shift, because each binary bit depends on the binary bit above it, not just
on the Gray bit at its own position: `b[i] = g[i] ^ b[i-1]`, computed from the most significant bit
down. That dependency chain is why the straightforward decoder loops once per bit, XORing in the
shrinking mask on every pass. A faster variant exists for Gray codes of 32 bits or fewer: XOR the
number with itself shifted right by 16, then 8, then 4, then 2, then 1 — a parallel prefix-XOR that
finishes in five steps instead of up to thirty-two, because each step already combines bits that
the previous step's XOR touched.

### Why the XOR swap rarely earns its keep

The historical case for the XOR swap was register allocation: on an architecture starved for
registers, swapping two register's contents without needing a third free register could avoid
spilling a value to memory. That's a real, narrow win. On a modern CPU it mostly isn't one: moving
a value between registers is often free (register renaming eliminates the move instead of actually
executing it), and the three XORs in sequence each depend on the previous one's result, so they
can't be reordered or run in parallel the way independent instructions could be. A plain
three-line swap with a temporary variable usually compiles to something at least as fast, with none
of the aliasing risk.

</section>

<section data-section="lab">

## In the lab

Run `examples.py`. It folds many random lists (each with a random number of pairs and one
unpaired value) with XOR and cross-checks the result against a `collections.Counter`-based
solution; folds the worked `[4, 1, 2, 1, 2]` instance in every one of its 120 permutations and
confirms they all land on the same answer; runs the three-line XOR swap on random integer pairs and
confirms it matches a plain tuple swap; simulates the aliased-cell case (both operands the same
storage location) over random starting values and confirms it always zeroes, then confirms a
guarded version leaves the value unchanged; and checks the Gray code round trip, the
reflect-and-prefix construction against the closed-form formula, and the single-bit adjacency
property (including the wraparound) for every width from 1 to 8 bits.

</section>

<section data-section="production">

## In production

### Where the aliasing trap actually bites

The XOR swap rarely appears written out by hand anymore, but the same trap reappears whenever code
swaps two elements of a collection by index — `arr[i], arr[j] = arr[j], arr[i]` is safe in a
language with real tuple assignment, but a hand-rolled three-XOR version of that same swap corrupts
the element whenever `i` and `j` happen to be equal at runtime, which is exactly the case a careless
implementation is least likely to test for, since it looks like it should be a harmless no-op.

### Why a rotary encoder needs the single-bit property physically

A plain binary counter changes several bits at once between some consecutive values (going from 3,
`011`, to 4, `100`, flips all three bits). A mechanical or optical rotary position encoder reads its
bits as physically separate sensors, and those sensors don't all update at exactly the same instant.
Reading mid-transition on an ordinary binary counter can momentarily return a value far from either
the old or the new position. A Gray code bounds that error to at most one step, because only one
bit is ever changing at a time — there is no multi-bit transition to be caught in the middle of.

</section>

<section data-section="next">

## Where this goes next

XOR answered "which one bit (or element) is different." The next topic asks a question that needs
more than a single bit's worth of answer: not which bit, but how many bits, and where the first one
is.

</section>
