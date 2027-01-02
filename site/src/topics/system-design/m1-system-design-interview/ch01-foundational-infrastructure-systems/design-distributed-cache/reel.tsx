import type { Reel } from '../../../../../reels/types';
import * as S from './scenes';

// Design a Distributed Cache, in the interview's order: problem, requirements, scale, data and API, architecture, deep
// dives (placement, eviction, writes, stampede, stale set, dead node), defence. Numbers: examples.py and lab/cache_lab.py.
const reel: Reel = {
  steps: [
    {
      title: 'Hits fall from 99% to 98%. The database falls over.',
      body: (
        <>
          A cache answers 99% of reads, and a database that can do 20,000 a second handles the rest. A deploy shortens one expiry and hits slip to 98%. That
          looks like nothing. But misses went from 1% to 2%, so the database now gets twice the load: 34,722 reads a second.
        </>
      ),
      duration: 4.6,
      fig: 'one point of hit rate',
      Visual: S.Hook,
    },
    {
      title: 'Requirements: fast, allowed to forget, never in the way',
      body: (
        <>
          Keep it to get, set with an expiry, and delete. Cut transactions, range queries and durability: this is a copy, and the database has the truth. Three targets
          decide the design: 99% hits, under 1 ms at p99, and a database that survives losing any one cache node.
        </>
      ),
      duration: 5.2,
      fig: 'scope and targets',
      Visual: S.Requirements,
    },
    {
      title: 'Scale: how many nodes?',
      body: (
        <>
          The same platform: 347,222 requests a second at peak. Assume each reads 5 cached items: 1,736,111 reads a second. One Redis process served over 92,000 a second in our lab, so we
          plan 80,000 each. That is 22 nodes for the reads. Next question: does the data fit in them?
        </>
      ),
      duration: 4.6,
      fig: 'estimate ladder',
      Visual: S.Ladder,
    },
    {
      title: 'Predict: how much must fit for 99% hits?',
      body: <>1 billion items of 1 KB, some far more popular than others. Caching the top 10% already gives 89% hits. What share of the items gives 99%?</>,
      duration: 2.8,
      fig: 'hits against memory',
      predict: {
        options: [{ label: 'About 11%' }, { label: 'About 20%' }, { label: 'About 81%', correct: true }],
        explain: (
          <>
            The popular items are quick wins. After that, each extra point needs many items that are rarely read. Here 99% takes 923 GB, or 42 GB on each of 22 nodes. This assumes popularity
            falls as 1/rank and the cache keeps the right items. Real traffic is often more skewed, which needs less.
          </>
        ),
      },
      Visual: S.HitCurve,
    },
    {
      title: 'Data model and API: read, fill, delete',
      body: (
        <>
          A key, a value, an expiry. This is cache-aside: the application asks the cache, and on a miss reads the database and fills the cache. On a write it updates the database first, then
          deletes the key. Delete, not set: two writers can finish in the wrong order, but deleting twice is harmless.
        </>
      ),
      duration: 5.2,
      fig: 'the read path, the write path',
      Visual: S.DataAndApi,
    },
    {
      title: 'High-level design: the client knows the node',
      body: (
        <>
          A small library in each API server hashes the key and calls the right node directly. No proxy, so no extra hop. Nodes don&apos;t talk to each other. If one is
          slow or gone, the library gives up quickly and treats it as a miss.
        </>
      ),
      duration: 4.8,
      fig: 'the architecture',
      takeaway: 'A cache holds copies, so it may forget. The database must survive that.',
      Visual: S.HighLevel,
    },
    {
      title: 'Predict: add one node, how many keys move?',
      body: <>Each key lives on node hash(key) mod 22. You add a 23rd node, so it becomes mod 23. How many keys now live on a different node?</>,
      duration: 2.6,
      fig: 'hash mod N',
      predict: {
        options: [{ label: 'About 4%' }, { label: 'About half' }, { label: 'About 96%', correct: true }],
        explain: (
          <>
            A key stays only if both remainders agree, which is 1 key in 23. Every other lookup goes to a node that has never seen it. You added capacity and
            emptied the cache.
          </>
        ),
      },
      Visual: S.Modulo,
    },
    {
      title: 'Consistent hashing: one new node, 4.3% of keys',
      body: (
        <>
          Put nodes and keys on one circle. A key belongs to the next node clockwise. A new node takes only the keys just before it, 1 in 23, and nothing else moves. With one point each the shares are
          very uneven: our fullest node had 3.9 times its share. With 150 points each, 1.2 times.
        </>
      ),
      duration: 4.8,
      fig: 'the ring',
      takeaway: 'On a hash ring, adding a node moves only the keys that node takes.',
      Visual: S.RingScene,
    },
    {
      title: 'Eviction: one scan costs LRU 14 points',
      body: (
        <>
          When memory is full, something must go. LRU drops what was read longest ago. LFU drops what is read least often. A nightly job reads every item once: LRU keeps those useless
          items and throws out popular ones, 71.8% to 58.1%. LFU barely moves. An expiry does a different job: it limits how old a value can get.
        </>
      ),
      duration: 5,
      fig: 'hit rate, before and during a scan',
      Visual: S.Eviction,
    },
    {
      title: 'Writes: three orders, three things to lose',
      body: (
        <>
          Cache-aside writes the database, then deletes the key: the next read is slow. Write-through updates both before answering: every write pays for both. Write-behind answers from memory and saves later: fastest, but a node that
          saves every 5 seconds at 2,000 writes a second can lose 10,000 of them.
        </>
      ),
      duration: 5,
      fig: 'who is written first',
      takeaway: 'Write-behind is fast because it confirms writes it can still lose.',
      Visual: S.WritePolicies,
    },
    {
      title: 'Predict: the hottest key expires',
      body: <>200 clients keep reading one key. Rebuilding it takes the database 200 ms. The key expires. How many rebuilds run at once?</>,
      duration: 2.6,
      fig: 'cache stampede',
      predict: {
        options: [{ label: 'One' }, { label: 'About 10' }, { label: 'All 200', correct: true }],
        explain: (
          <>
            For 200 ms the key is missing, so every client that looks starts its own rebuild. We ran it: 200 at once, each time. With a lock in the cache, one client rebuilds and the others wait briefly: 1.
            Facebook&apos;s version, leases, cut peak database queries on such keys from 17K to 1.3K a second.
          </>
        ),
      },
      takeaway: 'A missing hot key needs one rebuild. Let one client do it.',
      Visual: S.Stampede,
    },
    {
      title: 'Better: refresh before it expires',
      body: (
        <>
          A lock still makes readers wait. So use two expiries. After the soft one, a single client refreshes while everyone keeps reading the old value. The hard one is the real limit. Without a lock, readers can each refresh early at random: our test peaked at 6
          rebuilds, not 200. And add jitter, so keys filled together don&apos;t expire together.
        </>
      ),
      duration: 5,
      fig: 'soft and hard expiry',
      Visual: S.SoftTtl,
    },
    {
      title: 'Predict: what does the cache hold now?',
      body: <>Client A misses and reads 42 from the database. B writes 43 and deletes the key. Then A&apos;s slow fill arrives. What is in the cache?</>,
      duration: 3.2,
      fig: 'the late fill',
      predict: {
        options: [{ label: '43' }, { label: 'Nothing' }, { label: '42', correct: true }],
        explain: (
          <>
            The delete came too early: there was nothing to delete yet. 42 now stays until it expires. The fix is a lease: a miss gives A a token, B&apos;s delete cancels it, and the cache refuses A&apos;s
            fill. Keep an expiry on every key anyway, as the limit on any bug like this.
          </>
        ),
      },
      takeaway: 'A delete can’t stop a fill that is still on its way. A lease can.',
      Visual: S.LateFill,
    },
    {
      title: 'One node dies: the database gets 5 times its limit',
      body: (
        <>
          22 nodes, so a dead one turns 4.5% of reads into misses: 95,486 a second for a database that can do 20,000. Facebook sends those reads to a small spare pool, about 1% of the servers, which starts helping within minutes. Also limit
          how many queries reach the database, and refuse the rest. A cold start is the same problem on every node at once.
        </>
      ),
      duration: 5,
      fig: 'reads that reach the database',
      takeaway: 'Plan the database for a lost cache node, not for a good day.',
      Visual: S.NodeDies,
    },
    {
      title: 'The whole design, in one breath',
      body: (
        <>
          A library in each server picks the node on a ring. 22 nodes hold 923 GB for 99% hits, evicting by LFU. Writes go to the database, then delete the key. Leases stop stampedes and late fills. A spare pool covers a dead node, and a limit protects the
          database. Every key expires.
        </>
      ),
      duration: 5.6,
      fig: 'the finished design',
      Visual: S.Recap,
    },
    {
      title: 'Defend it: one key, 300,000 reads a second',
      body: <>“A celebrity posts. One key gets 300,000 reads a second, and a node does 80,000. What do you do?”</>,
      duration: 2.6,
      fig: 'the follow-up',
      predict: {
        options: [{ label: 'Add more nodes' }, { label: 'Use LFU eviction' }, { label: 'Copy the key into each server', correct: true }],
        explain: (
          <>
            More nodes don&apos;t help: one key still lives on one node. Let each of the 200 servers keep it in its own memory for 1 second, and the node sees 200 reads a second. The price: a value can be 1 second older. If that is too
            old, copy the key to 4 nodes and delete all 4 on a write.
          </>
        ),
      },
      Visual: S.HotKey,
    },
  ],
};

export default reel;
