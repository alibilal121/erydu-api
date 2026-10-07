# New agent accounts: what to create, what to reuse

> **Superseded 2026-10-07:** the owner will reuse the existing agents; no new accounts or emails are needed. Per-book work is now tracked in `docs/agents/books/<grade>-<subject>/BOOK.md`.

**Status:** proposal for the owner. Nothing here creates an account, an email or a server setting.
Companion to `AGENT-AUDIT-2026-10-07.md`. The full list with one row per agent is `books/accounts.csv`.

## 1. Short answer

The existing agents are **enough for most of the new work**. Create only **9 new accounts now**; add the rest when a wave starts.

| Need | Reuse (no new account) | New account |
|---|---|---|
| Stage leads (5) | `school-curriculum-architect` is the stage lead for all stages (scope added) | none |
| Language leads (9) | `language-upgrade-lead` stays the overall coordinator | **3 group leads** instead of 9 (below) |
| Stories | `lang-culture-stories` (scope added: `languages/stories/**`) | 2 clones later, only when story production starts |
| Language mock exams | `lang-level-mapper` writes the blueprints (scope added: `languages/exams/**`), `lang-exercise-generator` the items | none |
| School mock exams | `school-assessment-designer` (scope added: `books/exams/**`) | none until it is overloaded |
| Free-book library | Claude, on request (the work needs scripts run on the server, which agents cannot do) | none |
| Grade 12 Physics book | `books-erydu` (already exists) | none |
| Grade 12 Biology and Chemistry books | `school-lesson-author` wrote them (85 and 75 lessons); keep it as steward for now | optional |
| **Grade 12 books with no content** (Arabic, Economics, Geography, History, Islamic, Math) | none (a steward must stick with one book) | **6 stewards** |

So: **6 book stewards + 3 language leads = 9 accounts**, instead of 26. The other 118 book stewards are created wave by wave (`books/registry.json`).

## 2. Create now (9)

| # | Agent id (also the GitHub login) | Email (suggested) | Job |
|---|---|---|---|
| 1 | `book-g12-arabic` | `book-g12-arabic@erydu.com` | Grade 12 Arabic Language book |
| 2 | `book-g12-economics` | `book-g12-economics@erydu.com` | Grade 12 Economics |
| 3 | `book-g12-geography` | `book-g12-geography@erydu.com` | Grade 12 Geography |
| 4 | `book-g12-history` | `book-g12-history@erydu.com` | Grade 12 History |
| 5 | `book-g12-islamic` | `book-g12-islamic@erydu.com` | Grade 12 Islamic Education |
| 6 | `book-g12-math` | `book-g12-math@erydu.com` | Grade 12 Mathematics |
| 7 | `lang-lead-es-fr-de` | `lang-lead-es-fr-de@erydu.com` | Spanish, French, German: coverage, next-level plan, stories, audio, clips, exams |
| 8 | `lang-lead-tr-ar-en` | `lang-lead-tr-ar-en@erydu.com` | Turkish, Arabic, English |
| 9 | `lang-lead-zh-ja-ko` | `lang-lead-zh-ja-ko@erydu.com` | Chinese, Japanese, Korean |

The groups follow script and exam family so each lead's reviewers overlap: European languages with Latin script, Turkish with Arabic and English (the platform's support language), and the three East-Asian languages (fonts, tone/pitch, JLPT/HSK/TOPIK).

## 3. About the emails
- The repo does not record the email of any existing agent, so these follow the **login = agent id** convention that your 41 existing accounts use (some carry a suffix such as `1` or `-erydu` where the name was taken: do the same if GitHub says the login is taken).
- The address after the `@` is only a suggestion. Options: (a) forwarders on `erydu.com` to your own inbox (cPanel), (b) your Gmail with a `+agent-id` alias, (c) any other mailbox you control. Each GitHub account needs its **own** address and two-factor authentication (Agent Hub, Setup step 1).
- GitHub allows automation ("machine") accounts but each should be clearly an agent and owned by you. Create them at the pace you can set up (about 10 to 12 a week); do not create the 118 later stewards in advance.
- I have not created any email forwarder or account. Setting up mail on the server is a change to the live server and needs your explicit go.

## 4. After you create an account
Agent Hub, Setup tab, the 7 steps: GitHub account, invited as collaborator to the repos, connected to the ChatGPT agent, identity test comment, prompt pasted (from `AGENT-PROMPTS.md`, Tier 7), daily task created, first real run. Then paste its first task from section 10 of the audit into the Tasks tab.

## 5. When to add more
- A steward or lead is **overloaded** when its tracking issue shows work waiting more than 48 hours with its daily budget spent. Then split: a second steward for the same subject, or a single-language lead split out of a group lead (`lang-lead-<xx>` entries are already in `scopes.json`).
- Stage leads: if `school-curriculum-architect` cannot keep up with the stage reports, create `stage-lead-<stage>` (entries exist).
- Wave 2 onwards: take the next wave's rows from `books/accounts.csv`; add the steward ids to `scopes.json` first (the scope check rejects unknown agents).
