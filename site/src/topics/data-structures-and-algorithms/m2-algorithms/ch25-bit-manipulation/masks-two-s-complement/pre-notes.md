- **Two's-complement representation**: the standard way signed integers are stored in binary, in
  which a negative number is represented by inverting every bit of its positive counterpart and
  adding one. *Where you meet it:* the reel derives `x & -x` directly from this representation
  rather than re-explaining what two's complement is — this is the one piece of background the
  reel assumes.
- **Bitwise AND, OR, XOR, NOT**: the four basic per-bit logical operators this topic's masks are
  built from. *Where you meet it:* every trick in this topic is one shifted mask combined with
  exactly one of these.
- **A fixed-width machine word**: a value stored in a specific, unchanging number of bits (8, 32,
  64), inherited from this chapter's own framing. *Where you meet it:* every trick here assumes a
  fixed width — none of them is shown generalizing to an arbitrary-precision integer.
- **Bit index, counted from the least significant bit**: bit 0 is the rightmost bit, the one
  representing 2 to the power of 0. *Where you meet it:* every shifted mask (`1 << k`) in this
  topic is built by counting from that same position.
