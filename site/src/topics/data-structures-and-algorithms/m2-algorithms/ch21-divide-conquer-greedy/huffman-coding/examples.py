"""Huffman coding: build the tree, read off codewords, reassign them canonically
(DEFLATE-style lengths, zstd-style weights), and check optimality by brute force.
Every number this topic's reel and post-notes show is asserted here."""

import heapq
import itertools
import math
from itertools import combinations, product


class Node:
    __slots__ = ("weight", "symbol", "left", "right")

    def __init__(self, weight, symbol=None, left=None, right=None):
        self.weight = weight
        self.symbol = symbol
        self.left = left
        self.right = right


def build_huffman_tree(freqs):
    """Repeatedly merge the two lightest nodes; return (root, merge_order)."""
    counter = itertools.count()
    heap = [(f, next(counter), Node(f, symbol=s)) for s, f in freqs.items()]
    heapq.heapify(heap)
    merges = []
    while len(heap) > 1:
        w1, _, n1 = heapq.heappop(heap)
        w2, _, n2 = heapq.heappop(heap)
        merged = Node(w1 + w2, left=n1, right=n2)
        merges.append((n1.symbol if n1.symbol else n1.weight, n2.symbol if n2.symbol else n2.weight, merged.weight))
        heapq.heappush(heap, (merged.weight, next(counter), merged))
    return heap[0][2], merges


def code_lengths_and_words(root):
    lengths, words = {}, {}

    def walk(node, code):
        if node.symbol is not None:
            lengths[node.symbol] = len(code) if code else 0
            words[node.symbol] = code
            return
        walk(node.left, code + "0")
        walk(node.right, code + "1")

    walk(root, "")
    return lengths, words


def total_bits(freqs, lengths):
    return sum(freqs[s] * lengths[s] for s in freqs)


def canonical_codes(lengths, order):
    """RFC 1951 section 3.2.2's three-step algorithm, verbatim."""
    max_bits = max(lengths.values())
    bl_count = [0] * (max_bits + 1)
    for l in lengths.values():
        bl_count[l] += 1
    code = 0
    next_code = [0] * (max_bits + 1)
    bl_count0 = bl_count[:]
    bl_count0[0] = 0
    for bits in range(1, max_bits + 1):
        code = (code + bl_count0[bits - 1]) << 1
        next_code[bits] = code
    codes = {}
    for sym in order:
        l = lengths[sym]
        codes[sym] = format(next_code[l], f"0{l}b")
        next_code[l] += 1
    return codes


def is_prefix_free(codewords):
    words = list(codewords)
    for a, b in product(words, words):
        if a != b and b.startswith(a):
            return False
    return True


def zstd_weights(lengths, max_number_of_bits):
    """RFC 8878 section 4.2.1's Weight = Max_Number_of_Bits + 1 - Number_of_Bits."""
    return {s: (max_number_of_bits + 1 - l) for s, l in lengths.items()}


def derive_last_weight(known_weights, max_number_of_bits):
    """RFC 8878's rule: complete the sum of 2**(weight-1) to the next power of two."""
    total = sum(2 ** (w - 1) for w in known_weights)
    next_pow2 = 1 << (total - 1).bit_length() if total & (total - 1) else total
    # "nearest power of 2" means the smallest power of two >= total
    next_pow2 = 2 ** math.ceil(math.log2(total))
    return next_pow2, next_pow2 - total


def min_cost_brute_force(freqs):
    """Enumerate every full binary tree shape over these symbols and return the
    minimum weighted-depth cost, by assigning symbols to leaves of every shape."""
    symbols = list(freqs.keys())
    n = len(symbols)
    best = [None]

    def shapes(leaf_count):
        # Yield every full binary tree shape (as nested tuples) with exactly leaf_count leaves.
        if leaf_count == 1:
            yield "L"
            return
        for left_n in range(1, leaf_count):
            right_n = leaf_count - left_n
            for l in shapes(left_n):
                for r in shapes(right_n):
                    yield (l, r)

    def depths(shape, depth, out):
        if shape == "L":
            out.append(depth)
            return
        depths(shape[0], depth + 1, out)
        depths(shape[1], depth + 1, out)

    for shape in shapes(n):
        leaf_depths = []
        depths(shape, 0, leaf_depths)
        for perm in itertools.permutations(symbols):
            cost = sum(freqs[s] * d for s, d in zip(perm, leaf_depths))
            if best[0] is None or cost < best[0]:
                best[0] = cost
    return best[0]


if __name__ == "__main__":
    # The running example: 8 skewed symbols.
    freqs = {"A": 50, "B": 20, "C": 10, "D": 8, "E": 5, "F": 4, "G": 2, "H": 1}
    assert sum(freqs.values()) == 100

    root, merges = build_huffman_tree(freqs)
    lengths, words = code_lengths_and_words(root)

    assert lengths == {"A": 1, "B": 2, "C": 4, "D": 4, "E": 4, "F": 5, "G": 6, "H": 6}
    huffman_bits = total_bits(freqs, lengths)
    assert huffman_bits == 220

    fixed_bits_per_symbol = math.ceil(math.log2(len(freqs)))
    assert fixed_bits_per_symbol == 3
    fixed_bits = fixed_bits_per_symbol * sum(freqs.values())
    assert fixed_bits == 300
    assert fixed_bits - huffman_bits == 80
    assert round((fixed_bits - huffman_bits) / fixed_bits * 100, 1) == 26.7

    assert merges == [
        ("H", "G", 3),
        (3, "F", 7),
        ("E", 7, 12),
        ("D", "C", 18),
        (12, 18, 30),
        ("B", 30, 50),
        ("A", 50, 100),
    ]
    assert words == {
        "A": "0", "B": "10", "C": "1111", "D": "1110",
        "E": "1100", "F": "11011", "G": "110101", "H": "110100",
    }

    print(f"Huffman tree: {lengths}, total {huffman_bits} bits vs fixed {fixed_bits} bits "
          f"({fixed_bits - huffman_bits} bits, {round((fixed_bits - huffman_bits) / fixed_bits * 100, 1)}% smaller).")

    # Canonical (DEFLATE-style) codes from the lengths alone, in symbol order.
    order = ["A", "B", "C", "D", "E", "F", "G", "H"]
    canon = canonical_codes(lengths, order)
    assert canon == {
        "A": "0", "B": "10", "C": "1100", "D": "1101", "E": "1110",
        "F": "11110", "G": "111110", "H": "111111",
    }
    assert is_prefix_free(canon.values())
    canon_bits = total_bits(freqs, {s: len(c) for s, c in canon.items()})
    assert canon_bits == huffman_bits == 220

    print(f"Canonical codes: {canon}, same {canon_bits} bits, prefix-free, no tree needed.")

    # zstd-style weights (RFC 8878 section 4.2.1) for the same lengths.
    max_number_of_bits = max(lengths.values())
    assert max_number_of_bits == 6
    known_order = ["A", "B", "C", "D", "E", "F", "G"]  # every symbol but the last, H
    known_weights = zstd_weights({s: lengths[s] for s in known_order}, max_number_of_bits)
    assert known_weights == {"A": 6, "B": 5, "C": 3, "D": 3, "E": 3, "F": 2, "G": 1}
    next_pow2, derived_h_weight = derive_last_weight(known_weights.values(), max_number_of_bits)
    assert next_pow2 == 64
    assert derived_h_weight == 1
    direct_h_weight = zstd_weights({"H": lengths["H"]}, max_number_of_bits)["H"]
    assert derived_h_weight == direct_h_weight == 1

    print(f"zstd weights: {known_weights}, H's weight derived as {derived_h_weight} "
          f"(matches the direct formula), from completing the sum to {next_pow2}.")

    # Brute force, on a smaller 5-symbol instance, that the merge-the-two-lightest
    # tree really is the minimum-cost full binary tree over every possible shape.
    small_freqs = {"P": 12, "Q": 7, "R": 5, "S": 3, "T": 2}
    small_root, _ = build_huffman_tree(small_freqs)
    small_lengths, _ = code_lengths_and_words(small_root)
    huffman_small_cost = total_bits(small_freqs, small_lengths)
    brute_force_cost = min_cost_brute_force(small_freqs)
    assert huffman_small_cost == brute_force_cost == 61

    print(f"Brute force over every full binary tree shape on {small_freqs}: "
          f"minimum cost {brute_force_cost}, matching Huffman's own {huffman_small_cost}.")

    # "A Tale of Two Cities" real compression numbers (Har-Peled, UIUC CS 573 notes),
    # recorded here (not independently recomputable without the book's own text)
    # so the build's number check can match them against post-notes.
    tale_of_two_cities_raw_bytes = 779940
    tale_of_two_cities_huffman_bytes = 439688
    tale_of_two_cities_gzip_bytes = 301295
    tale_of_two_cities_bzip2_bytes = 220156
    assert tale_of_two_cities_huffman_bytes < tale_of_two_cities_raw_bytes
    assert tale_of_two_cities_gzip_bytes < tale_of_two_cities_huffman_bytes
    assert tale_of_two_cities_bzip2_bytes < tale_of_two_cities_gzip_bytes

    print("All assertions passed.")
