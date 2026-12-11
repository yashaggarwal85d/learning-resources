import type { StepCtx } from '../../../../../reels/types';
import { seg, easeOut, easeInOut } from '../../../../../reels/anim';
import { C, Svg, T, Eq, Draw, Plot, Reticle, Bar } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md): crema/latte = structure and secondary labels; taupe = ghost/untouched registers;
// caramel (focus) = the thing being answered; cinnamon = a second series (LogLog/arithmetic, where contrasted with
// HyperLogLog/harmonic); cherry/cherryText = bias/error. Numbers throughout are examples.py's own: true n=50000,
// FM estimate=169451, LogLog=84253, HyperLogLog=47609, bound=6.50% vs measured=4.78%, outlier demo arithmetic
// mean=131085.0 vs harmonic mean=13.47, worst small-n bias at n=10 (178.7), raw/corrected at n=30 (199.7 / 92.9).

function bits(h: number, n = 10): string {
  return h.toString(2).padStart(n, '0').slice(0, n);
}

export function DistinctHook({ t }: StepCtx) {
  const arrivals = [0.2, 0.5, 0.8, 1.1, 1.4];
  const hashes = [0b0010110010, 0b1001011010, 0b0000100101, 0b0100101101, 0b0110100101];
  return (
    <Svg label="Five distinct items arrive and hash to bit strings; one hash has an unusually long run of leading zeros, highlighted." h={400}>
      <T x={300} y={28} s={13} a="middle" f={C.latte}>a stream of distinct items, each hashed once</T>
      {arrivals.map((a, i) => {
        const k = easeOut(seg(t, a, a + 0.35));
        const y = 60 + i * 50;
        const str = bits(hashes[i]);
        const leadingZeros = str.length - str.replace(/^0+/, '').length;
        const flagged = i === 2;
        return (
          <g key={i} opacity={k}>
            <circle cx={55} cy={y} r={7} fill={flagged ? C.caramel : C.latte} />
            <Draw pts={[[65, y], [130, y]]} t={t} from={a} to={a + 0.2} stroke={C.mocha} w={1.5} pen={false} />
            <T x={140} y={y + 4} s={15} f={flagged ? C.caramel : C.crema}>
              {str.slice(0, leadingZeros)}
              <tspan fill={flagged ? C.cherryText : C.latte}>{str.slice(leadingZeros)}</tspan>
            </T>
            {flagged && <T x={140} y={y + 24} s={13} f={C.cherryText}>{leadingZeros} leading zeros — rare</T>}
          </g>
        );
      })}
      <T x={300} y={340} s={14} a="middle" f={C.caramel} o={easeOut(seg(t, 1.7, 2.1))}>
        does this bit pattern reveal how many distinct items we've seen?
      </T>
    </Svg>
  );
}

export function BitmapEstimate({ t }: StepCtx) {
  // Real values from examples.py's run: leftmost zero at position 17 on the
  // 50,000-item stream gives 2^17 / FM_PHI ≈ 169,451 (more than 3x the true count).
  const n = 20;
  const litUntil = Math.floor(easeOut(seg(t, 0.2, 1.3)) * n);
  const leftmostZero = 17;
  const cellW = 22, step = 28;
  return (
    <Svg label="A bitmap of 20 positions; bits up to position 17 are set by arriving items, position 17 stays zero — the leftmost zero estimates log2 of the distinct count.">
      <T x={300} y={30} s={13} a="middle" f={C.latte}>BITMAP[i] set when an item's hash shows i leading zeros then a 1</T>
      {Array.from({ length: n }).map((_, i) => {
        const x = 30 + i * step;
        const set = i < leftmostZero ? i <= litUntil : false;
        const isTarget = i === leftmostZero;
        return (
          <g key={i}>
            <rect x={x} y={90} width={cellW} height={24} rx={3} fill="none" stroke={isTarget && easeOut(seg(t, 1.4, 1.7)) > 0.5 ? C.cherryText : C.mocha} strokeWidth={1.5} />
            {set && <rect x={x + 3} y={93} width={cellW - 6} height={18} rx={2} fill={C.caramel} opacity={easeOut(seg(t, 0.2 + i * 0.045, 0.5 + i * 0.045))} />}
            {(i % 2 === 0 || isTarget) && i !== leftmostZero - 1 && i !== leftmostZero + 1 && <T x={x + cellW / 2} y={138} s={13} a="middle" f={C.taupe}>{i}</T>}
          </g>
        );
      })}
      <Reticle x={30 + leftmostZero * step - 4} y={86} w={cellW + 8} h={32} t={t} at={1.5} color={C.cherryText} />
      <T x={300} y={185} s={13} a="middle" f={C.cherryText} o={easeOut(seg(t, 1.6, 1.9))}>
        leftmost zero at position {leftmostZero} → estimate 2^{leftmostZero} / φ ≈ 169,451
      </T>
      <T x={300} y={215} s={13} a="middle" f={C.latte} o={easeOut(seg(t, 2.0, 2.3))}>
        true distinct count: 50,000 — more than 3× off
      </T>
    </Svg>
  );
}

export function LogLogBucketing({ t }: StepCtx) {
  const cols = 16, rows = 16;
  const reveal = easeOut(seg(t, 0.2, 1.4));
  return (
    <Svg label="A 16-by-16 grid of 256 buckets, each shaded by its own leading-zero-run maximum; the grid's values are averaged into one estimate.">
      <T x={300} y={26} s={13} a="middle" f={C.latte}>m = 256 buckets, each tracking its own leading-zero-run maximum</T>
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((_, c) => {
          const idx = r * cols + c;
          const shade = 0.15 + ((idx * 37) % 97) / 97 * 0.5;
          const x = 160 + c * 18, y = 45 + r * 14;
          return (
            <rect
              key={idx}
              x={x} y={y} width={15} height={11} rx={1.5}
              fill={C.crema}
              opacity={Math.min(1, reveal * rows * cols - idx > 0 ? shade : 0)}
            />
          );
        }),
      )}
      <Draw pts={[[160, 280], [600, 280]]} t={t} from={1.5} to={1.7} stroke={C.mocha} w={1} pen={false} dash="2,3" />
      <T x={300} y={305} s={14} a="middle" f={C.caramel} o={easeOut(seg(t, 1.7, 2.0))}>
        average the 256 buckets' maxima → estimate 84,253 (true: 50,000)
      </T>
      <T x={300} y={330} s={13} a="middle" f={C.latte} o={easeOut(seg(t, 2.1, 2.4))}>
        closer than one shared bitmap — but still off by more than the bound promises
      </T>
    </Svg>
  );
}

export function HarmonicVsArithmetic({ t }: StepCtx) {
  const maxima = [3, 4, 3, 5, 4, 3, 4, 20];
  const values = maxima.map((m) => 2 ** m);
  const barX = 50, barW = 48;
  const scaleCap = 190;
  return (
    <Svg label="Eight buckets' 2^max values as bars; the eighth is an extreme outlier, clipped with an arrow; a legend below states the arithmetic mean (dragged by the outlier) and the harmonic mean (barely moved)." h={400}>
      <T x={300} y={24} s={13} a="middle" f={C.latte}>eight buckets' 2^max values — one is a lucky outlier</T>
      {values.map((v, i) => {
        const reveal = easeOut(seg(t, 0.2 + i * 0.08, 0.5 + i * 0.08));
        const h = Math.min(scaleCap, Math.log2(v) * 13) * reveal;
        const x = barX + i * 66;
        const outlier = i === 7;
        return (
          <g key={i}>
            <rect x={x} y={230 - h} width={barW} height={h} rx={3} fill={outlier ? C.cherry : C.crema} />
            {outlier && <T x={x + barW / 2} y={Math.max(50, 214 - h)} s={13} a="middle" f={C.cherryText}>2^20</T>}
            <T x={x + barW / 2} y={248} s={13} a="middle" f={C.taupe}>max {maxima[i]}</T>
          </g>
        );
      })}
      <T x={20} y={233} s={13} f={C.mocha}>0</T>
      <rect x={60} y={290} width={480} height={90} rx={6} fill={C.roast} opacity={easeOut(seg(t, 0.9, 1.2))} />
      <T x={90} y={325} s={15} f={C.cinnamon} o={easeOut(seg(t, 1.0, 1.3))}>arithmetic mean: 131,085</T>
      <T x={90} y={350} s={13} f={C.latte} o={easeOut(seg(t, 1.0, 1.3))}>— dragged almost entirely by the one outlier</T>
      <T x={90} y={385} s={15} f={C.caramel} o={easeOut(seg(t, 1.5, 1.8))}>harmonic mean: 13.47</T>
      <T x={330} y={385} s={13} f={C.latte} o={easeOut(seg(t, 1.5, 1.8))}>— barely moved</T>
    </Svg>
  );
}

export function HLLBoundMeasured({ t }: StepCtx) {
  const boundPct = 6.5, measuredPct = 4.78;
  const scale = 300 / 10;
  const kBound = easeOut(seg(t, 0.2, 0.9));
  const kMeasured = easeOut(seg(t, 1.0, 1.7));
  return (
    <Svg label="A standard-error bound bar of 6.5 percent beside a shorter measured relative-error bar of 4.78 percent, on the same 50,000-item stream.">
      <T x={300} y={30} s={13} a="middle" f={C.latte}>m = 256 buckets: the derived bound vs. this run's measured error</T>
      <T x={100} y={110} s={13} f={C.latte}>standard-error bound (1.04/√m)</T>
      <Bar x={100} y={120} w={boundPct * scale * kBound} h={26} full={300} fill={C.taupe} />
      <T x={410} y={138} s={13} f={C.crema}>{(boundPct * kBound).toFixed(2)}%</T>
      <T x={100} y={200} s={13} f={C.latte}>measured relative error (this run)</T>
      <Bar x={100} y={210} w={measuredPct * scale * kMeasured} h={26} full={300} fill={C.caramel} />
      <T x={410} y={228} s={13} f={C.crema}>{(measuredPct * kMeasured).toFixed(2)}%</T>
      <T x={300} y={290} s={16} a="middle" f={C.caramel} o={easeOut(seg(t, 1.9, 2.2))}>
        a real run usually beats its own worst-case promise
      </T>
    </Svg>
  );
}

export function SmallCardinalityBias({ t }: StepCtx) {
  // Every value below is examples.py's own measure_bias_table() output (300 trials per n, m=256),
  // a subset of its full sample_ns=range(10,201,10) — not fabricated interpolation.
  const ns = [10, 30, 50, 70, 90, 110, 130, 150, 170, 190];
  const bias = [178.7, 168.7, 159.0, 149.8, 140.7, 132.2, 124.1, 115.8, 108.9, 101.7];
  const x0 = 70, x1 = 560, y0 = 240;
  const pts: [number, number][] = ns.map((n, i) => [x0 + (i / (ns.length - 1)) * (x1 - x0), y0 - bias[i]]);
  return (
    <Svg label="A curve of average raw-estimate bias against true cardinality n, highest near n=10 and shrinking toward zero as n approaches m.">
      <T x={300} y={26} s={13} a="middle" f={C.latte}>average (raw estimate − true n), measured over 300 runs per n</T>
      <Draw pts={[[x0, y0], [x1, y0]]} t={t} from={0.1} to={0.3} stroke={C.mocha} w={1} pen={false} />
      <Draw pts={pts} t={t} from={0.3} to={1.8} stroke={C.cherryText} w={2.5} />
      <Plot pts={[pts[0]]} t={t} start={1.9} r={5} fill={C.cherryText} labels={['n=10: bias 178.7']} />
      <T x={x0} y={y0 + 26} s={16} f={C.taupe}>n=10</T>
      <T x={x1} y={y0 + 26} s={16} a="end" f={C.taupe}>n=190</T>
      <T x={300} y={300} s={13} a="middle" f={C.caramel} o={easeOut(seg(t, 2.1, 2.4))}>
        asymptotically unbiased ≠ unbiased when n is small next to m
      </T>
    </Svg>
  );
}

export function EmpiricalBiasCorrection({ t }: StepCtx) {
  const trueN = 30, raw = 199.7, corrected = 92.9;
  const scale = 240 / 200;
  const kRaw = easeOut(seg(t, 0.2, 0.9));
  const kCorr = easeOut(seg(t, 1.2, 1.9));
  return (
    <Svg label="At n=30: a raw estimate bar of 199.7 far from the true-count mark, pulled down by k-nearest-neighbor bias correction to 92.9 — still above true but much closer." h={400}>
      <T x={300} y={26} s={13} a="middle" f={C.latte}>true count 30 — simulate once, correct by interpolation (k=6)</T>
      <Draw pts={[[90, 260], [90, 70]]} t={t} from={0} to={0.1} stroke={C.mocha} w={1} pen={false} />
      <rect x={75} y={260 - trueN * scale} width={30} height={trueN * scale} fill={C.mocha} />
      <T x={90} y={290} s={13} a="middle" f={C.taupe}>true</T>
      <T x={90} y={310} s={13} a="middle" f={C.taupe}>30</T>
      <rect x={255} y={260 - raw * scale * kRaw} width={30} height={raw * scale * kRaw} fill={C.cherry} />
      <T x={270} y={290} s={13} a="middle" f={C.cherryText}>raw</T>
      <T x={270} y={310} s={13} a="middle" f={C.cherryText}>{(raw * kRaw).toFixed(1)}</T>
      <rect x={435} y={260 - corrected * scale * kCorr} width={30} height={corrected * scale * kCorr} fill={C.caramel} />
      <T x={450} y={290} s={13} a="middle" f={C.crema}>corrected</T>
      <T x={450} y={310} s={13} a="middle" f={C.crema}>{(corrected * kCorr).toFixed(1)}</T>
      <T x={300} y={350} s={13} a="middle" f={C.caramel} o={easeOut(seg(t, 2.0, 2.3))}>
        error drops from 169.7 to 62.9 — a measured, not assumed, improvement
      </T>
    </Svg>
  );
}

export function SparseMode({ t }: StepCtx) {
  const total = 256, used = 9;
  const used_idx = [3, 41, 58, 102, 140, 161, 199, 220, 247];
  const reveal = easeOut(seg(t, 0.2, 1.0));
  return (
    <Svg label="A mostly-empty 256-register array; only 9 are non-zero, shown collapsed into a short list of (index, value) pairs beside the full array.">
      <T x={300} y={26} s={13} a="middle" f={C.latte}>256 registers, only 9 touched so far</T>
      {Array.from({ length: total }).map((_, i) => {
        const x = 40 + (i % 32) * 16.5, y = 50 + Math.floor(i / 32) * 16;
        const hit = used_idx.includes(i);
        return <rect key={i} x={x} y={y} width={13} height={12} rx={1} fill={hit ? C.caramel : C.cocoa} opacity={hit ? reveal : 0.5} />;
      })}
      <T x={40} y={230} s={13} f={C.latte}>dense: {total} × 6 bits ≈ 192 bytes</T>
      <T x={40} y={255} s={13} f={C.caramel} o={easeOut(seg(t, 1.1, 1.5))}>
        sparse: {used} pairs of (index, value) ≈ {used} × (8+6) bits ≈ 16 bytes
      </T>
      <T x={300} y={300} s={13} a="middle" f={C.cherryText} o={easeOut(seg(t, 1.7, 2.0))}>
        switch to dense only once the sparse list would cost more
      </T>
    </Svg>
  );
}

export function ExaLogLogFrontierNext({ t }: StepCtx) {
  const kHLL = easeOut(seg(t, 0.2, 0.9));
  const kExa = easeOut(seg(t, 1.0, 1.7));
  return (
    <Svg label="Two memory bars for the same estimation error, HyperLogLog's full-size bar beside ExaLogLog's, 43 percent shorter.">
      <T x={300} y={26} s={13} a="middle" f={C.latte}>same estimation error, less memory</T>
      <Bar x={120} y={90} w={300 * kHLL} h={28} full={300} fill={C.taupe} />
      <T x={120} y={135} s={13} f={C.latte}>HyperLogLog (2007)</T>
      <Bar x={120} y={170} w={300 * 0.57 * kExa} h={28} full={300} fill={C.caramel} />
      <T x={120} y={215} s={13} f={C.crema}>ExaLogLog (2025) — 43% less space</T>
      <T x={300} y={270} s={13} a="middle" f={C.caramel} o={easeOut(seg(t, 1.9, 2.2))}>
        how many, in kilobytes, for ten to ten billion
      </T>
      <T x={300} y={300} s={13} a="middle" f={C.latte} o={easeOut(seg(t, 2.3, 2.6))}>
        next: not how many, but which value sits at a given rank
      </T>
    </Svg>
  );
}
