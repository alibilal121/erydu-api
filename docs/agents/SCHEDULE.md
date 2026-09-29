# Agent Schedule & Limits

Timezone: **Asia/Baghdad**. The platform that runs a scheduled agent chooses the exact minute inside its window; never depend on an exact time.

## Global limits (apply to every agent)
| Setting | Value |
|---|---|
| Open PRs per agent | 1 |
| New PRs per agent per day | 2 |
| Max diff per PR | 400 changed lines (split bigger work) |
| Direct pushes to `main` | 0 (enforce with branch protection) |
| Agents per repo area at once | 1 (lock label `lock:<area>` on the issue) |
| Stalled work | Supervisor reassigns after 48 h |
| If CI is red on `main` | Only the fixer for that failure runs; everything else waits |
| Deploys | Only by the owner's explicit go; never scheduled |
| Backups | Keep 7 days minimum before any deletion |
| Quiet hours for anything that touches production | none (no production writes are scheduled at all) |

## Task budget: max 5 tasks/day, scaled by difficulty and quality
One **task** = one PR (or one report for read-only agents). The Supervisor sets the size label at triage (`size:1|2|3|5|8`). An agent may not rate its own task lower, and if a task turns out harder it stops and asks for a re-label.

| Size | Points | Examples |
|---|---|---|
| 1 Trivial | 1 | typo, copy fix, doc, config comment |
| 2 Small | 2 | bug with known cause, small UI fix, 20 items or 10 book pages transformed |
| 3 Medium | 3 | feature slice without schema change, one full lesson, test suite for a module |
| 5 Hard | 5 | auth, payments, economy math, migration, cross-repo contract, a book chapter end to end |
| 8 Critical | 8 | security fix, anything near production data — needs Supervisor sign-off **before** starting |

| Class | Who | Max tasks/day | Max points/day |
|---|---|---|---|
| A — high risk | f01, f06, f09, owner-api, db-migrations, server-ops, release-manager, school curriculum/assessment/publisher/classes, book-content-transformer | 5 | 6 (so one Hard task + one Trivial, or three Small) |
| B — standard | all other builders and content authors | 5 | 8 |
| C — read-only / review / reporting | reviewers, auditors, reporters, dispatcher, leads | 5 | 10 (reviewers: up to 10 thorough reviews) |

**Quality controls (a task only counts when it earns it):**
- A task is *done* only after CI is green **and** Review/QA says APPROVED. Work that is not approved does not free up budget.
- CHANGES REQUESTED costs the fix time: the fix counts as a new task at half its size (rounded up) the next day.
- REJECTED twice in a row, or more than 30% rejected over 7 days: the agent is paused and its budget halved until the Supervisor has reviewed why.
- Content (lessons, items, book pages) also needs its content reviewer (School QA / Language Accuracy / Book QA) before it counts.
- Only the owner can raise a budget. The Scheduler Keeper reviews budgets monthly against real approval rates.
- If the day's budget is spent, remaining work waits for tomorrow, even if the agent has time left.

## Cost control (important with 63 agents)
Do **not** run all agents daily. Only these run on a timer; everything else is event-driven or on demand:
- Daily: `daily-reporter`, `comms-dispatcher`.
- Nightly batch (low traffic): `owner-pipeline`, `book-pdf-extractor`, `book-structure-analyzer`, `book-grade-aligner`, `book-content-transformer`, `book-figure-handler` — only while a book is in the pipeline.
- Weekly (rotation below): security, performance, server health, skill graph, mastery analytics, language checks, bridges, upgrade lead.
- Monthly: `scheduler-keeper`.

## Weekly rotation (one day each, to spread load)
| Day | Agents |
|---|---|
| Sun | security-auditor, server-ops, performance-watch |
| Mon | f01, f02, f03, f04, f05 health pass |
| Tue | f06, f07, f08, f09, f10 health pass |
| Wed | f11, f12, f13, f14, f15 health pass |
| Thu | school-skill-graph, school-mastery-analytics, bridge-school-language |
| Fri | lang-level-mapper, lang-audio-pronunciation, lang-translation-i18n, language-upgrade-lead |
| Sat | (rest; only urgent event-driven work) |

A "health pass" = read-only check of the agent's area (tests, endpoints, open issues, drift). It opens an issue only if it finds a real problem.

## Book pipeline limits
| Setting | Default |
|---|---|
| Pages processed per night (total) | 200 |
| Books in the pipeline at once | 2 |
| Stops for the owner (approval gates) | after structure, after rights/safety, after QA (before draft import) |
| Draft import target | scratch database first; production only through the publish workflow with a go |
| Low-confidence OCR pages | never auto-accepted; listed for human check |

## Event triggers
| Trigger | Agent that starts |
|---|---|
| New PR | review-qa (+ school-qa / lang-accuracy-reviewer / book-ingest-qa for content PRs) |
| PR touches auth, uploads, payments, chat | security-auditor |
| New endpoint or contract change issue | owner-web, owner-admin, owner-app (linked by comms-dispatcher) |
| New file in `~/book-inbox/` | book-intake |
| Issue labelled `area:school` / `area:language` | matching lead, then author agent |
| Merge to `main` | release-manager (prepares a plan; waits for go) |

## Kill switch
Set label `freeze` on the tracking issue, or tell the Supervisor "freeze". Scheduled agents check for it first and stop.
