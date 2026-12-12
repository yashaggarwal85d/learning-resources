import type { StepCtx } from '../../../../../reels/types';
import { seg, easeOut, easeInOut } from '../../../../../reels/anim';
import { C, Svg, T, Draw, Plot, Reticle, Bar } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md): crema/latte = structure and secondary labels; taupe = ghost/sparse markers;
// caramel (focus) = the thing being answered; cinnamon = a second series; cherry/cherryText = error/failure.
// Numbers throughout are examples.py's own, on a seed=11, N=20,000 Pareto-tailed latency stream, eps=0.02:
// true p50=17.88, true p999=576.14; GK bound=300, GK measured=39 tuples, GK p999 est=9849.08 (rel_err=1609.5%);
// DDSketch p50 est=18.18 (1.66%), p999 est=567.16 (1.56%), 103 buckets; KLL (k=200) measured=217, shape
// term log log(1/0.01)=2.73, GK's own bound at n=20000 is 300 but at n=2e16 is 1682; t-digest (delta=300)
// p999 est=538.43 (6.55%), 190 centroids.

export function LatencyHook({ t }: StepCtx) {
  const n = 40;
  const reveal = easeOut(seg(t, 0.1, 0.9));
  const sweepMedian = easeInOut(seg(t, 1.0, 1.6));
  const sweepTail = easeInOut(seg(t, 1.9, 2.6));
  const x0 = 50, x1 = 560, y = 180;
  const medianX = x0 + (x1 - x0) * 0.5;
  const tailX = x0 + (x1 - x0) * 0.97;
  return (
    <Svg label="A sorted strip of request latencies, dense near the left median and thinning toward the right tail; a reticle sweeps from the median to the p99.9 mark.">
      <T x={300} y={26} s={13} a="middle" f={C.latte}>a sorted strip of request latencies — dense at the median, sparse at the tail</T>
      {Array.from({ length: n }).map((_, i) => {
        const frac = i / (n - 1);
        const x = x0 + frac * (x1 - x0);
        const density = 1 - frac * 0.75;
        const show = Math.min(1, Math.max(0, reveal * n - i));
        return <circle key={i} cx={x} cy={y} r={2.5 + density * 1.5} fill={C.crema} opacity={show} />;
      })}
      <Draw pts={[[x0, y], [x1, y]]} t={t} from={0} to={0.1} stroke={C.mocha} w={1} pen={false} />
      <Reticle x={medianX - 14} y={y - 22} w={28} h={44} t={t} at={1.3} color={C.caramel} />
      <T x={medianX} y={y + 46} s={13} a="middle" f={C.caramel} o={sweepMedian > 0.3 ? 1 : 0}>p50</T>
      <Reticle x={tailX - 14} y={y - 22} w={28} h={44} t={t} at={2.2} color={C.cherryText} />
      <T x={tailX} y={y + 46} s={13} a="middle" f={C.cherryText} o={sweepTail > 0.3 ? 1 : 0}>p99.9</T>
      <T x={300} y={280} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.7, 3.0))}>
        the same εn-position rank bound protects both marks — does it protect them the same way?
      </T>
    </Svg>
  );
}

export function GKTuples({ t }: StepCtx) {
  const tuples = [
    { v: '12.1', g: 1, d: 0 },
    { v: '15.4', g: 6, d: 1 },
    { v: '17.9', g: 9, d: 2 },
    { v: '22.5', g: 8, d: 1 },
    { v: '33.6', g: 7, d: 0 },
  ];
  const mergeAt = 2.0;
  const mergeK = easeOut(seg(t, mergeAt, mergeAt + 0.4));
  return (
    <Svg label="A row of five kept GK tuples, each labelled with its value, g, and delta; a bracket spans two adjacent tuples that merge when their combined g plus delta stays under the band." h={360}>
      <T x={300} y={26} s={13} a="middle" f={C.latte}>each kept tuple e_i carries (g_i, Δ_i) — rank uncertainty, bounded</T>
      {tuples.map((tup, i) => {
        const reveal = easeOut(seg(t, 0.2 + i * 0.22, 0.5 + i * 0.22));
        const x = 70 + i * 100;
        const spanning = i === 1 || i === 2;
        return (
          <g key={i} opacity={reveal}>
            <rect
              x={x} y={110} width={82} height={70} rx={6}
              fill={C.roast} stroke={spanning && mergeK > 0.3 ? C.caramel : C.mocha} strokeWidth={spanning && mergeK > 0.3 ? 2 : 1}
            />
            <T x={x + 41} y={138} s={15} a="middle" f={C.crema}>{tup.v}</T>
            <T x={x + 41} y={160} s={13} a="middle" f={C.taupe}>g={tup.g}</T>
            <T x={x + 41} y={178} s={13} a="middle" f={C.taupe}>Δ={tup.d}</T>
          </g>
        );
      })}
      <Draw pts={[[170, 95], [370, 95]]} t={t} from={mergeAt} to={mergeAt + 0.3} stroke={C.caramel} w={2} pen={false} />
      <T x={300} y={230} s={13} a="middle" f={C.caramel} o={mergeK}>
        merge when g_i + g_next + Δ_next ≤ εt
      </T>
      <T x={300} y={275} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 2.9))}>
        g + Δ ≤ εt at every kept tuple → any rank query's error ≤ εn
      </T>
    </Svg>
  );
}

export function GKSpaceCost({ t }: StepCtx) {
  const bound = 300, measured = 39;
  const scale = 420 / bound;
  const kBound = easeOut(seg(t, 0.2, 0.9));
  const kMeasured = easeOut(seg(t, 1.1, 1.8));
  return (
    <Svg label="A bound bar of 300 tuples beside a much shorter measured bar of 39 tuples, for GK at epsilon 0.02 on a 20,000-item stream.">
      <T x={300} y={24} s={13} a="middle" f={C.latte}>ε = 0.02, n = 20,000</T>
      <T x={300} y={44} s={13} a="middle" f={C.latte}>the formula's bound vs. the sketch's own measured count</T>
      <T x={80} y={110} s={13} f={C.latte}>bound: O(ε⁻¹ log(εn))</T>
      <Bar x={80} y={120} w={bound * scale * kBound} h={28} full={bound * scale} fill={C.taupe} />
      <T x={80 + bound * scale * kBound + 14} y={140} s={15} f={C.crema}>{Math.round(bound * kBound)}</T>
      <T x={80} y={200} s={13} f={C.latte}>measured tuple count (this run)</T>
      <Bar x={80} y={210} w={measured * scale * kMeasured} h={28} full={bound * scale} fill={C.caramel} />
      <T x={80 + measured * scale * kMeasured + 14} y={230} s={15} f={C.crema}>{Math.round(measured * kMeasured)}</T>
      <T x={300} y={280} s={14} a="middle" f={C.caramel} o={easeOut(seg(t, 2.0, 2.3))}>
        real behaviour sits far under GK's own worst case
      </T>
    </Svg>
  );
}

export function KLLCompactorCascade({ t }: StepCtx) {
  const levels = [
    { cap: 8, filled: 8, y: 80 },
    { cap: 4, filled: 2, y: 150 },
    { cap: 2, filled: 1, y: 220 },
  ];
  const compactAt = 1.3;
  return (
    <Svg label="Three stacked buffers shrinking in capacity from bottom to top; the lowest buffer fills, then randomly drops every other element and hands survivors up to the next level." h={360}>
      <T x={300} y={26} s={13} a="middle" f={C.latte}>a cascade of buffers, each with less capacity than the one below</T>
      {levels.map((lvl, li) => {
        const cellW = 40;
        const x0 = 300 - (lvl.cap * cellW) / 2;
        return (
          <g key={li}>
            <T x={x0 - 20} y={lvl.y + 18} s={13} a="end" f={C.taupe}>level {li}</T>
            {Array.from({ length: lvl.cap }).map((_, c) => {
              const filled = li === 2 ? c < lvl.filled : c < lvl.filled;
              const drop = li === 1 && c % 2 === 1 && easeOut(seg(t, compactAt, compactAt + 0.3));
              return (
                <rect
                  key={c}
                  x={x0 + c * cellW + 3} y={lvl.y} width={cellW - 6} height={26} rx={3}
                  fill={filled ? C.crema : 'none'} stroke={C.mocha} strokeWidth={1.5}
                  opacity={drop ? 1 - drop : 1}
                />
              );
            })}
          </g>
        );
      })}
      <Draw pts={[[320, 148], [320, 110]]} t={t} from={compactAt + 0.3} to={compactAt + 0.6} stroke={C.caramel} w={2} />
      <T x={300} y={280} s={13} a="middle" f={C.caramel} o={easeOut(seg(t, compactAt + 0.7, compactAt + 1.0))}>
        full buffer → coin-flip keeps every other, halves, hands survivors up
      </T>
      <T x={300} y={305} s={13} a="middle" f={C.latte} o={easeOut(seg(t, 2.1, 2.4))}>
        can randomization beat any deterministic algorithm's space,
      </T>
      <T x={300} y={323} s={13} a="middle" f={C.latte} o={easeOut(seg(t, 2.1, 2.4))}>
        for the same guarantee?
      </T>
    </Svg>
  );
}

export function KLLOptimal({ t }: StepCtx) {
  const gkAtSmall = 300, gkAtVast = 1682, kllShape = 2.73;
  const scale = 420 / gkAtVast;
  const kSmall = easeOut(seg(t, 0.2, 0.8));
  const kVast = easeOut(seg(t, 1.0, 1.9));
  const kKll = easeOut(seg(t, 2.1, 2.6));
  return (
    <Svg label="GK's bound bar growing from 300 at n=20,000 to 1,682 as n grows to 2e16, next to a flat, tiny bar for KLL's shape term log log(1 over delta), which does not depend on n." h={380}>
      <T x={300} y={26} s={13} a="middle" f={C.latte}>GK's bound keeps growing with n — KLL's shape term never does</T>
      <T x={80} y={95} s={13} f={C.latte}>GK bound at n = 20,000</T>
      <Bar x={80} y={105} w={gkAtSmall * scale * kSmall} h={24} full={gkAtVast * scale} fill={C.taupe} />
      <T x={80 + gkAtSmall * scale * kSmall + 12} y={122} s={14} f={C.crema}>{Math.round(gkAtSmall * kSmall)}</T>
      <T x={80} y={165} s={13} f={C.latte}>GK bound at n = 2×10¹⁶</T>
      <Bar x={80} y={175} w={gkAtVast * scale * kVast} h={24} full={gkAtVast * scale} fill={C.cherry} />
      <T x={80 + gkAtVast * scale * kVast + 12} y={192} s={14} f={C.cherryText}>{Math.round(gkAtVast * kVast)}</T>
      <T x={80} y={235} s={13} f={C.latte}>KLL shape term log log(1/δ), δ=0.01 — any n</T>
      <Bar x={80} y={245} w={Math.max(4, kllShape * 30 * kKll)} h={24} full={gkAtVast * scale} fill={C.caramel} />
      <T x={80 + Math.max(4, kllShape * 30 * kKll) + 12} y={262} s={14} f={C.crema}>{(kllShape * kKll).toFixed(2)}</T>
      <T x={300} y={320} s={14} a="middle" f={C.caramel} o={easeOut(seg(t, 2.8, 3.1))}>
        the top log log(1/δ) compactors keep full capacity — the rest shrink
      </T>
    </Svg>
  );
}

export function DDSketchBuckets({ t }: StepCtx) {
  const buckets = [
    { lo: 12, hi: 13, dense: true },
    { lo: 16, hi: 17.3, dense: true },
    { lo: 22, hi: 24, dense: false },
    { lo: 60, hi: 65, dense: false },
    { lo: 520, hi: 563, dense: false, tail: true },
  ];
  return (
    <Svg label="Five buckets widening from left to right by a fixed relative factor; the last, far-right bucket (near p99.9) is just as wide RELATIVE to its own values as the first bucket near the median." h={360}>
      <T x={300} y={26} s={13} a="middle" f={C.latte}>bucket i = ⌈log_γ(x)⌉, γ = (1+α)/(1−α) — fixed RELATIVE width</T>
      {buckets.map((b, i) => {
        const reveal = easeOut(seg(t, 0.2 + i * 0.3, 0.5 + i * 0.3));
        const x = 60 + i * 100;
        const w = 70;
        const h = 36;
        return (
          <g key={i} opacity={reveal}>
            <rect x={x} y={120} width={w} height={h} rx={4} fill={b.tail ? C.cherry : C.crema} opacity={0.85} />
            <T x={x + w / 2} y={120 + h / 2 + 5} s={13} a="middle" f={b.tail ? C.cherryText : C.roast}>
              {b.lo}–{b.hi}
            </T>
          </g>
        );
      })}
      <T x={300} y={180} s={13} a="middle" f={C.taupe} o={easeOut(seg(t, 1.6, 1.9))}>every bucket: ±α of its own midpoint</T>
      <T x={300} y={225} s={14} a="middle" f={C.caramel} o={easeOut(seg(t, 1.9, 2.2))}>
        p50 off by 1.66%, p99.9 off by 1.56%
      </T>
      <T x={300} y={255} s={13} a="middle" f={C.latte} o={easeOut(seg(t, 2.3, 2.6))}>
        the same relative error at both marks — the right promise for a tail
      </T>
    </Svg>
  );
}

export function TDigestCentroids({ t }: StepCtx) {
  const weights = [1, 1, 2, 3, 6, 9, 14, 9, 6, 3, 2, 1, 1];
  const n = weights.length;
  const mergeAt = 1.4;
  return (
    <Svg label="A row of thirteen centroids, small at both ends and widest in the middle; two centroids near the middle merge into one wider centroid when their combined weight still fits the scale function's limit there." h={360}>
      <T x={300} y={26} s={13} a="middle" f={C.latte}>centroids denser near the median, sparser toward both tails</T>
      {weights.map((w, i) => {
        const reveal = easeOut(seg(t, 0.2 + i * 0.07, 0.4 + i * 0.07));
        const merging = (i === 6 || i === 7) && easeOut(seg(t, mergeAt, mergeAt + 0.4));
        const baseX = 50 + i * 40;
        const x = i === 7 ? baseX - 40 * (merging || 0) : baseX;
        const fade = i === 6 ? 1 - (merging || 0) : 1;
        const r = 6 + w * 1.6;
        return (
          <circle key={i} cx={x} cy={160} r={r * reveal} fill={C.crema} opacity={reveal * fade} />
        );
      })}
      <T x={300} y={230} s={13} a="middle" f={C.caramel} o={easeOut(seg(t, 1.9, 2.2))}>
        no proven worst-case bound — "weakly ordered" merge, by the paper's own words
      </T>
      <T x={300} y={270} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.4, 2.7))}>
        yet Netflix, Microsoft, Lucene and Elasticsearch all use it in production
      </T>
    </Svg>
  );
}

export function MergeabilityCompared({ t }: StepCtx) {
  const panels = [
    { name: 'GK', note: 'one-way', color: C.cherryText },
    { name: 'KLL', note: 'clean', color: C.caramel },
    { name: 'DDSketch', note: 'exact sum', color: C.caramel },
    { name: 't-digest', note: 'weak order', color: C.cherryText },
  ];
  return (
    <Svg label="Four small panels, one per structure, each naming how it merges: GK one-way, KLL and DDSketch cleanly, t-digest only weakly." h={360}>
      <T x={300} y={26} s={13} a="middle" f={C.latte}>four structures, four merge rules</T>
      {panels.map((p, i) => {
        const reveal = easeOut(seg(t, 0.2 + i * 0.35, 0.5 + i * 0.35));
        const x = 45 + i * 135;
        return (
          <g key={i} opacity={reveal}>
            <rect x={x} y={90} width={110} height={110} rx={8} fill={C.roast} stroke={C.mocha} strokeWidth={1} />
            <T x={x + 55} y={130} s={15} a="middle" f={C.crema}>{p.name}</T>
            <T x={x + 55} y={160} s={13} a="middle" f={p.color}>{p.note}</T>
          </g>
        );
      })}
      <T x={300} y={240} s={13} a="middle" f={C.caramel} o={easeOut(seg(t, 1.8, 2.1))}>
        DDSketch and KLL merge cleanly
      </T>
      <T x={300} y={260} s={13} a="middle" f={C.caramel} o={easeOut(seg(t, 1.8, 2.1))}>
        GK and t-digest each pay a mergeability cost
      </T>
    </Svg>
  );
}

export function QuantileRecapNext({ t }: StepCtx) {
  const names = ['GK', 'KLL', 'DDSketch', 't-digest'];
  return (
    <Svg label="The four structures' names fade in, stacked, then fade to two overlapping circles with a question mark between them, for the chapter's next topic about pairs of streams." h={360}>
      {names.map((name, i) => {
        const reveal = easeOut(seg(t, 0.2 + i * 0.3, 0.5 + i * 0.3));
        const fade = 1 - easeOut(seg(t, 1.8, 2.3));
        return (
          <T key={name} x={300} y={90 + i * 40} s={16} a="middle" f={C.crema} o={reveal * fade}>{name}</T>
        );
      })}
      <circle cx={255} cy={230} r={50} fill="none" stroke={C.caramel} strokeWidth={2} opacity={easeOut(seg(t, 2.1, 2.5))} />
      <circle cx={345} cy={230} r={50} fill="none" stroke={C.caramel} strokeWidth={2} opacity={easeOut(seg(t, 2.1, 2.5))} />
      <T x={300} y={236} s={22} a="middle" f={C.caramel} o={easeOut(seg(t, 2.5, 2.8))}>?</T>
      <T x={300} y={305} s={13} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 2.9))}>
        every sketch so far answers a question about one stream —
      </T>
      <T x={300} y={323} s={13} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 2.9))}>
        next, about pairs
      </T>
    </Svg>
  );
}
