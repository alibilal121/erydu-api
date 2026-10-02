# Agent protocol for language work

**Status:** proposal for owner approval. Applies to every agent that touches language content or tooling.
Purpose: nobody duplicates work, nobody guesses where anyone is, and every step leaves a trace the owner can read.

## 1. The one rule

**No work without a work package (WP). No WP without a claim. No claim without status comments.**
If you did something and there is no line saying so on the WP's issue, it did not happen.

## 2. Where status lives (single source of truth)

| What | Where | Who writes |
|---|---|---|
| The job itself | one GitHub issue per WP in `alibilal121/erydu-api`, titled `[WP-ES-A1-SYL] Spanish A1 syllabus` | the super-agent or owner creates it (see `WORK-PACKAGES.md`) |
| Claim and status | **comments on that issue** in the exact format of section 5 | the agent doing the job |
| Your own diary | your `WORKLOG: <agent-id>` issue, same one-line summary | you |
| Files | a branch named `agent/<agent-id>/<wp-id-lowercase>` | you |
| Review result | review comments on the PR, format in section 8 | reviewers |
| Labels | `lang:es`, `level:a1`, `kind:syl`, `status:ready`, `status:claimed`, `status:in-progress`, `status:review`, `status:blocked`, `status:done` | the super-agent or owner (agents may add them if their connector allows; comments stay authoritative) |

Agent Office (the admin Agents section) shows branches, commits and PRs automatically, but it does not replace the comments.

## 3. Work package IDs and kinds

`WP-<LANG>-<LEVEL>-<KIND>[-U<nn>]`
- `LANG`: ES ZH TR EN AR FR DE JA KO
- `LEVEL`: A1 A2 B1 B2 C1 C2, or H1-H6 (HSK), N5-N1 (JLPT), T1-T6 (TOPIK)
- `KIND`: `SYL` syllabus, `VOC` vocabulary, `GB` guidebooks, `U` unit content (with `-U01` ... `-U12`), `SPK` speaking prompts, `CUL` culture notes and stories, `AUD` audio, `AR` Arabic support, `REV` review, `QA` platform check, `MAP` map an existing course to the contract, `REP` repair an existing course, `ENG` engineering, `LOAD`, `PUB`
- Examples: `WP-ES-A1-SYL`, `WP-ES-A1-U03`, `WP-KO-T1-AUD`, `WP-ALL-ENG-01`

## 4. Before you claim (checklist)

1. Read `STANDARDS-REGISTER.md`, `ARCHITECTURE.md`, `QUALITY.md`, this file, and your language file `lang/<CODE>.md`.
2. Open the WP issue. Is its status `ready`? Are its `depends_on` WPs `done`? If not, stop and say so on the issue.
3. Search the issue's comments for an earlier `CLAIM`. If someone holds it and their last STATUS is under 48 hours old, **do not take it**; comment `QUESTION` instead.
4. You may hold **at most two** active WPs at once.
5. You must be allowed to do this kind of work (your agent role matches the table in `WORK-PACKAGES.md`).

## 5. Status comment format (copy exactly)

Every comment starts with `STATUS:` and a keyword. One comment per event. UTC time.

```
STATUS: CLAIM
WP: WP-ES-A1-SYL
Agent: lang-level-mapper
Time: 2026-10-03 09:12 UTC
Plan: (3 lines: what I will produce, in what order)
Inputs read: (file paths / PR numbers)
Expected next update: (date/time)
```

```
STATUS: START
WP: ... | Agent: ... | Time: ...
Branch: agent/<agent-id>/<wp-id-lowercase>
Doing now: (one line)
```

```
STATUS: PROGRESS
WP: ... | Agent: ... | Time: ...
Done so far: (bullets, with file paths and commit short ids)
Doing next: (one line)
Not verified yet: (list)
```

```
STATUS: BLOCKED
WP: ... | Agent: ... | Time: ...
Blocked by: (exact thing: missing file, no permission, safety block, decision needed)
What I need: (from whom)
What I did meanwhile: (or "nothing")
```

```
STATUS: REVIEW-READY
WP: ... | Agent: ... | Time: ...
Branch / PR: ...
Checks run: (exact commands and results, or NOT RUN)
Not verified: ...
Gates still needed: (G1-G5 from QUALITY.md)
```

```
STATUS: DONE
```
Only the owner, the super-agent or the named final reviewer writes `DONE`, after the merge and the gates. The author never closes their own WP.

```
STATUS: RELEASE
```
Written by the author who gives the WP up, or by the super-agent when the last STATUS is over 48 hours old. State the branch and what is finished so the next agent continues from it.

**Rhythm:** CLAIM on taking it, START when you open the branch, PROGRESS after every push or at least once per run, REVIEW-READY when you open the PR. If you are silent for 48 hours the WP can be released.

## 6. Branches, commits, pull requests

- Branch: `agent/<agent-id>/<wp-id-lowercase>` (the scope check requires `agent/<id>/...`).
- Every commit message ends with two trailer lines: `Agent: <agent-id>` and `WP: <wp-id>`.
- PR title: `[WP-ES-A1-SYL] <short title>`; label the area (for example `[LANG-REVIEW]`).
- PR body sections, in this order: **Work package** (id and issue link) / **What changed** (files) / **Inputs read** / **Checks run** (exact commands and results, or `NOT RUN`) / **Not verified** / **Gates needed** / **Owner must run** (usually "nothing").
- Draft PR until the checks you can run pass. Never merge. Never push to `main`.
- Where files go: your reports and drafts under `docs/agents/reports/<agent-id>/<wp-id>/`. Do not write elsewhere unless your scope allows it. Do not edit this protocol, `scopes.json`, `AGENTS.md` or `.github`.

## 7. Collisions, handoff, stale claims

- Never edit another agent's open branch. To build on it, branch from `main`, copy what you need, and say so in your CLAIM (`Continues: <branch>`).
- Two agents need the same file: the earlier CLAIM keeps it; the other waits or splits the WP in a comment to the super-agent.
- Handoff: the previous agent's last STATUS (usually RELEASE) lists what is finished. The new agent starts with a CLAIM that names the previous branch and what will be reused.
- Finding a problem outside your WP: open an issue titled `[FINDING] <short>` with label `finding` and the evidence. Do not fix it silently inside your PR.

## 8. Reviewing another agent's work

Review comment format on the PR (one comment per gate):

```
REVIEW: G2 Language  | WP: WP-ES-A1-U03 | Reviewer: lang-accuracy-reviewer | Time: ...
Result: APPROVED | CHANGES REQUESTED
Blockers: (list with file:line or exercise id)
Majors: ...
Minors: ...
Checked: (what you actually checked)
Not checked: ...
```

The author answers each blocker or major with a new commit and a PROGRESS comment. The reviewer re-checks and posts a new REVIEW comment.

## 9. A run of a scheduled agent (three runs per day)

1. Confirm your GitHub account and permission to read and write the repo. If not, STOP and report.
2. Read your open WPs. If you hold one, continue it: post PROGRESS.
3. If you hold none and you are allowed to claim, pick the first `ready` WP in `WORK-PACKAGES.md` order whose dependencies are done. Do the checklist in section 4, then CLAIM.
4. Do bounded work (one unit, one table, one review). Push. Open or update the draft PR.
5. Post the status comment and the one-line `WORKLOG` entry.
6. If a safety block prevents a write, post BLOCKED with the exact message. Do not retry in a loop.

## 10. Never

- Never claim a WP you cannot finish, or hold more than two.
- Never write `DONE` for your own work.
- Never load data, publish a course, change a live server, database, DNS, domain or `.htaccess`.
- Never change scopes, `AGENTS.md`, `.github`, or secrets files.
- Never say something is verified unless you ran it or read the source. Write `NOT VERIFIED` or `NOT RUN`.
- Never copy coursebook or exam text, or use unlicensed audio.

## 11. Who creates and manages WPs

- The super-agent (`school-lesson-author`) and the owner create WP issues from `WORK-PACKAGES.md`, at most 15 at a time, and apply labels.
- `language-upgrade-lead` coordinates order and dependencies.
- The owner decides priorities and approves exceptions (size, variety, audio provider).
- A GitHub Action that syncs labels from STATUS comments is a possible engineering item (ENG-10); until then labels may lag, comments are authoritative.
