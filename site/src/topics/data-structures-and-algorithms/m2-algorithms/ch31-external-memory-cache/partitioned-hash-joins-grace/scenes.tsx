import type { StepCtx } from '../../../../../reels/types';
import { seg, easeOut, easeInOut, easeOutExpo, lerp } from '../../../../../reels/anim';
import { C, Svg, T, Eq, Draw, Bar, Reticle } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md): crema/latte = a relation's rows on disk or in the partitioning pass;
// caramel (focus, white) = the thing the step is answering right now (a resident partition, a locked-on
// dominant key, a reticle); cinnamon = the alternative/second series (the probe side, a second memory
// budget); cherry/cherryText = overflow or failure (an overfull box, a hash-table that can't fit).
// Numbers throughout are examples.py's own: N=1,000,000,000 blocks, passes=2 at M=1,000 and M=2,000, 1 at
// M=1,000,000; Grace I/O 100,000 vs hybrid 90,000 (10,000 saved) at N_R=10,000, N_S=40,000, M=1,000
// resident; overflow partition 1,200 rows / capacity 700 -> children [581, 619]; skewed partition 900
// dominant-key rows + 300 other, 6 recursive splits, largest sub-partition still 902; subset-replicate
// test: 12 hot + 3 cold build rows, 5 hot + 2 cold probe rows, 3 splits, 62 result rows matching brute force.

export function ThrashHook({ t }: StepCtx) {
  const n = 18;
  const scrollK = (t * 60) % 600;
  const memBoxX = 230, memBoxW = 140, memBoxY = 80, memBoxH = 70;
  const fillK = Math.max(0, Math.min(1, t / 1.6));
  const diskFlash = t > 1.6 ? (Math.sin(t * 10) + 1) / 2 : 0;
  return (
    <Svg label="A relation's rows scrolling toward a memory box too small to hold them; once the box fills, every new row triggers a flashing disk round-trip icon." h={360}>
      <T x={300} y={22} s={14} a="middle" f={C.latte}>the build relation, far larger than memory</T>
      {Array.from({ length: n }).map((_, i) => {
        const x = ((i * 36 - scrollK) % 640) - 20;
        return <circle key={i} cx={x} cy={55} r={5} fill={C.crema} />;
      })}
      <rect x={memBoxX} y={memBoxY} width={memBoxW} height={memBoxH} rx={6} fill="none" stroke={C.latte} strokeWidth={1.5} />
      <rect
        x={memBoxX + 4}
        y={memBoxY + memBoxH - 4 - (memBoxH - 8) * fillK}
        width={memBoxW - 8}
        height={(memBoxH - 8) * fillK}
        fill={C.caramel}
        opacity={0.8}
      />
      <T x={300} y={memBoxY + memBoxH + 18} s={14} a="middle" f={C.latte}>memory</T>
      {t > 1.6 && (
        <T x={300} y={235} s={20} a="middle" f={C.cherryText} o={0.5 + diskFlash * 0.5}>disk round trip</T>
      )}
      <T x={300} y={288} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.1, 2.5))}>can this be bounded to a fixed number</T>
      <T x={300} y={308} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.1, 2.5))}>of passes, however large it grows?</T>
    </Svg>
  );
}

export function GracePhase1Partition({ t }: StepCtx) {
  const k = 5;
  const rRows = Array.from({ length: 15 }).map((_, i) => ({ id: i, bucket: i % k }));
  const sRows = Array.from({ length: 15 }).map((_, i) => ({ id: i, bucket: (i + 2) % k }));
  const rK = easeOut(seg(t, 0.1, 1.3));
  const sK = easeOut(seg(t, 1.5, 2.6));
  const boxX = (i: number) => 70 + i * 100;
  return (
    <Svg label="Rows of relation R, then relation S, streamed through the same hash gate, each landing in one of five numbered partition boxes on disk; matching numbers hold rows that could match each other." h={360}>
      <T x={300} y={24} s={14} a="middle" f={C.latte}>the same hash function splits both relations</T>
      {Array.from({ length: k }).map((_, i) => (
        <g key={i}>
          <rect x={boxX(i) - 38} y={200} width={76} height={90} rx={6} fill="none" stroke={C.mocha} strokeWidth={1.5} />
          <T x={boxX(i)} y={310} s={14} a="middle" f={C.latte}>p{i}</T>
        </g>
      ))}
      {rRows.map((row, i) => {
        const show = Math.min(1, Math.max(0, rK * rRows.length - i));
        const landed = show > 0.95;
        return (
          <circle
            key={`r${row.id}`}
            cx={landed ? boxX(row.bucket) - 20 + (row.id % 4) * 12 : 300}
            cy={landed ? 260 - Math.floor(row.id / 4) * 14 : 70}
            r={4.5}
            fill={C.crema}
            opacity={show}
          />
        );
      })}
      {sRows.map((row, i) => {
        const show = Math.min(1, Math.max(0, sK * sRows.length - i));
        const landed = show > 0.95;
        return (
          <circle
            key={`s${row.id}`}
            cx={landed ? boxX(row.bucket) + 10 + (row.id % 4) * 8 : 300}
            cy={landed ? 230 - Math.floor(row.id / 4) * 10 : 70}
            r={3.5}
            fill={C.cinnamon}
            opacity={show}
          />
        );
      })}
      <T x={300} y={336} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.7, 3.0))}>
        R (large) and S (small) land in corresponding partitions
      </T>
    </Svg>
  );
}

export function GracePhase2Join({ t }: StepCtx) {
  const buildRows = [0.15, 0.3, 0.45, 0.6, 0.75];
  const probeRows = [0.2, 0.35, 0.5, 0.65, 0.8, 0.92];
  const matchSet = new Set([1, 2, 4]);
  const loadK = easeOut(seg(t, 0.1, 1.0));
  const probeK = easeOut(seg(t, 1.2, 2.4));
  const doneAt = 12;
  const counter = Math.min(doneAt, Math.round(lerp(0, doneAt, easeOut(seg(t, 2.5, 2.9)))));
  return (
    <Svg label="One partition pair read back from disk: a hash table built from R's rows, S's rows streamed through to probe it, matches lighting up; a counter shows all partitions done." h={360}>
      <T x={300} y={24} s={14} a="middle" f={C.latte}>partition i read back and joined, in memory</T>
      <rect x={100} y={60} width={120} height={160} rx={6} fill="none" stroke={C.latte} strokeWidth={1.5} />
      <T x={160} y={48} s={14} a="middle" f={C.crema}>R_i hash table</T>
      {buildRows.map((h, i) => (
        <circle key={i} cx={160} cy={70 + h * 140} r={5} fill={C.crema} opacity={loadK} />
      ))}
      <T x={420} y={48} s={14} a="middle" f={C.cinnamon}>S_i, streamed through</T>
      {probeRows.map((h, i) => {
        const show = Math.min(1, Math.max(0, probeK * probeRows.length - i));
        const matched = matchSet.has(i);
        return (
          <circle
            key={i}
            cx={420}
            cy={70 + h * 140}
            r={5}
            fill={matched ? C.caramel : C.cinnamon}
            opacity={show}
          />
        );
      })}
      <T x={300} y={260} s={14} a="middle" f={C.crema} o={probeK}>matches emitted where probe meets a resident row</T>
      <T x={300} y={300} s={16} a="middle" f={C.caramel} w={700} o={easeOut(seg(t, 2.5, 2.9))}>{counter} / {doneAt} partitions done</T>
    </Svg>
  );
}

export function IoPassesVsMemory({ t }: StepCtx) {
  const passesM1 = 2, passesM2 = 2, passesSquared = 1;
  const kLeft = easeOut(seg(t, 0.4, 1.2));
  const kRight = easeOut(seg(t, 1.4, 2.2));
  const kSquared = easeOut(seg(t, 2.4, 3.0));
  return (
    <Svg label="Two pass counts at memory M and memory 2M, both showing 2 passes; a third count at a much larger, squared memory budget shows only 1 pass -- the pass count is logarithmic, not linear, in memory." h={360}>
      <T x={300} y={22} s={14} a="middle" f={C.latte}>N = 1,000,000,000 blocks, two memory budgets</T>
      <T x={150} y={90} s={14} a="middle" f={C.crema}>M = 1,000</T>
      <T x={150} y={150} s={30} a="middle" f={C.caramel} w={700} o={kLeft}>{passesM1}</T>
      <T x={150} y={185} s={14} a="middle" f={C.latte}>passes</T>
      <T x={450} y={90} s={14} a="middle" f={C.cinnamon}>M = 2,000 (doubled)</T>
      <T x={450} y={150} s={30} a="middle" f={C.caramel} w={700} o={kRight}>{passesM2}</T>
      <T x={450} y={185} s={14} a="middle" f={C.latte}>passes</T>
      <Draw pts={[[300, 60], [300, 200]]} t={t} from={0} to={0.1} stroke={C.mocha} w={1} pen={false} />
      <T x={300} y={250} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 1.3, 1.7))}>doubling M did not drop the pass count</T>
      <T x={300} y={280} s={14} a="middle" f={C.crema} o={kSquared}>M = 1,000,000 (squared): {passesSquared} pass</T>
    </Svg>
  );
}

export function HybridResidentPartition({ t }: StepCtx) {
  const residentK = easeOut(seg(t, 0.2, 1.2));
  const cycleT = (t * 1.2) % 1;
  const ioSaved = 10_000;
  return (
    <Svg label="One partition builds straight into a resident in-memory hash table and stays lit; the remaining partitions still cycle out to disk and back; a measured I/O comparison shows the saved transfers." h={360}>
      <T x={300} y={22} s={14} a="middle" f={C.latte}>partition 0 stays resident; the rest still cycle to disk</T>
      <rect x={60} y={80} width={110} height={90} rx={6} fill="none" stroke={C.caramel} strokeWidth={2} />
      <T x={115} y={68} s={14} a="middle" f={C.caramel}>p0 (resident)</T>
      <circle cx={115} cy={125} r={7} fill={C.caramel} opacity={0.4 + residentK * 0.6} />
      {[1, 2, 3].map((i) => {
        const x = 230 + i * 110;
        const diskY = 240 + Math.sin((cycleT + i * 0.3) * Math.PI * 2) * 12;
        return (
          <g key={i}>
            <rect x={x - 35} y={80} width={70} height={60} rx={5} fill="none" stroke={C.mocha} strokeWidth={1.2} />
            <T x={x} y={68} s={14} a="middle" f={C.latte}>p{i}</T>
            <circle cx={x} cy={diskY} r={4} fill={C.latte} opacity={0.7} />
          </g>
        );
      })}
      <T x={300} y={185} s={14} a="middle" f={C.latte}>disk band (write + read, every pass)</T>
      <T x={300} y={280} s={15} a="middle" f={C.crema} o={easeOut(seg(t, 1.5, 1.9))}>Grace: 100,000 block transfers</T>
      <T x={300} y={305} s={15} a="middle" f={C.caramel} o={easeOut(seg(t, 2.0, 2.4))}>hybrid: 90,000 — {ioSaved.toLocaleString('en-US')} saved</T>
    </Svg>
  );
}

export function PartitionOverflowSplit({ t }: StepCtx) {
  const overflowRows = 1_200, capacity = 700;
  const childA = 581, childB = 619;
  const pulseK = Math.max(0, Math.sin(t * 6)) * (t < 1.0 ? 1 : 0);
  const splitK = easeOut(seg(t, 1.1, 2.0));
  return (
    <Svg label="One partition's hash table overflowing memory, pulsing red, then splitting into two smaller partitions that each fit, with the original oversized one crossed out." h={360}>
      <T x={300} y={22} s={14} a="middle" f={C.latte}>partition holds 1,200 rows; capacity is 700</T>
      <T x={300} y={60} s={14} a="middle" f={C.cherryText} o={t < 1.4 ? 1 : 0.2}>{overflowRows} rows — overflow</T>
      <g opacity={t < 1.4 ? 1 : 0.2}>
        <rect x={220} y={80} width={160} height={70} rx={6} fill="none" stroke={C.cherryText} strokeWidth={2} opacity={0.5 + pulseK * 0.5} />
        <line x1={230} y1={90} x2={370} y2={140} stroke={C.cherryText} strokeWidth={2} opacity={t > 1.0 ? 0.6 : 0} />
      </g>
      <g opacity={splitK}>
        <rect x={140} y={200} width={130} height={60} rx={6} fill="none" stroke={C.caramel} strokeWidth={1.5} />
        <T x={205} y={235} s={15} a="middle" f={C.caramel}>{childA} rows</T>
        <rect x={330} y={200} width={130} height={60} rx={6} fill="none" stroke={C.caramel} strokeWidth={1.5} />
        <T x={395} y={235} s={15} a="middle" f={C.caramel}>{childB} rows</T>
      </g>
      <T x={300} y={290} s={14} a="middle" f={C.latte} o={splitK}>both now fit under the capacity of {capacity}</T>
    </Svg>
  );
}

export function SkewRecursionLimit({ t }: StepCtx) {
  const dominant = 900, other = 300, depth = 6, largest = 902;
  const splitK = easeOut(seg(t, 0.3, 1.4));
  const resultK = easeOut(seg(t, 1.8, 2.5));
  return (
    <Svg label="A partition dominated by one repeated key's 900 rows, split again and again across six recursion levels; the dominant key's rows always land back together, and the largest sub-partition stays at 902 rows." h={360}>
      <T x={300} y={22} s={14} a="middle" f={C.latte}>one key accounts for {dominant} of {dominant + other} rows</T>
      {Array.from({ length: depth }).map((_, level) => {
        const show = Math.min(1, Math.max(0, splitK * depth - level));
        const y = 60 + level * 30;
        return (
          <g key={level} opacity={show}>
            <circle cx={300} cy={y} r={7} fill={C.caramel} />
            <T x={340} y={y + 4} s={14} f={C.latte}>s{level + 1}</T>
          </g>
        );
      })}
      <T x={300} y={260} s={15} a="middle" f={C.cherryText} o={resultK}>largest sub-partition after {depth} splits: {largest} rows</T>
      <T x={300} y={290} s={14} a="middle" f={C.latte} o={resultK}>never below the dominant key's own row count</T>
    </Svg>
  );
}

export function SubsetReplicate({ t }: StepCtx) {
  const splits = 3;
  const hotBuild = 12, hotProbe = 5, coldPairs = 2, total = 62;
  const fanK = easeOut(seg(t, 0.2, 1.2));
  const replicateK = easeOut(seg(t, 1.4, 2.4));
  return (
    <Svg label="The dominant key's build-side rows fanning out across three pieces; the probe side's matching rows copied into every one of those pieces; a result count of 62, matching a brute-force join." h={360}>
      <T x={300} y={22} s={14} a="middle" f={C.latte}>hot key: {hotBuild} build rows split, {hotProbe} probe rows replicated</T>
      {Array.from({ length: splits }).map((_, i) => {
        const x = 130 + i * 170;
        const show = Math.min(1, Math.max(0, fanK * splits - i));
        return (
          <g key={i} opacity={show}>
            <rect x={x - 60} y={70} width={120} height={100} rx={6} fill="none" stroke={C.mocha} strokeWidth={1.5} />
            <T x={x} y={60} s={14} a="middle" f={C.latte}>piece {i}</T>
            {Array.from({ length: 4 }).map((_, r) => (
              <circle key={`b${r}`} cx={x - 30 + r * 15} cy={100} r={4} fill={C.crema} />
            ))}
            {Array.from({ length: hotProbe }).map((_, r) => (
              <circle
                key={`p${r}`}
                cx={x - 40 + r * 16}
                cy={140}
                r={4}
                fill={C.caramel}
                opacity={replicateK}
              />
            ))}
          </g>
        );
      })}
      <T x={300} y={200} s={14} a="middle" f={C.caramel} o={replicateK}>probe rows replicated into every piece</T>
      <T x={300} y={260} s={16} a="middle" f={C.crema} w={700} o={easeOut(seg(t, 2.5, 2.9))}>{total} rows</T>
      <T x={300} y={290} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.5, 2.9))}>matches a brute-force join exactly</T>
    </Svg>
  );
}

export function GraceRecap({ t }: StepCtx) {
  const icons = [
    { label: 'GRACE', sub: 'two phases' },
    { label: 'hybrid', sub: 'resident' },
    { label: 'recursion', sub: 'free split' },
    { label: 'replicate', sub: 'fallback' },
  ];
  return (
    <Svg label="Four small icons in sequence -- GRACE's two phases, hybrid's resident partition, recursive re-partitioning, and subset-replicate -- each locking in, with the chapter's closing line underneath." h={360}>
      <T x={300} y={26} s={14} a="middle" f={C.latte}>exactness kept, disk I/O spent instead</T>
      {icons.map((icon, i) => {
        const x = 90 + i * 140;
        const show = easeOutExpo(seg(t, 0.3 + i * 0.4, 0.3 + i * 0.4 + 0.5));
        return (
          <g key={icon.label} opacity={show}>
            <rect x={x - 60} y={90} width={120} height={70} rx={8} fill={C.roast} stroke={C.mocha} />
            <T x={x} y={122} s={14} a="middle" f={C.crema}>{icon.label}</T>
            <T x={x} y={144} s={13} a="middle" f={C.taupe}>{icon.sub}</T>
          </g>
        );
      })}
      <T x={300} y={225} s={15} a="middle" f={C.crema} o={easeOut(seg(t, 2.2, 2.6))}>the last chapter traded exactness for space</T>
      <T x={300} y={248} s={15} a="middle" f={C.crema} o={easeOut(seg(t, 2.2, 2.6))}>this one spends disk I/O instead</T>
      <T x={300} y={280} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.7, 3.1))}>independent partitions, independent cores</T>
      <T x={300} y={300} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.7, 3.1))}>next: the work-span model</T>
    </Svg>
  );
}
