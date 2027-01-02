# REVIEW: sd.design-distributed-rate-limiter

## Content review, self-review, 2027-01-02

Read cold: reel, scenes, post-notes, pre-notes, registry entry, coverage map, sources, fact-check, then the next topic's syllabus line. First topic of the domain, so there is no previous reel. No independent reviewer.

| # | Where | Finding | Severity | Fix |
|---|---|---|---|---|
| 1 | Step 8 title | "12 times the memory" is the log against the bucket, but the bars show the log against the counter | High: caption and picture disagree | Title says 8 times, asserted in `examples.py` |
| 2 | Post-notes, production | Redis replica expiry was described as it behaved for GitHub, not as it behaves now | High: outdated fact | Rewritten from the current replication docs, quote added to `SOURCES.md` |
| 3 | Post-notes, lab | Script throughput was given without saying that the client shared the machine | Medium | Condition added to the row |
| 4 | Step 5 | A refusal showed Retry-After 6 when the next token is 0.6 s away | High: wrong number | Shows 1, asserted |
| 5 | Step 14 | Checking all tiers, then spending, is not atomic across shards | Checked | The step already names refund or a small loss; no change |

- **Flow:** nothing is used before it is taught; `uses` is empty. The handoff leads into the cache topic's line.
- **Pre-notes:** ten terms, all vocabulary the reel assumes. None is a step's payoff.
- **Gaps:** every syllabus clause maps to a step. None open.
- **Engagement:** hook in step 1, first prediction in step 4, recap in step 16, seven takeaways.

## Looks review, self-review, 2027-01-02

Every step and question frame opened at desktop and phone size.

| # | Where | Finding | Fix |
|---|---|---|---|
| 1 | Steps 4, 6, 7, 9, 11, 13, 14, 15, 17, phone | Labels too small: these steps get only a third of the screen | Redrawn on a shorter canvas with fewer, larger labels |
| 2 | Step 1, phone | "limit" and "let through" touched their numbers | Labels raised, numbers slightly smaller |
| 3 | Step 3, phone | "× 3 counted tiers" ran into 1,041,667 | Label raised, number lowered |
| 4 | Step 17 | The total could stop at 995 | Retimed; it lands on 1,000 |
