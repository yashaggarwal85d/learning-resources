# Learning Resources

An expert-level learning site where every topic is a short animated **reel**, backed by pre-notes, post-notes and sources, and checked against primary sources.

**Live:** https://yashaggarwal85d.github.io/learning-resources/ (the Reels tab plays every finished topic in course order).

Three tracks, each with a full syllabus:

| Track | Syllabus | Status |
|---|---|---|
| Data Engineering | [syllabus/data-engineering.md](syllabus/data-engineering.md) | in production (`/make-topic`, run by the owner in Claude Code) |
| Data Structures & Algorithms | [syllabus/data-structures-and-algorithms.md](syllabus/data-structures-and-algorithms.md) | in production (`/make-topic`, run by the owner in Claude Code) |
| Rust Systems Engineering | [syllabus/rust-systems-engineering.md](syllabus/rust-systems-engineering.md) | in production (`/make-topic`, run by the owner in Claude Code) |
| System Design | [syllabus/system-design.md](syllabus/system-design.md) | syllabus drafted; topics not yet made |

## The documents that run the project

| File | What it is |
|---|---|
| [PROJECT_PLAN.md](PROJECT_PLAN.md) | The rules (animate first; one topic at a time; verified, state-of-the-art content; beautiful and memorable; a natural flow; complete coverage, proven), what every topic contains, the Definition of Done and the tech stack. **The plan wins any conflict.** |
| [`.claude/skills/make-topic/SKILL.md`](.claude/skills/make-topic/SKILL.md) | How a topic is made: the step-by-step procedure `/make-topic <domain>` follows in one Claude Code session, from the chapter plan to the live reel. |
| [DESIGN.md](DESIGN.md) | The house style for reel steps: canvas, text sizes, colour, motion, and what the looks review checks. |
| [LEDGER.md](LEDGER.md) | Two lines per recorded session (and, until 2026-10-20, per routine run and audit finding): time, tokens per model, checks passed, what went wrong. |
| [QUALITY.md](QUALITY.md) | Every problem ever found, its fix and the guard that stops it recurring, plus the automatic checks and the "before shipping" list. |
| `syllabus/` | The course order, topic by topic; `syllabus/review-notes/` records syllabus changes and why. |

## Repository layout

```
PROJECT_PLAN.md  DESIGN.md  QUALITY.md    rules, house style, quality record
.claude/skills/make-topic/                 how a topic is made (/make-topic)
syllabus/                                  the four syllabi (the build reads them)
scripts/check-docs.mjs                     checks links and anchors in the docs
site/src/reels/kit.tsx                     the drawing kit every topic's scenes are built from (colours, canvas, text)
scripts/check-all.mjs                      runs every pre-ship check with a timing summary (make-topic sections 9 and 11)
scripts/check-links.mjs                    checks every topic's outside links (status and title)
scripts/next-topic.mjs                     the next topic of a domain to make, with its id, folder and chapter plan
scripts/affected.mjs                       which reels and links a change can affect (CI and check-all --changed test those)
scripts/sources.mjs                        fetches sources raw and proves every quote in SOURCES.md word for word
scripts/ledger.mjs                         appends entries to LEDGER.md on main (run-metrics.mjs finish uses it)
scripts/run-metrics.mjs                    records a run's tokens (per model), calls and time, per stage
site/                                      the website (Astro + React islands + Tailwind)
  src/topics/registry.ts                   every finished topic: live or held, concept ledger, bridge and handoff
  src/topics/<domain>/m<N>-…/ch<NN>-…/<topic>/
    reel.tsx, scenes.tsx                   the reel: steps and animations (each a pure function of time)
    pre-notes.md                           what to know before watching: the topic's prerequisite vocabulary, in brief (editable in the page)
    post-notes.md                          the Deep dive: after the reel (editable in the page)
    references.md                             the sources actually used, with their last-verified date
    prerequisites.mdx                      links only: where to learn what the topic assumes
    coverage.json                          the coverage map (syllabus, sources, blind expert list, gap review)
    examples.py                            every example and number, executed with asserts
    FACT-CHECK.md                          claims checked against primary sources
  src/lib/live.ts, coverage.ts,            build-time checks: flow (Rule #5), coverage (Rule #6),
    topic-checks.ts                        numbers backed by examples.py, the briefing design
  src/reels/                               the reel player and feed
  tests/                                   reel smoke test (Playwright)
.github/workflows/                         CI and deploy (GitHub Pages)
```

## Working on it

Requirements: Node 22, Python 3.12+ and, for the smoke test, Chromium (Playwright).

```sh
cd site
npm ci
npm run dev                  # local site at http://localhost:4321/learning-resources/
npm run build                # also runs the flow, coverage, syllabus and topic-file checks
npm run test:examples        # optional: runs every topic's examples.py (not a required check; needs rustc and a Linux shell for some)
npx astro preview --host 127.0.0.1 --port 4321 &
npm run test:reels -- http://127.0.0.1:4321/learning-resources/   # every live reel at desktop and phone size
node ../scripts/check-docs.mjs
npm run check:links          # outside links load and match their titles (also weekly in CI)
```

Every push runs all of these in CI; the deploy to GitHub Pages runs them again and publishes only if they pass.

## Editing notes in the page

Every topic's panel has **Pre-notes** and **Post-notes** tabs, each with an **Edit** button that opens the Markdown file in an editor with a live preview, on any device. No token ever lives in a browser: Save opens a prefilled issue on GitHub in a new tab (the topic, the file, the version you started from and your text); submit it while signed in as the owner. The **Apply a notes edit** workflow (`.github/workflows/notes-edit.yml`, `scripts/apply-notes-edit.mjs`) checks it with the build's rules, commits it with the topic's `Unlock:` line, comments on the issue and closes it; the site is live about 5 minutes after you submit. If it can't be applied (the file changed meanwhile, or the text breaks a rule), the issue says why and nothing changes. Issues opened by anyone else are ignored. The workflow pushes with the `NOTES_EDIT_TOKEN` repository secret (a fine-grained token, this repository only, Contents: read and write), set once in **Settings → Secrets and variables → Actions → Secrets**: a push made with the built-in token would not start the Deploy workflow, and the token stays in the repository's secrets, never seen by the site or sent from any browser. A very long post-notes edit doesn't fit in a link: the panel then puts it on your clipboard to paste into the issue.

What the editor guards: it applies the same rules as the build (`site/src/lib/notes-rules.ts`: pre-notes are 4–14 bullets, under 400 words, no links; no scripts or event handlers), so a save that would turn `main` red is refused before it is sent (and the workflow checks again). If the file changed on GitHub while you were editing, nothing is overwritten: you see the differences and can take GitHub's version or copy your text. Each save is one commit whose message carries `Unlock: <topic-id>`, which is what lets the locked-reel check accept a change to a live topic.

## How a topic is made

The owner opens Claude Code in this repository and asks for one (owner decision 2026-10-20; the cloud routines, the claims and the daily audit are retired): `/make-topic <domain> [count]` ([the skill](.claude/skills/make-topic/SKILL.md)) makes the next topic of that domain end to end in one session, without subagents:

1. `scripts/next-topic.mjs` names the next topic in syllabus order, its permanent id and folder, and whether its chapter has a plan; a chapter without one is planned first (`CHAPTER.md`: each topic's scope, concepts introduced and used, bridge and handoff), reviewed and pushed to `main`.
2. Research from primary sources, fetched raw and quoted word for word (`scripts/sources.mjs`), and an expert list written before any plan.
3. The content plan and storyboard to the briefing design (every step moves; hook, early prediction, takeaways, recap), an adversarial fact-check against the fetched sources, and the coverage map.
4. Every file: the reel, executed examples, pre-notes, post-notes, sources and prerequisite links.
5. A content review and a looks review of every screenshot, both done as cold self-reviews and recorded in `REVIEW.md`; every check green (`node scripts/check-all.mjs --changed`).
6. The topic is pushed to `main` live, and CI and Deploy are watched until green.

A topic goes live only when every topic before it in its domain is live, so topics are made in order. If a check fails, the session fixes the cause and never loosens the check.

## Rules that never bend

- No personal information in any web request, ever.
- Every claim is verified against a primary source; every example and number is executed.
- Nothing is described before it exists.
