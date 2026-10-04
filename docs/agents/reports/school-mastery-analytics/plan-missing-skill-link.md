# Plan: items without skill links silently skip mastery

Agent: school-mastery-analytics

## What is wrong

**from code:** `services/school/studentService.js:438-443` loads the skill links for an attempted item. If the query returns no links, `updateMasteryForAttempt()` returns immediately.

**from code:** The attempt itself has already been inserted into `school_attempts` before mastery processing. The surrounding `logAttempt()` flow catches mastery failures separately, so an attempt can be recorded even when no mastery state is changed.

**not verified:** Whether every published school item is guaranteed by the content workflow to have at least one skill link.

**not measured:** How many published items lack skill links, how often affected attempts occur, or whether this changes learner-visible mastery in production.

## Example inputs that expose it

**from code:** A published item is presented to a learner and has zero rows in `school_item_skills`. The learner submits a correct answer. The attempt is recorded, but `updateMasteryForAttempt()` finds no linked skill and makes no `school_mastery_states` update.

**from code:** The same item can therefore accumulate attempts without contributing evidence to any skill mastery state.

**not verified:** Whether this situation is reachable through the current publishing workflow.

## Fix in words

**not verified:** The content owner should decide the desired invariant.

Preferred design: require every published mastery-relevant item to have at least one valid skill link before publication, and surface a clear validation error when publishing would violate that invariant.

If legacy or exceptional items are intentionally skill-less, explicitly mark them as non-mastery items and make the attempt path's exclusion intentional and documented.

No implementation change is proposed by this reporting agent.

## Tests that should exist

**not verified:** Add repository tests covering:

1. publishing an item with no skill link is rejected when the item is mastery-relevant;
2. publishing an explicitly non-mastery item without a skill link is allowed if that product concept exists;
3. a mastery-relevant item with one skill link updates that skill after an attempt;
4. a mastery-relevant item with multiple skill links updates each intended skill exactly once;
5. an attempt against a skill-less item cannot silently appear to have contributed to mastery;
6. the validation and attempt behaviour remain consistent for correct and incorrect answers.

## Ownership and coordination

**from code:** `docs/agents/OWNERSHIP.md` assigns `services/school/studentService.js` to `school-classes-enrollment`.

**from code:** This report agent must not modify that implementation file.

**from code:** The issue concerns item-quality/content validation because missing skill links determine whether a published item contributes to mastery.

**not verified:** Coordination with `agent:school-assessment-designer` is therefore requested by the task policy; the implementation owner remains `school-classes-enrollment`.
