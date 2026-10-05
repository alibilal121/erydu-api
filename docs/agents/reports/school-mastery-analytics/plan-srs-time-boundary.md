# Plan: SRS time-boundary consistency

Agent: school-mastery-analytics

Status: report only; no implementation change.

## What is wrong

**from code:** `services/school/srsService.js` writes `due_at` from the JavaScript scheduler into `school_review_schedules`, while `last_review_at` is written with MySQL `NOW()`. The same service decides whether a review is due with MySQL `NOW()`.

**from code:** The nightly maintenance query also compares `due_at` against MySQL `NOW()` and uses a MySQL `DATE_SUB` interval.

**not verified:** The timezone/serialization contract of `firstSchedule()` and `nextSchedule()`, and the MySQL connection/session timezone in production.

This creates a potential time-boundary inconsistency if scheduler-generated `dueAt` values and MySQL `NOW()` are interpreted in different time zones or formats.

## Example input, described in words

**from code:** A mastered skill receives a scheduler-produced due timestamp near midnight or a daylight-saving/timezone boundary.

**not verified:** If the scheduler timestamp is interpreted in a timezone different from the database session timezone, the skill could become due earlier or later than intended.

No learner or production data was used.

## Fix in words

**from code:** Keep one explicit time basis for all SRS timestamps and comparisons.

**not verified:** The repository does not establish which representation the scheduler intends. The owner should choose and document one convention (preferably UTC), then make scheduler output, SQL storage, due checks, and maintenance calculations use that same convention.

Do not rewrite existing learner history as part of this plan.

## Tests that should exist

1. **Scheduler/database timezone agreement:** given a fixed instant, verify a generated `dueAt` is stored and compared as the same instant.
2. **Near-boundary due check:** a review one second before the fixed current instant is due; one second after is not.
3. **Nightly overdue threshold:** verify the two-interval boundary uses the same time basis as `due_at`.
4. **DST/offset fixtures:** verify timestamps with explicit offsets resolve to the intended instant without local-time drift.
5. **Round trip:** generate a schedule, persist it, read it back, and compare instants rather than local clock strings.

## Verification limits

**not measured:** production timezone configuration, frequency of boundary errors, learner impact, or database/runtime behaviour.

**not verified:** the scheduler implementation in `services/srs/scheduler` and the database connection timezone configuration.
