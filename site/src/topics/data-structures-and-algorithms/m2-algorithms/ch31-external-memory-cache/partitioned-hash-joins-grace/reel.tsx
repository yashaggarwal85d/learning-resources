import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Grace hash join's two-phase partition-then-join structure (Kitsuregawa et al., via Shapiro), its
// I/O-bound shape (the same block-transfer argument as the external-sort chapter), hybrid hash join's
// one-pass saving, partition overflow fixed by recursive re-partitioning, its real limit on a single
// dominant key, and subset-replicate (DeWitt, Naughton, Schneider and Seshadri). The chapter's only topic:
// exactness kept, disk I/O spent, where the last chapter's sketches traded exactness for memory instead.
// Every number is exact and asserted in examples.py.

const reel: Reel = {
  steps: [
    {
      title: 'A build relation too large for memory, joined the plain way, pays a disk read for every probe that misses — is there a way to bound this to a fixed number of passes, however large it grows?',
      body: <>A relation scrolling into a memory box too small to hold it; once full, every new row triggers a disk round trip.</>,
      duration: 3.0,
      fig: 'ThrashHook',
      predict: {
        options: [
          { label: 'No — a build side bigger than memory always costs one disk round trip per probe' },
          { label: 'Yes — the join can be bounded to a fixed, computable number of passes over the data, however large it grows', correct: true },
          { label: 'Only if the relation is already sorted on the join key' },
        ],
        explain: (
          <>
            Yes. The same block-transfer counting argument that bounded external sorting (Chapter 1) applies
            to a join: partition the data until each piece fits in memory, and the number of passes is a
            computable function of the data size, the block size, and the memory budget — not open-ended.
          </>
        ),
      },
      Visual: S.ThrashHook,
    },
    {
      title: 'One hash function splits both relations into corresponding partitions on disk — any two rows that could ever match end up in the same numbered partition.',
      body: <>Both relations streamed through the same hash gate, landing in matching numbered partition boxes on disk.</>,
      duration: 2.8,
      fig: 'GracePhase1Partition',
      Visual: S.GracePhase1Partition,
    },
    {
      title: 'Every partition is read back and joined independently — both relations are written to disk once and read back once, a full extra pass, no matter the memory available.',
      body: <>One partition pair read back from disk, a hash table built from one side, the other streamed through to probe it.</>,
      duration: 3.0,
      fig: 'GracePhase2Join',
      takeaway: 'GRACE writes both relations to disk once and reads them back once, however much memory is available.',
      Visual: S.GracePhase2Join,
    },
    {
      title: 'Doubling the memory budget — does it roughly halve the number of partitioning passes, or change the count some other way?',
      body: <>The same relation's measured pass count at two memory budgets, M and 2M, shown side by side.</>,
      duration: 3.0,
      fig: 'IoPassesVsMemory',
      predict: {
        options: [
          { label: 'Doubling memory roughly halves the number of passes' },
          { label: 'Doubling memory shrinks the base of a logarithm, not the pass count by half — the same shape as external sort', correct: true },
          { label: 'Memory size has no effect on the number of passes' },
        ],
        explain: (
          <>
            The pass count is logarithmic — log base (M/B) of (N/B) — the same block-transfer counting
            argument Chapter 1 used for external sorting. Doubling M at the same N and B here leaves the pass
            count unchanged (2 passes either way); it takes a much larger jump in M to drop a pass, because
            the count is logarithmic in the data-to-memory ratio, not linear in M.
          </>
        ),
      },
      Visual: S.IoPassesVsMemory,
    },
    {
      title: "Hybrid hash join builds the first partition's hash table on the very same pass it partitions on — whatever share of the build relation that resident partition covers never touches disk at all.",
      body: <>The same partitioning pass, but one partition builds straight into a resident hash table instead of cycling through disk.</>,
      duration: 2.8,
      fig: 'HybridResidentPartition',
      takeaway: 'Hybrid hash join saves one full disk pass for whatever share of the build relation its resident partition covers.',
      Visual: S.HybridResidentPartition,
    },
    {
      title: "If a partition's hash table doesn't fit after the first split, it is scanned and partitioned again, recursively — only that partition, and it costs nothing when it never triggers.",
      body: <>One overflowing partition splitting into two smaller ones that each fit, the rest of the partitions untouched.</>,
      duration: 2.8,
      fig: 'PartitionOverflowSplit',
      takeaway: "Recursive re-partitioning fixes an oversized partition for free when there's no skew, since it simply never triggers.",
      Visual: S.PartitionOverflowSplit,
    },
    {
      title: 'Given enough recursive splitting, can an oversized partition always eventually be made to fit in memory?',
      body: <>A partition dominated by one repeated join-key value, split again and again, with that key's rows always landing back together.</>,
      duration: 3.0,
      fig: 'SkewRecursionLimit',
      predict: {
        options: [
          { label: 'Yes — keep splitting enough times and any partition eventually fits' },
          { label: 'No — a single join-key value repeated enough times hashes to the same place every time, however many times it is split', correct: true },
          { label: 'Only if a different hash function is used at each level' },
        ],
        explain: (
          <>
            No. A hash function depends only on the key, so every row sharing one dominant key value lands in
            the same child partition at every level of recursion — the oversized sub-partition never shrinks
            below that key's own row count, no matter how many times it is re-split.
          </>
        ),
      },
      Visual: S.SkewRecursionLimit,
    },
    {
      title: "When a key can't be split smaller, replicate the smaller side's matching rows across however many pieces the larger side's copies were split into instead.",
      body: <>The dominant key's build-side rows fanning out across several pieces as before; the probe side's matching rows copied into every one of those pieces.</>,
      duration: 3.0,
      fig: 'SubsetReplicate',
      takeaway: "When a key can't be split smaller, replicate the smaller side's matching rows instead — subset-replicate, the real fallback.",
      Visual: S.SubsetReplicate,
    },
    {
      title: 'Every sketch in the last chapter traded exactness for space. This topic keeps exactness and spends disk I/O instead, when the data provably cannot fit in memory at all.',
      body: <>GRACE's two phases, hybrid's resident partition, recursive re-partitioning, and subset-replicate — four ideas, one closing line.</>,
      duration: 3.2,
      fig: 'GraceRecap',
      takeaway: 'Every sketch in the last chapter traded exactness for space; this topic keeps exactness and spends disk I/O instead.',
      Visual: S.GraceRecap,
    },
  ],
};

export default reel;
