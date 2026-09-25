# Adventure — Mastery Gate System

Status: implemented 2026-09-17.

A **book** is one subject × one term. A **gate** is one published lesson of
that book. Everything below derives from a single table — there is no new
progression storage anywhere in the system.

---

## 1. The one source of truth

`school_lesson_completions` **is** the gate state.

| column | meaning for a gate |
|---|---|
| `user_id`, `lesson_id` | which student cleared which gate (unique together) |
| `score` | 0..1, the blended result of the attempt — kept at its best-ever value |
| `passed` | 1 once `score >= 0.70` — this and only this is what "passed" means |
| `xp_earned` | running total of XP that gate has paid out |

Nothing about locking, unlocking, current position or balance is persisted.
It is all recomputed per request in `services/adventure/gateService.js`.
Delete a completion row and the gate re-locks; that is the intended property.

## 2. Ordering and unlocking

Gates are ordered by **unit `rank_order` → lesson `rank_order` → lesson `code`**.

* Gate 1 of every book is **always unlocked**.
* Gate *i* unlocks **iff gate *i−1* is passed**.
* `currentGateId` = the first gate that is unlocked and not yet passed.
  When a book is fully passed it stays pinned to the last gate, so the map
  never renders without a character.

**Cross-book progression is never blocked.** Every book is always enterable.
Instead, exactly one book — the one with the **lowest percentage-complete that
is not yet finished** — is flagged `is_balance_target`, and its current gate is
`starred`. The star is a nudge. It locks nothing.

Ties break on the larger remaining workload, then on book id, so the flagged
book is stable between requests (`pickBalanceTarget`).

## 3. Units and terms gate nothing

Unit banners are **informational**. A unit shows a COMPLETE (مكتمل) badge when
all its gates are passed; that badge is a reward for the eye.

Term 2 of a subject is simply **a separate book**, reached from an
"Open Term 2" button at the bottom of term 1's map. The button appears once
term 1 is at least **50%** complete (`TERM2_UNLOCK_PERCENT`). Term 1 is not
locked by it, and term 2 is reachable directly by URL regardless.

## 4. Which arcade game a gate runs

Resolved from data, never hardcoded per subject (`resolveGameType`):

```
school_lessons.game_type                    ← the gate says so
  ↳ adventure_locations.default_game_type   ← the book's house default
    ↳ deterministic rotation by position    ← nothing authored yet
```

Valid values: `catcher`, `snake`, `cannon`. Both the BookMap tile and the gate
payload call the same resolver, so they cannot disagree.

---

## 5. How the arcade game relates to the 19-block lesson

**Decision: the arcade game is a quick review layer that FOLLOWS the richer
lesson. It is not the whole gate.**

A gate is one continuous sequence, not two systems bolted together:

```
BookMap tile tapped
      │
      ▼
/school/lessons/<lessonId>?gate=1&book=<bookId>
      │   The 19-block interactive lesson.  ── TEACHES ──
      │   Scored the way school lessons have always been scored, from
      │   lesson_block_answers. On finish, Lesson.jsx does NOT show the
      │   usual reward screen — in gate mode it forwards, replacing history.
      ▼
/adventure/gate/<lessonId>?book=<bookId>&lessonScore=<0..1>
      │   The arcade round: catcher | snake | cannon.  ── CHECKS ──
      │   A short recall check over content just taught.
      ▼   on win
POST /adventure/progress/advance { lesson_id, score }
      │   score = lessonScore × 0.6  +  arcadeAccuracy × 0.4
      │   passed = score >= 0.70     → upsert into school_lesson_completions
      ▼
back to /adventure/book/<bookId>   — the same map, via the ?book= param
```

### Why this way

* **The lesson carries the weight (60/40).** Passing a gate has to mean the
  student understood the lesson, not that they are good at a falling-objects
  game. A student who aced the arcade but scored 0.5 on the lesson lands at
  exactly 0.70 — they scrape through, which is the intended ceiling for
  "good reflexes, shaky understanding".
* **The arcade earns its place** as the thing that makes recall feel like
  play, rather than being a parallel scoring system the lesson knows nothing
  about.
* **Arriving cold still works.** Opening `/adventure/gate/<id>` directly (an
  old link, the Learning Tree, a replay) shows a *"Study the lesson first"*
  button and scores on the arcade round alone. Nothing dead-ends.

### Implementation notes

* `arcadeAccuracy()` in `GateChallenge.jsx` computes `correctCount / total`.
  **Do not use the games' `score` field for this** — it is an arcade points
  counter (`s.score += 1 + streak/5`), routinely 10–40, not a 0..1 accuracy.
* Gate mode is entered purely by the `?gate=1` query param, so the school
  lesson page behaves exactly as before for every non-gate visit.

---

## 6. XP

Minted in exactly one place: `services/adventure/gateRewardService.js`.

| event | XP |
|---|---|
| first time a gate is passed | **10** |
| first pass with a perfect score | **15** |
| replaying a gate already passed | **2** |
| losing | 0 |

XP is **spent** on avatar bases and cosmetics. A cosmetic with `unlock_xp > 0`
is bought with XP; the existing gem-priced catalogue keeps working so no
balance is stranded.

**XP can never skip, unlock or bypass a gate.** The gate is a mastery check;
buying past it would make the check meaningless and drop an unprepared student
into content they cannot follow.

If a stuck-student sink is wanted later, two designs are already declared in
`STUCK_STUDENT_SINKS` — extend that table rather than inventing a bypass:

* `HINT_ON_NEXT_ATTEMPT` — spend XP to reveal a hint on the next attempt.
* `LOWERED_THRESHOLD` — spend XP to lower the pass mark to **0.55 for one
  retry of one gate**, then it snaps back to 0.70.

Both keep the check intact: the student still has to answer correctly.

---

## 7. The four endpoints

All authenticated. All read identity through `uid(req)` → `req.user.userId`.

| endpoint | returns |
|---|---|
| `GET /adventure/books` | every book with `progress` and `is_balance_target` |
| `GET /adventure/books/:bookId/gates` | `book`, `units`, ordered `gates` (`passed`/`unlocked`/`starred`/`game_type`), `currentGateId`, `progress`, `next_term`. **`:bookId` accepts a book id or a subject id** — a subject id resolves to the first published book of that subject matching the student's grade and branch. |
| `GET /adventure/world-tree` | every book with nested `units` and `gates`, for `/adventure/tree` |
| `GET /adventure/gate/:lessonId` | the mini-game payload (`gameType`, `bookId`, `gateIndex`, statements or questions) |

`POST /adventure/progress/advance { lesson_id, score }` is the only write.
A missing or non-numeric `score` is a 400 — a gate win is never defaulted into.

## 8. Front-end rules worth not re-breaking

* **The character sprite is pinned to `data.currentGateId` and nothing else.**
  It is rendered by the tile whose `lesson_id` matches, so it cannot drift.
* **Replaying a non-current passed gate pans the camera, never the character.**
  `focusGate()` sets `focusedGateId` and calls `scrollIntoView` — the sprite is
  not re-parented. Implemented explicitly so it is not improvised away.
* **No `localStorage`.** Last-visited-gate memory was removed; the server's
  `currentGateId` is authoritative.
* Tile states: green passed, amber pulsing current, grey locked. Stacking is
  passed behind (z 1) → current (z 2) → locked in front (z 3) → character (z 10).
* Tapping a gate goes to `/school/lessons/<id>?gate=1&book=<bookId>`, so the
  return-to-map button lands on the map it came from.
* **Scroll-only for v1.** Pinch-to-zoom on the Book Map is deliberately
  deferred — no transform scaling, the native scroller does the work.
* There is **no per-book tree toggle**. One unified Learning Tree lives at
  `/adventure/tree`, reached from the tree icon in the BookMap header and the
  world map header.
* `/adventure/location/:id` and `/school/subjects/:gradeId/:subjectId` are
  **removed**. A cube on the world map opens `/adventure/book/<cube id>`, and
  SchoolHome's subject cards open `/adventure/book/<subject id>` (resolved
  server-side).
