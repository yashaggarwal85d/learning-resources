<section data-section="outcomes">

## After this topic you can

- State and prove the invariant that makes an opposite-end two-pointer scan correct on sorted
  data: the pointer that moves is always the one whose every remaining pair with the far side was
  already provably no better than one already measured.
- Apply the same opposite-end shape to a container-style optimization problem, where the goal is a
  maximum rather than an exact match, and state the matching invariant for that version.
- Write a same-direction (read/write) partition or dedup pass and state its own, different
  invariant: what makes it correct is the input's sortedness, not a running sum.

</section>

<section data-section="internals">

## Into the internals

### Why the opposite-ends proof doesn't transfer to the container problem for free

The two proofs look like they should be "the same argument, reused" — both start two pointers at
the ends of a sorted (or otherwise structured) array and move one inward based on a comparison.
They are not the same argument. The target-sum proof is an *equality-seeking* argument: moving the
left pointer right is safe because every pair it would have formed with elements after the
current right position was already shown to be too far from the target the moment the right
pointer last moved past them. The container proof is a *maximization* argument, by induction on
eliminated candidate sets: moving the shorter wall inward is safe not because the discarded pairs
are "wrong," but because every one of them is provably no better than a pair whose area has
already been measured. Lei Mao's elimination proof makes this precise — fixing the shorter of the
two end walls, every pair sharing that wall has an area capped by the one already measured, and
summing the eliminated-candidate counts across every iteration accounts for exactly all `n(n-1)/2`
pairs, with none missed and none double-counted. The two proofs happen to produce code that looks
almost identical; the certificate of correctness underneath is not the same certificate.

</section>

<section data-section="lab">

## In the lab

Run `examples.py`. It solves the opposite-ends pair-sum search on GeeksforGeeks' own instance
(`arr=[-3,-1,0,1,2]`, `target=-2`, found in 2 comparisons instead of the naive 10) and cross-checks
it against brute force on 30 random sorted arrays. It solves container-with-most-water on Lei
Mao's and doocs/leetcode's shared canonical instance (`height=[1,8,6,2,5,4,8,3,7]`, max area 49 in
8 comparisons instead of 36) and cross-checks it against brute force on the same instance and 30
random instances, confirming the two-pointer scan never finds a smaller maximum than the full
scan. It solves the same-direction dedup on algo.monster's own instance
(`nums=[0,0,1,1,1,2,2,3,3,4]`, `k=5`) and cross-checks it against a brute-force dedup on 30 random
sorted arrays with engineered duplicate runs. Finally, it solves a 3Sum instance
(`arr=[-4,-2,-1,0,3,5]`) by fixing each index in turn and running an inner opposite-ends scan,
cross-checking the resulting triple set against brute-force triple enumeration on the same
instance and 20 random instances.

</section>

<section data-section="production">

## In production

### Where this shows up outside interview problems

The opposite-ends and same-direction shapes both appear directly in real systems, not just
interview problems. A database engine's sorted-merge join walks two sorted input streams with
exactly the opposite-ends invariant, advancing whichever side's current key is smaller, for the
same reason the pair-sum search advances whichever side's current sum is too small or too large —
every row it skips past is providably unable to match anything still ahead on the other side. A
line-based diff or log-merge tool uses the same-direction shape: a read pointer scanning the
incoming sorted stream, a write pointer only advancing when the content actually changes, exactly
the invariant that makes the dedup pass correct. Recognizing which of the two shapes a problem
needs — pointers converging toward each other, or one trailing the other in the same direction —
is the practical skill; the code itself is usually only a few lines either way.

</section>

<section data-section="frontier">

## At the frontier

### k-sum nesting, and the unsorted-input trade-off

Fixing one or more outer indices and running an opposite-ends scan inside generalizes past 3Sum to
4Sum and beyond — each additional fixed index adds one more nested loop around the same inner
two-pointer scan, at the cost of one more factor of `n` in the running time. A separate, unbuilt
direction: when the input isn't sorted and can't be sorted first (or sorting would cost more than
it saves), a hash map can replace the second pointer entirely — trading the `O(n log n)` sort (or
the sortedness assumption itself) for `O(n)` extra space, answering the same kind of pair-existence
question without ever needing two ends to converge. Both are named here as the technique's next
steps, not built out in this topic.

</section>

<section data-section="next">

## Where this goes next

Every pointer pair in this topic moved at a fixed relation to the other — toward each other, or
one trailing the other at the same step rate. The next topic asks what happens on purpose when one
pointer moves twice as fast as the other.

</section>
