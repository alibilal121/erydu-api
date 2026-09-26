# Platform Coherence, HSK1 Pilot & Navigation Refactor — Handoff Plan

**Status:** Planning/briefing document only. Nothing in this document has been executed. This is a handoff brief for a new session — it sets goals, known context, and ground rules; it deliberately does NOT pre-decide implementation details that need a fresh audit.

**Repos:** `erydu-api` (Node/Express + MySQL), `daybook-web` (React), `daybook-app` (Flutter), `daybook-admin` (admin panel). All under GitHub owner `alibilal121`, all current on `main` as of 2026-09-26.

**Read this first:** branch `plan/language-learning-upgrade` in `erydu-api`, file `docs/language-learning-upgrade-plan.md`. That's the prior audit this plan builds on — it has the verified DB schema (`courses`/`units`/`lessons`/`exercises`/`practice_mistakes`/`vocabulary`/`legendary_progress`), the real content inventory, and a P0–P7 backlog. P0 (wire the mistake-tracker) and P1 (fix a broken exercise + two placeholder "rickroll" videos) from that plan are already done and merged to `main` in both `daybook-app` and `daybook-web`. This new plan covers three further workstreams the product owner wants tackled together.

---

## Workstream 1: XP, Rewards & Purchase Coherence (language-learning + school)

**Goal:** one coherent progression/economy model across the language-learning feature and the separate "school" curriculum feature — right now these look like two parallel systems that were never explicitly reconciled.

**What's known so far (verify freshly — don't assume still accurate):**
- Language learning: hearts (`services/heartsService.js`, admin-configurable max/regen, not hardcoded), XP with levels (`XP_PER_LEVEL = 100`), combo/streak tracking, `legendary_progress` (per-lesson perfect-run replay mode), an achievements system driven by DB-defined criteria (`lessons_completed`, `days_streak`, `xp_earned`, `units_completed`).
- Purchases: a gem store (gem-related tables/routes, `GemStoreScreen` / gem-store UI on both frontends), Stripe-backed course purchases (`courses.price`/`currency`/`stripe_price_id` columns, `routes/paymentRoutes.js`, Stripe webhook handlers already registered in `server.js`).
- "School" is a separate, parallel curriculum system (`services/studentService.js` and related routes) with its own progress/scheduling concepts — only glimpsed, not fully audited, in the prior pass. It references a "spaced-repetition schedule" scoped to itself, distinct from the language courses' vocabulary/exercises.

**Required first step — a full, honest audit, not an assumption:** trace every XP-awarding code path (language lessons, school lessons/assessments, anywhere else XP is granted), every gem/currency-earning and -spending path, and every purchase/entitlement check (Stripe webhooks, course price gating, one-off vs. any subscription logic) in both features. Produce a comparison: what's already shared infrastructure, what's duplicated with divergent logic, what's outright inconsistent (does finishing a school lesson award XP the same way a language lesson does? do achievements fire from both? is there one gem ledger or two?).

**Then propose — don't silently execute** — a target architecture: one source of truth for XP/level calculation and one purchase/entitlement service both features call into, with language- and school-specific rules layered on top instead of duplicated point-award logic. If unifying would change existing user-facing numbers (e.g. the two systems currently converting XP-to-level differently), flag that as a product decision, not something to change quietly.

**Deliverable:** a written sub-plan (audit findings + proposed unified architecture + migration approach for any schema changes) before touching code — same discipline as the already-completed first plan.

---

## Workstream 2: Language-Learning Architecture Redesign — HSK1 Pilot (Chinese)

**Goal:** address the architectural gaps already identified in the prior plan's backlog (P2–P7: real spaced repetition, speaking practice inside the core graded flow — not just the disconnected standalone "Speaking Prompts" feature, stored native-speaker audio instead of live third-party TTS, actually using the already-built-but-unused `matching` exercise type, a decision on the unused `story` lesson type). Rather than iterating on these in the abstract, **pilot the redesigned architecture end-to-end on one concrete, well-defined curriculum: HSK1** — the standard, published first-level Mandarin Chinese proficiency syllabus (~150 core vocabulary words/phrases and its basic grammar points). Use the real, published HSK1 word/grammar list as the content source — do not invent an ad-hoc substitute list.

**Scope of the pilot:**
- Design (or extend) the unit/lesson/exercise structure so it can faithfully represent HSK1's actual topic groupings — this may mean restructuring `chinese-basics` itself, or introducing it as a distinct course entry. That's a decision to surface to the product owner with a clear recommendation, not something to assume silently.
- Apply whichever of the P2–P7 upgrades are in scope for a meaningful pilot. At minimum: real spaced-repetition review scheduling over the HSK1 vocabulary set (the single most standard, expected feature for a structured vocabulary curriculum like this). Ideally also: at least one real speaking/pronunciation exercise wired into the graded lesson flow, and genuine use of the `matching` exercise type for vocabulary-to-meaning drills — both already exist in the UI code on both platforms and are simply unused today.
- Keep the existing exercise schema (`type`/`question`/`options`/`correct_answer`/`hint`/`difficulty`/`xp_reward`) unless a genuinely new capability (e.g. speaking) requires a new `type` value — don't invent new fields casually.
- **HSK1-for-Chinese only in this pass.** Do not build out Arabic/English/Spanish/Turkish/School in the same pass — validate the new style here first, then report back on what worked and what the repeatable pattern should be before deciding whether/how to extend it to other languages.

**Deliverable:** HSK1 content plus whatever architecture changes it required, on a clearly separated branch per repo, plus a short report: what worked, what didn't, and the recommended template for extending the pattern to other courses.

---

## Workstream 3: Sidebar / Navigation Icon Cleanup (Flutter + React consumer apps — not the admin panel)

**Goal:** reduce clutter and remove genuine duplication in the primary navigation of both consumer-facing apps.

**Where to look:**
- Flutter: `daybook-app/lib/screens/dashboard/dashboard_screen.dart` — `_navGroups()` (desktop sidebar groups: Learn, School, Marketplace, Social, etc.), `_standaloneLinks()` (Chat/Profile/Settings), `_mobileTabs()` (bottom nav: Home/Learn/School/Chat/You), `_legalLinks()`.
- React: find `daybook-web`'s equivalent nav/sidebar config (Flutter's own code comments describe it as "mirrors React Sidebar.jsx + MobileNav.jsx 1:1" — locate and read the actual current source of truth there; don't assume it's still identical to Flutter's without checking).

**Task:** audit both for (a) entries that are genuinely redundant (two nav items landing on the same or near-identical destination), (b) structure that made sense before Workstream 1 unifies language + school but may not make sense after (e.g., if XP/purchase becomes one coherent system, should "Learn" and "School" stay fully separate top-level groups, or become one "Learning" area with sub-navigation?), (c) icons that are visually too similar/confusing at a glance. Propose one consolidated structure for both platforms — keep them 1:1 with each other, matching the app's existing cross-platform-parity convention — get it reviewed, then implement identically on both.

---

## Ground rules (same discipline as the work this plan builds on)

- Audit and write findings/a sub-plan before making destructive or wide-reaching changes. Don't execute silently on an assumption.
- Read actual current code and live data before asserting facts — everything under "what's known so far" above is carried over from an earlier audit and must be re-verified fresh, not trusted as still accurate.
- Keep each workstream on its own clearly-named branch per repo; never commit directly to `main`.
- Any change to production data (not code) must list the exact rows/tables affected and get explicit sign-off before executing — same pattern already used for this app's earlier debris cleanup.
- Report back with a written summary and confirmed branch names per repo, in the same handoff style used throughout this project so far.
