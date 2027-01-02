// Mechanical checks on every finished topic's files, run on every build (QUALITY.md #35).
// They replace what reviewers used to check by eye, so reviews can spend their effort on judgement.
//   1. every number in the reel's on-screen text (reel.tsx) is computed or asserted in examples.py;
//   2. the panel's tabs have their files: prerequisites.mdx (links only), pre-notes.md (the topic's own terms, in brief;
//      QUALITY.md #50), post-notes.md (the Deep dive) and references.md, each obeying lib/notes-rules.ts;
//   3. colours and fonts come from the kit, and topics drafted after the briefing redesign meet the engagement rules
//      (predict steps, takeaways; DESIGN.md), unless listed in src/topics/briefing-legacy.json (only shrinks).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { TopicMeta } from '../topics/registry';
import { postNotesProblems, preNotesProblems, sourcesProblems } from './notes-rules.ts';

/** Reel steps as written in reel.tsx: each starts with a 6-space-indented `title:` (the scaffold's format). */
export function reelSteps(src: string) {
  const starts = [...src.matchAll(/^ {6}title: (['"`])(.*?)\1,?$/gm)];
  return starts.map((m, i) => {
    const body = src.slice(m.index!, i + 1 < starts.length ? starts[i + 1].index : src.length);
    return { title: m[2], predict: /^ {6}predict:/m.test(body) };
  });
}

/** Numbers that appear in examples.py, as values (1_000_000, 1,000,000 and 1e6 all count). */
function numbersIn(src: string) {
  const vals = new Set<number>();
  for (const m of src.matchAll(/(?<![\w.])\d[\d_,]*(?:\.\d+)?(?:e-?\d+)?/gi)) {
    const v = Number(m[0].replace(/[_,]/g, ''));
    if (Number.isFinite(v)) vals.add(v);
  }
  return vals;
}
const near = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

export function checkTopicFiles(topics: TopicMeta[]) {
  const errors: string[] = [];
  const legacy: string[] = JSON.parse(readFileSync(resolve(process.cwd(), 'src/topics/briefing-legacy.json'), 'utf8')).topics;
  for (const t of topics) {
    const dir = resolve(process.cwd(), 'src/topics', t.slug);
    const reelSrc = readFileSync(resolve(dir, 'reel.tsx'), 'utf8');
    const steps = reelSteps(reelSrc);

    // 1. Numbers on screen are computed in examples.py.
    const exPath = resolve(dir, 'examples.py');
    const known = existsSync(exPath) ? numbersIn(readFileSync(exPath, 'utf8')) : new Set<number>();
    // Step durations and deliberately wrong answer options ({ label: '12' } without correct: true) aren't claims.
    const text = reelSrc.replace(/^\s*duration: [\d.]+,?$/gm, '').replace(/\{ label: (['"`]).*?\1 \}/g, '');
    const missing = new Set<string>();
    for (const m of text.matchAll(/(?<![\w.#-])(\d[\d,]*(?:\.\d+)?)(\s*%)?(?![\w.]?\d)/g)) {
      const raw = m[1];
      if (/^(19|20)\d\d$/.test(raw)) continue; // a year
      const v = Number(raw.replace(/,/g, ''));
      const ok = [...known].some((k) => near(k, v) || (m[2] && near(k, v / 100)));
      if (!ok) missing.add(raw + (m[2] ? '%' : ''));
    }
    if (missing.size)
      errors.push(`${t.id}: reel.tsx shows ${[...missing].join(', ')}, which examples.py doesn't compute or assert. Every number on screen comes from executed truth.`);

    // 2. The panel's four tabs have their files (PROJECT_PLAN.md, "Prerequisites first" and the notes; owner decision 2026-10-17):
    //    prerequisites.mdx is links only; pre-notes.md, post-notes.md and references.md are Markdown that obey notes-rules.ts
    //    (the same rules the in-page editor applies before it saves).
    const prePath = resolve(dir, 'prerequisites.mdx');
    const pre = existsSync(prePath) ? readFileSync(prePath, 'utf8') : '';
    if (/data-section="basics"|class="check"/.test(pre)) errors.push(`${t.id}: prerequisites.mdx is links only now; move the Basics section to pre-notes.md and delete the prose around the links.`);
    const notes: [string, (s: string) => string[]][] = [
      ['pre-notes.md', preNotesProblems],
      ['post-notes.md', postNotesProblems],
      ['references.md', sourcesProblems],
    ];
    for (const [file, problems] of notes) {
      const p = resolve(dir, file);
      if (!existsSync(p)) errors.push(`${t.id}: no ${file}. Every topic has pre-notes.md, post-notes.md and references.md next to its reel (.claude/skills/make-topic, section 7).`);
      else for (const msg of problems(readFileSync(p, 'utf8'))) errors.push(`${t.id}: ${file} ${msg}`);
    }
    if (existsSync(resolve(dir, 'index.mdx'))) errors.push(`${t.id}: index.mdx is gone; the Deep dive is post-notes.md and the sources are references.md.`);

    // 3. The briefing design (owner decision 2026-10-20; DESIGN.md, QUALITY.md #59). Every topic takes its colours and
    //    fonts from the kit, never a literal (a copied palette or face can't follow the theme). Every topic drafted after
    //    the redesign, i.e. not listed in src/topics/briefing-legacy.json, also meets the engagement rules: predict steps
    //    (one in a refresher, two in a full topic, the first within the first four steps) and at least three takeaways of
    //    at most 20 words.
    for (const f of readdirSync(dir).filter((f) => f.endsWith('.tsx'))) {
      const src = readFileSync(resolve(dir, f), 'utf8');
      const colour = src.match(/['"`]#[0-9a-fA-F]{3,8}['"`]|rgba?\(\s*\d/);
      if (colour) errors.push(`${t.id}: ${f} has the colour literal ${colour[0]}; use the kit's C (DESIGN.md → Colour and type), so the scene follows the theme.`);
      const face = src.match(/fontFamily=["'][^"']*["']|['"`][^'"`]*\bFraunces\b[^'"`]*['"`]/);
      if (face) errors.push(`${t.id}: ${f} names a font itself (${face[0].slice(0, 50)}); use the kit's T, Eq, MONO or SERIF.`);
    }
    if (!legacy.includes(t.id)) {
      const predicts = steps.map((s, i) => (s.predict ? i : -1)).filter((i) => i >= 0);
      const need = t.kind === 'refresher' ? 1 : 2;
      if (predicts.length < need) errors.push(`${t.id}: ${predicts.length} predict step(s); a ${t.kind} topic asks at least ${need} (DESIGN.md → What makes a reel engaging).`);
      else if (predicts[0] > 3) errors.push(`${t.id}: the first predict step is step ${predicts[0] + 1}; ask within the first four steps.`);
      const takeaways = [...reelSrc.matchAll(/^ {6}takeaway: (['"`])(.*?)\1,?$/gm)].map((m) => m[2]);
      if (takeaways.length < 3) errors.push(`${t.id}: ${takeaways.length} takeaway(s); a reel carries at least three, one sentence each on its key steps (DESIGN.md → What makes a reel engaging).`);
      for (const k of takeaways) {
        const n = k.split(/\s+/).filter(Boolean).length;
        if (n > 20) errors.push(`${t.id}: the takeaway "${k.slice(0, 50)}…" has ${n} words; keep it to 20.`);
      }
    }
  }
  if (errors.length) throw new Error(`Topic file checks failed (QUALITY.md #35, #50, #59):\n- ${errors.join('\n- ')}`);
}
