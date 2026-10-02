# School mastery maths review

Agent: school-mastery-analytics

All statements below are marked **from code** or **not verified**. No server, database, learner data, or runtime execution was used. **not measured** applies to learner/item population behaviour.

## Attempt → mastery

**from code — `services/school/studentService.js:392-413`:** Each logged school attempt is inserted into `school_attempts` with correctness, score, duration, distractor, template code, and difficulty-at-time.

**from code — `services/school/studentService.js:415-433`:** Mastery and SRS updates are best-effort after the attempt insert; failures are caught and do not fail the attempt request.

**from code — `services/school/studentService.js:438-445`:** The item-to-skill links are loaded from `school_item_skills`. If an item has no linked skills, mastery update returns without changing any mastery state.

**from code — `services/school/studentService.js:445-449`:** Each linked skill is processed separately using the user's `school_mastery_states` row.

**from code — `services/school/studentService.js:451-466`:** On the first attempt for a skill, correct gives confidence parameters alpha=2, beta=1 and stores mastery_score=0.5; incorrect gives alpha=1, beta=2 and stores mastery_score=0.0. State is `learning`, evidence_count=1, and last_practiced_at is set with `NOW()`.

**from code — `services/school/studentService.js:467-482`:** Later attempts add 1 to alpha for a correct answer or 1 to beta for an incorrect answer, then calculate `score = alpha / (alpha + beta)`. State is `mastered` at score >= 0.85, `practiced` at score >= 0.60, otherwise `learning`. Evidence count increments by one.

**from code — `migrations/000_baseline_schema.sql:2295-2311`:** `school_mastery_states` has one row per user/skill, with state, mastery_score, confidence_a, confidence_b, evidence_count, last_correct_at, last_practiced_at and updated_at.

### Mastery edge cases

**from code:** Once confidence_a and confidence_b are positive, the mastery denominator is positive, so the shown mastery formula has no divide-by-zero path from normal initialized state.

**from code:** First-attempt stored mastery_score does not equal the mean implied by its stored confidence parameters: correct stores 0.5 while (2/(2+1)) is 0.667; incorrect stores 0.0 while (1/(1+2)) is 0.333. On the next attempt, the code calculates from confidence_a/confidence_b rather than the stored first-attempt score.

**not verified:** Whether that first-attempt mismatch is an intentional product policy or a defect.

**from code:** A multi-skill item applies the same correct/incorrect evidence once to every linked skill.

**not verified:** Whether every linked skill is equally assessed by each item.

**not measured:** How often items have zero, one, or multiple skill links, and whether duplicate links can occur.

## Review scheduling

**from code — `services/school/srsService.js:9`:** SRS entry threshold is mastery_score >= 0.85.

**from code — `services/school/srsService.js:14-39`:** After an attempt, the scheduler reads mastery. Below 0.85 it deletes an existing review schedule and returns no schedule.

**from code — `services/school/srsService.js:41-49`:** First SRS entry uses `firstSchedule(wasCorrect)`.

**from code — `services/srs/scheduler.js:9-24`:** The first schedule is 1 day, ease 2.5, repetitions 1 for correct or 0 for incorrect, due one day after the supplied/current time.

**from code — `services/srs/scheduler.js:31-49`:** On subsequent review, correct increases ease by 0.05 up to 3.0 and sets interval to max(1, round(previous interval × new ease)); incorrect decreases ease by 0.20 down to 1.3, resets repetitions to 0 and interval to 1. Interval is capped at 180 days.

**from code — `services/school/srsService.js:52-65`:** Existing schedules persist the next due date, interval, ease, repetitions and last review time.

**from code — `migrations/000_baseline_schema.sql:2353-2367`:** `school_review_schedules` is unique per user/skill and stores due_at, interval_days, ease_factor, repetitions and last_review_at.

**from code — `services/school/srsService.js:71-85`:** Due reviews use `due_at <= NOW()` and are ordered oldest due first.

**from code — `services/school/srsService.js:147-156`:** Nightly maintenance marks a mastered skill `needs_review` when due_at is more than two stored intervals behind NOW().

**not verified:** The database/session timezone configuration and the scheduler's relationship to local school time are not measured. The baseline migration sets SQL timezone to UTC during import, but that does not establish the runtime session timezone.

## Item statistics

**from code — `migrations/000_baseline_schema.sql:2197-2210`:** `school_item_stats` stores attempts_total, attempts_correct, success_rate, discrimination, avg_duration_ms, abandon_rate, last_calibrated_at and updated_at.

**from code — `migrations/000_baseline_schema.sql:2029-2048`:** `school_attempts` stores is_correct, score, duration_ms, distractor_id, difficulty_at_time, template_code and created_at.

**from code — `migrations/000_baseline_schema.sql:2211-2234`:** `school_items` stores authored difficulty separately from observed item statistics.

**not verified:** No current repository service inspected in this run writes `school_item_stats`; therefore the implemented formulas for success_rate, discrimination, average duration and abandon_rate are not verified.

**not measured:** No item difficulty, discrimination, response-time, abandonment, or ambiguity rates were measured because learner/database data is unavailable by design.

## Problems and checks

1. **First-attempt mastery-score mismatch — from code:** `studentService.js:453-465` stores confidence parameters whose implied mean differs from the stored mastery_score on the first attempt.
   **not verified:** Product intent.

2. **Missing skill link silently skips mastery — from code:** `studentService.js:439-443`.
   **not measured:** Frequency or content-validation coverage.

3. **Multi-skill evidence is duplicated across skills — from code:** `studentService.js:445-484` updates every linked skill from the same binary attempt.
   **not verified:** Whether this is intended weighting.

4. **Best-effort updates can leave partial state — from code:** `studentService.js:415-433` catches mastery and SRS failures separately after the attempt has already been inserted.
   **not measured:** Frequency of such failures.

5. **Item-statistics formula coverage is missing — not verified:** The schema defines fields, but the formulas/writer were not verified in the current service set.

6. **Time-zone semantics — from code:** review comparisons and overdue maintenance use database `NOW()`; **not verified** whether runtime DB timezone matches intended school timezone.

7. **Tie handling — not verified:** The item picker orders by absolute difficulty distance and attempt count but does not define an explicit final tie-breaker (`services/school/srsService.js:113-126`). Equal candidates can therefore have database-dependent ordering.

8. **Adaptive difficulty range — from code:** `services/school/srsService.js:107-110` maps mastery to `1 + mastery * 3.5`; **not verified** that this range matches the authored `school_items.difficulty` scale or all valid values.

9. **"Never seen correctly" comment mismatch — from code:** `services/school/srsService.js:112` says the picker prefers items "never seen correctly", but the SQL only counts all attempts and orders by count; it does not filter out items previously answered correctly.
   **not verified:** Whether the comment is stale or the intended behaviour is incomplete.

## Required sources not present/verified

**not verified:** No files were present under `docs/agents/reports/school-assessment-designer/` or `docs/agents/reports/school-skill-graph/` in the repository tree inspected for this run, so those requested reports could not be reviewed.

**not verified:** No existing `docs/agents/reports/school-mastery-analytics/mastery-math.md` existed on main at the start of this run.

## Verification limits

**not measured:** learner outcomes, item difficulty in practice, discrimination, response-time distributions, abandonment, ambiguity, mastery regression frequency, schedule accuracy, or production error rates.

**not run:** tests, server code, database queries, or deployment actions.

## Next run

**from code:** The most concrete code-level issue to turn into a plan is the first-attempt mastery-score/confidence mismatch. A secondary review should inspect item-statistics generation and the SRS picker tie/comment mismatch.

