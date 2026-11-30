- **Edit operations**: insert a character, delete a character, or substitute one character for
  another — the only three moves this topic's table counts. *Where you meet it:* every transition
  in the Wagner–Fischer table is exactly one of these three, or doing nothing when characters
  already match.
- **Word-RAM / machine word** (already introduced in Chapter 1): a fixed-width register a CPU
  operates on in a single step, with bitwise AND/OR/XOR/shift each costing one operation.
  *Where you meet it:* Myers' algorithm packs a whole table column into one of these.
- **Divide-and-conquer** (already introduced, topic 71): solve by splitting a problem into
  independent halves, solving each, and combining. *Where you meet it:* Hirschberg's linear-space
  trick is this exact template, applied inside a dynamic-programming table.
- **Argmax reconstruction** (already introduced, topic 74): recording which choice won at each
  state so the actual answer's path can be walked back afterward. *Where you meet it:* the
  traceback arrows that turn the filled table into an edit script.
