import type { StepCtx } from '../../../../../reels/types';
import { seg, easeOut, easeInOut, easeOutExpo, lerp } from '../../../../../reels/anim';
import { C, Svg, T, Eq, Draw, Plot, Reticle, Bar } from '../../../../../reels/kit';

// Colour grammar (CHAPTER.md, this chapter's shared visual language): crema/latte = the stream and its
// structure; taupe = a forgotten/ghost item; caramel (focus, white) = the thing the step is answering right
// now; cinnamon = the alternative being compared (rare); cherry/cherryText = the error or a rejected approach.
// Numbers throughout are examples.py's own: 1,000,000-document hook -> 499,999,500,000 pairs; SET_A/SET_B
// share 400 of 600 union items (Jaccard = 2/3); k-sweep std 0.1298 (k=16) -> 0.0218 (k=512); b-bit storage
// improvement 64/3 = 21.333, variance factor 3, raw low-bit match 0.83-ish vs corrected 0.663; SimHash cosine
// estimate 0.809 at true 0.8; divergence pair Jaccard=1.0 vs SimHash cosine est 0.421; corpus 40 docs, 780
// brute-force pairs, 19 candidates, 95% true-duplicate recall, S-curve at 2/3 = 0.941.

export function PairCountHook({ t }: StepCtx) {
  const n = 24;
  const reveal = easeOut(seg(t, 0.1, 0.8));
  const countK = easeOut(seg(t, 1.0, 2.2));
  const count = Math.round(lerp(0, 499_999_500_000, countK));
  const label = count.toLocaleString('en-US');
  return (
    <Svg label="A strip of document icons scrolling past; a counter climbs to 499,999,500,000, the number of pairwise comparisons a million documents would need.">
      <T x={300} y={26} s={13} a="middle" f={C.latte}>1,000,000 documents, compared pair by pair</T>
      {Array.from({ length: n }).map((_, i) => {
        const x = 40 + (i / (n - 1)) * 520;
        const show = Math.min(1, Math.max(0, reveal * n - i));
        return <circle key={i} cx={x} cy={70} r={5} fill={C.crema} opacity={show} />;
      })}
      <T x={300} y={170} s={16} a="middle" f={C.latte} o={countK > 0.05 ? 1 : 0}>every pair compared</T>
      <T x={300} y={225} s={32} a="middle" f={C.caramel} w={700}>{label}</T>
      <T x={300} y={255} s={14} a="middle" f={C.latte}>comparisons</T>
      <T x={300} y={288} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 3.0))}>can a compressed representative</T>
      <T x={300} y={308} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 3.0))}>make most pairs skippable?</T>
    </Svg>
  );
}

export function MinHashConstruction({ t }: StepCtx) {
  const items: { x: number; a: boolean; b: boolean; h: number }[] = [
    { x: 60, a: true, b: false, h: 0.62 },
    { x: 115, a: true, b: true, h: 0.18 },
    { x: 170, a: false, b: true, h: 0.74 },
    { x: 225, a: true, b: true, h: 0.46 },
    { x: 280, a: true, b: false, h: 0.08 },
    { x: 335, a: false, b: true, h: 0.55 },
    { x: 390, a: true, b: true, h: 0.30 },
    { x: 445, a: false, b: true, h: 0.66 },
    { x: 500, a: true, b: true, h: 0.90 },
    { x: 540, a: true, b: false, h: 0.40 },
  ];
  const minA = items.filter((d) => d.a).reduce((best, d) => (d.h < best.h ? d : best));
  const minB = items.filter((d) => d.b).reduce((best, d) => (d.h < best.h ? d : best));
  const yTop = 70, yBase = 230;
  const toY = (h: number) => yTop + h * (yBase - yTop);
  const reveal = easeOut(seg(t, 0.1, 1.4));
  return (
    <Svg label="A shared, randomly hashed universe of items, some in set A, some in set B, some in both; each item's hashed height is shown, and the lowest item in each set is locked on." h={360}>
      <T x={300} y={24} s={13} a="middle" f={C.latte}>one random hash, applied to every item in A and B</T>
      <Draw pts={[[40, yBase], [560, yBase]]} t={t} from={0} to={0.1} stroke={C.mocha} w={1} pen={false} />
      {items.map((d, i) => {
        const show = Math.min(1, Math.max(0, reveal * items.length - i));
        const y = toY(d.h);
        const fill = d.a && d.b ? C.crema : d === minA || d === minB ? C.caramel : C.latte;
        return (
          <g key={i} opacity={show}>
            <line x1={d.x} y1={yBase} x2={d.x} y2={y} stroke={C.mocha} strokeWidth={1} />
            <circle cx={d.x} cy={y} r={6} fill={fill} />
            <T x={d.x} y={yBase + 16} s={12.5} a="middle" f={C.taupe}>
              {d.a && d.b ? 'A,B' : d.a ? 'A' : 'B'}
            </T>
          </g>
        );
      })}
      <Reticle x={minA.x} y={toY(minA.h)} w={26} h={26} t={t} at={1.6} color={C.caramel} />
      <T x={minA.x} y={toY(minA.h) - 20} s={13} a="middle" f={C.caramel} o={easeOut(seg(t, 1.7, 2.0))}>min(A)</T>
      <Reticle x={minB.x} y={toY(minB.h)} w={26} h={26} t={t} at={2.1} color={C.cinnamon} />
      <T x={minB.x} y={toY(minB.h) - 20} s={13} a="middle" f={C.cinnamon} o={easeOut(seg(t, 2.2, 2.5))}>min(B)</T>
      <T x={300} y={288} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 2.9))}>the lowest-hashed item in a set</T>
      <T x={300} y={308} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 2.9))}>is a uniformly random representative</T>
    </Svg>
  );
}

export function ExactResemblanceProof({ t }: StepCtx) {
  const union = [
    true, true, false, true, true, false, true, true, false, true,
    true, false, true, true, false, true, true, false, true, true,
  ]; // true = in A∩B (intersection), 20 items, 400:600 ratio scaled down -> 2/3 true
  const n = union.length;
  const reveal = easeOut(seg(t, 0.1, 1.1));
  const pickK = easeOutExpo(seg(t, 1.5, 2.1));
  const pickIndex = 12; // lands in the intersection (union[12] === true)
  return (
    <Svg label="A row of twenty items, most shared between the two sets; a reticle sweeps across and locks onto one item, which lands inside the shared region, matching the measured two-thirds fraction." h={360}>
      <T x={300} y={24} s={14} a="middle" f={C.latte}>the union A∪B, shared items marked</T>
      {union.map((shared, i) => {
        const x = 50 + (i / (n - 1)) * 500;
        const show = Math.min(1, Math.max(0, reveal * n - i));
        return (
          <circle key={i} cx={x} cy={120} r={8} fill={shared ? C.caramel : C.taupe} opacity={show} />
        );
      })}
      <T x={300} y={150} s={12.5} a="middle" f={C.latte}>white = in both A and B (the intersection)</T>
      <Reticle
        x={50 + (pickIndex / (n - 1)) * 500}
        y={120}
        w={28}
        h={28}
        t={t}
        at={1.5}
        color={C.cinnamon}
      />
      <T x={300} y={230} s={16} a="middle" f={C.crema} o={pickK}>
        the overall minimum is a uniformly random pick from the union
      </T>
      <Eq x={300} y={275} a="middle" o={easeOut(seg(t, 2.3, 2.7))}>Pr[min(A)=min(B)] = |A∩B| / |A∪B|</Eq>
    </Svg>
  );
}

export function KHashAveraging({ t }: StepCtx) {
  const ks = [16, 64, 128, 512];
  const means = [0.65, 0.6672, 0.6617, 0.6697];
  const stds = [0.1298, 0.0628, 0.0392, 0.0218];
  const xs = [110, 250, 390, 530];
  const yTrue = 150;
  const valToY = (v: number) => yTrue - (v - 0.667) * 900;
  return (
    <Svg label="Four columns, k=16 to k=512, each a measured mean estimate with an error bar shrinking as k grows, converging on the true Jaccard of two-thirds." h={360}>
      <T x={300} y={24} s={14} a="middle" f={C.latte}>k independent min-hashes, true Jaccard = 0.667</T>
      <Draw pts={[[70, yTrue], [570, yTrue]]} t={t} from={0.1} to={0.5} stroke={C.mocha} w={1} dash="3 4" pen={false} />
      <T x={578} y={yTrue + 4} s={12.5} f={C.taupe}>true</T>
      {ks.map((k, i) => {
        const x = xs[i];
        const y = valToY(means[i]);
        const barH = stds[i] * 900;
        const show = easeOut(seg(t, 0.6 + i * 0.4, 1.0 + i * 0.4));
        return (
          <g key={k} opacity={show}>
            <line x1={x} y1={y - barH / 2} x2={x} y2={y + barH / 2} stroke={C.latte} strokeWidth={2} />
            <circle cx={x} cy={y} r={6} fill={C.caramel} />
            <T x={x} y={310} s={13} a="middle" f={C.crema}>k={k}</T>
          </g>
        );
      })}
      <T x={300} y={335} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 3.0))}>
        error shrinks as 1/√k — 32× the hashes, about 6× less error
      </T>
    </Svg>
  );
}

export function BBitTrade({ t }: StepCtx) {
  const full = 64, keep = 1;
  const barFull = 420, barKeep = 420 / 21.333;
  const k1 = easeOut(seg(t, 0.2, 1.0));
  const k2 = easeOut(seg(t, 1.3, 2.1));
  return (
    <Svg label="A 64-bit bar shrinking to a sliver 1-bit bar; storage falls by about 21 times, and a smaller second bar shows the variance cost rising by 3 times." h={360}>
      <T x={300} y={24} s={14} a="middle" f={C.latte}>keep only the lowest b bits of each min-hash value</T>
      <T x={70} y={80} s={13} f={C.crema}>b=64 (full value)</T>
      <Bar x={70} y={90} w={barFull * k1} h={22} full={barFull} fill={C.crema} />
      <T x={70} y={150} s={13} f={C.caramel}>b=1</T>
      <Bar x={70} y={160} w={barKeep * k2} h={22} full={barFull} fill={C.caramel} />
      <T x={300} y={215} s={15} a="middle" f={C.crema} o={k2}>storage: 64/3 ≈ 21.3× smaller</T>
      <T x={300} y={255} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.3, 2.7))}>variance up to 3× at b=1, R≥0.5</T>
      <T x={300} y={275} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.3, 2.7))}>a stated trade, not a guess</T>
    </Svg>
  );
}

export function SimHashHyperplane({ t }: StepCtx) {
  const cx = 300, cy = 160, r = 100;
  const angleU = -0.2, angleV = 0.55; // radians, true cosine ~0.8
  const lineK = easeOut(seg(t, 0.2, 0.9));
  const vecK = easeOut(seg(t, 1.1, 1.7));
  const bitK = easeOut(seg(t, 2.0, 2.4));
  const ux = cx + r * Math.cos(angleU), uy = cy - r * Math.sin(angleU);
  const vx = cx + r * Math.cos(angleV), vy = cy - r * Math.sin(angleV);
  const lineAngle = 1.35; // the random hyperplane's normal direction, radians
  const lx1 = cx - r * 1.3 * Math.sin(lineAngle), ly1 = cy - r * 1.3 * Math.cos(lineAngle);
  const lx2 = cx + r * 1.3 * Math.sin(lineAngle), ly2 = cy + r * 1.3 * Math.cos(lineAngle);
  return (
    <Svg label="Two vectors from the origin and a random line through it; each vector's side of the line becomes a bit, and the sign matches for both vectors here." h={360}>
      <T x={300} y={24} s={14} a="middle" f={C.latte}>a random hyperplane through the origin</T>
      <Draw pts={[[lx1, ly1], [lx2, ly2]]} t={t} from={0.2} to={0.7} stroke={C.latte} w={1.5} dash="4 4" pen={false} />
      <Draw pts={[[cx, cy], [ux, uy]]} t={t} from={0.9} to={1.3} stroke={C.caramel} w={2.5} />
      <T x={ux} y={uy - 10} s={13} a="middle" f={C.caramel} o={vecK}>u</T>
      <Draw pts={[[cx, cy], [vx, vy]]} t={t} from={1.3} to={1.7} stroke={C.cinnamon} w={2.5} />
      <T x={vx + 10} y={vy} s={13} a="middle" f={C.cinnamon} o={vecK}>v</T>
      <circle cx={cx} cy={cy} r={3} fill={C.crema} />
      <T x={300} y={280} s={15} a="middle" f={C.crema} o={bitK}>same side → same bit: Pr[match] = 1 − θ/π</T>
      <T x={300} y={310} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.5, 2.9))}>
        Hamming distance over many such bits estimates cos θ
      </T>
    </Svg>
  );
}

export function MinHashVsSimHash({ t }: StepCtx) {
  const kLeft = easeOut(seg(t, 0.2, 1.0));
  const kRight = easeOut(seg(t, 1.2, 2.0));
  return (
    <Svg label="The same two documents modelled two ways: as shingle sets, giving a MinHash Jaccard estimate of 1.0, and as weighted term vectors, giving a SimHash cosine estimate of about 0.42 -- visibly different numbers." h={360}>
      <T x={300} y={24} s={14} a="middle" f={C.latte}>the same two documents, modelled two ways</T>
      <T x={150} y={80} s={13} a="middle" f={C.crema}>as shingle sets</T>
      <T x={150} y={150} s={30} a="middle" f={C.caramel} w={700} o={kLeft}>1.00</T>
      <T x={150} y={185} s={13} a="middle" f={C.latte}>MinHash Jaccard estimate</T>
      <T x={450} y={80} s={13} a="middle" f={C.crema}>as weighted vectors</T>
      <T x={450} y={150} s={30} a="middle" f={C.cinnamon} w={700} o={kRight}>0.42</T>
      <T x={450} y={185} s={13} a="middle" f={C.latte}>SimHash cosine estimate</T>
      <Draw pts={[[300, 60], [300, 220]]} t={t} from={0} to={0.1} stroke={C.mocha} w={1} pen={false} />
      <T x={300} y={270} s={15} a="middle" f={C.crema} o={easeOut(seg(t, 2.1, 2.5))}>
        identical shingle sets, very different term weights
      </T>
      <T x={300} y={300} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.6, 3.0))}>
        Jaccard of sets and cosine of vectors are different questions
      </T>
    </Svg>
  );
}

export function BandingPayoff({ t }: StepCtx) {
  const gridN = 9; // 9x9 grid stands in for "compare everything"
  const fadeOut = easeOut(seg(t, 0.2, 1.1));
  const candIn = easeOut(seg(t, 1.3, 2.0));
  const candidates: [number, number][] = [[1, 2], [3, 1], [4, 6], [6, 3], [7, 7], [2, 5], [5, 0], [0, 7]];
  const curveK = easeOut(seg(t, 2.1, 2.7));
  return (
    <Svg label="A dense grid of every possible pair fades out while a sparse set of band-matched candidate pairs lights up instead; a short S-curve line shows the chance of becoming a candidate rising sharply with similarity." h={360}>
      <T x={300} y={22} s={13} a="middle" f={C.latte}>compare every pair, or only the pairs that share a band?</T>
      <g opacity={1 - fadeOut * 0.85}>
        {Array.from({ length: gridN }).map((_, row) =>
          Array.from({ length: gridN }).map((_, col) => (
            <circle key={`${row}-${col}`} cx={90 + col * 28} cy={60 + row * 16} r={2.5} fill={C.cinnamon} opacity={0.5} />
          )),
        )}
      </g>
      <g opacity={candIn}>
        {candidates.map(([row, col], i) => (
          <circle key={i} cx={90 + col * 28} cy={60 + row * 16} r={5} fill={C.caramel} />
        ))}
      </g>
      <T x={300} y={225} s={14} a="middle" f={C.crema} o={candIn}>19 candidates out of 780 pairs — 95% of true duplicates found</T>
      <Draw
        pts={Array.from({ length: 21 }).map((_, i) => {
          const s = i / 20;
          const prob = 1 - Math.pow(1 - Math.pow(s, 5), 20);
          return [90 + s * 420, 320 - prob * 70] as const;
        })}
        t={t}
        from={2.1}
        to={2.6}
        stroke={C.caramel}
        w={2}
        pen={false}
      />
      <T x={300} y={345} s={13} a="middle" f={C.latte} o={curveK}>chance of sharing a band, as similarity rises</T>
    </Svg>
  );
}

export function MinHashSimHashRecap({ t }: StepCtx) {
  const icons = [
    { label: 'min-hash', sub: 'exact match' },
    { label: 'b-bit trade', sub: '21× space' },
    { label: 'SimHash', sub: 'angle → bit' },
    { label: 'banding', sub: 'sparse set' },
  ];
  return (
    <Svg label="Four small icons in sequence -- min-hash match, the b-bit trade, SimHash's hyperplane bit, and banding -- each locking in, with the chapter's closing line underneath." h={360}>
      <T x={300} y={26} s={13} a="middle" f={C.latte}>every sketch compressed something real into something small</T>
      {icons.map((icon, i) => {
        const x = 90 + i * 140;
        const show = easeOutExpo(seg(t, 0.3 + i * 0.4, 0.3 + i * 0.4 + 0.5));
        return (
          <g key={icon.label} opacity={show}>
            <rect x={x - 55} y={90} width={110} height={70} rx={8} fill={C.roast} stroke={C.mocha} />
            <T x={x} y={122} s={13} a="middle" f={C.crema}>{icon.label}</T>
            <T x={x} y={144} s={12} a="middle" f={C.taupe}>{icon.sub}</T>
          </g>
        );
      })}
      <T x={300} y={230} s={15} a="middle" f={C.crema} o={easeOut(seg(t, 2.2, 2.6))}>
        each a compressed representative, not the real thing
      </T>
      <T x={300} y={265} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.7, 3.1))}>comparing without comparing</T>
      <T x={300} y={285} s={14} a="middle" f={C.latte} o={easeOut(seg(t, 2.7, 3.1))}>next: exact joins on disk</T>
    </Svg>
  );
}
