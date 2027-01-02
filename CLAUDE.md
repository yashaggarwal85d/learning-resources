# CLAUDE.md — orientation for Claude Code in this repo

This is the learning site: every syllabus topic becomes a short animated reel, made one at a time in Claude Code with `/make-topic` and checked against primary sources. Read this file first; the documents below hold the rules.

| File | What it is |
|---|---|
| `PROJECT_PLAN.md` | The rules. It wins any conflict. |
| `.claude/skills/make-topic/SKILL.md` | How a topic is made, start to finish, in one session (`/make-topic <domain>`). |
| `QUALITY.md` | Every problem found, its fix, its guard; the automatic checks; the before-shipping list. |
| `DESIGN.md` | House style for reels. |
| `LEDGER.md` | Run records (routine runs until 2026-10-20, sessions after). |
| `syllabus/*.md` | The curricula. Topics marked `*(skipped)*` stay in the curriculum and get no reel (`syllabus/review-notes/*-cuts.md`). |
| `site/` | The Astro site: topics in `src/topics/`, the registry in `src/topics/registry.ts`. |
| `scripts/next-topic.mjs` | The next topic of a domain to make: id, folder, chapter plan, neighbours. |

## Where work happens (owner decision 2026-10-20)

- **No routines.** The cloud routines, the claims branch and the daily audit are retired. The owner opens Claude Code on the PC or in the cloud and asks for topics.
- **Making topics:** `.claude/skills/make-topic` does everything for one topic in one session, without subagents: plan the chapter if needed, research, storyboard, fact-check, coverage map, every file, content and looks reviews, every check, ship live.
- **Narration removed (owner decision 2027-01-02).** The narration system (voice, pipeline, per-topic scripts, audio, the narrate and voice-showcase skills, the narration check and the reel player's sound UI) is gone entirely; the owner never listened to it. This touched `site/src/reels/ReelPlayer.tsx`, which every live reel runs on: `Unlock: shared`.

## Vocabulary the owner uses

- **"Make the next topic", "create a new topic", "make the next N topics", "plan the next chapter"** → `/make-topic <domain> [count]` (`.claude/skills/make-topic/SKILL.md`).
- **"The briefing look", "the theme", "make it pretty"** → `PROJECT_PLAN.md` (Theme — briefing) and `DESIGN.md` (owner decision 2026-10-20): black and white carry everything, colour is rare and means something (red failure, pale blue second series); Source Serif 4, IBM Plex Sans, JetBrains Mono; every step moves, built from the kit's moves; hook, early prediction, takeaways, recap. The 45 topics live that day keep their scenes (`site/src/topics/briefing-legacy.json`); every new topic is drafted to the new rules, which the build checks.
- **"Parked" / "held"** → a finished topic on `main` with `status: 'held'` in the registry; **"live"** → released, on the site; **"skipped"** → a syllabus topic that gets no reel.

## Rules that always apply

- Live reels are locked; a change to one carries an `Unlock: <topic-id>` line and the owner's approval.
- Never loosen a check to get a topic through; fix the topic.
- Checks: `node scripts/check-all.mjs --changed` from the repo root (locked, docs, sources, build, reels, links). `main` is never left red.
- The site is a personal, non-commercial project. There is no narration or audio: reels are silent, animated and read.
