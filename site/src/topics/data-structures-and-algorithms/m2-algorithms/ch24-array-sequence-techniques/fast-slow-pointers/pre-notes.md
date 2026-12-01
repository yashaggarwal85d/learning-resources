- **Singly linked list**: a sequence of nodes where each node holds a value and a single `next`
  reference to the following node (or nothing, at the end). *Where you meet it:* every drawing in
  this topic is a row of nodes connected by `next` arrows, the same structure from earlier in the
  course.
- **Following `.next`**: moving from a node to the node its `next` reference points at. *Where you
  meet it:* both the slow and fast markers do nothing but follow `.next`, one or two times per
  step — that's the entire mechanism.
- **Cycle (in a sequence of pointers)**: a point where following `.next` repeatedly returns to a
  node already visited, instead of eventually reaching the end. *Where you meet it:* the reel's
  whole first half is built around detecting exactly this, without extra memory to remember which
  nodes were already seen.
- **O(1) extra space**: the amount of additional memory an algorithm uses does not grow with the
  size of its input. *Where you meet it:* this is the entire reason the fast/slow technique is
  interesting — a hash set of visited nodes would solve the same problem, but costs O(n) memory
  instead.
- **Array index as a pointer**: in this topic's duplicate-number application, an array value is
  treated not as data to compare, but as the index of another array slot to jump to next. *Where
  you meet it:* the array `[1, 3, 4, 2, 2]` is drawn as a set of boxes with arrows, each arrow
  going from a box to the box named by its own value — the same "follow the next pointer" idea,
  built out of ordinary array indexing instead of a `next` field.
