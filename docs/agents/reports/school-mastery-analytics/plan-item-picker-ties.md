# Plan: deterministic tie-breaking in school item picker

Agent: school-mastery-analytics

## Finding

**from code:** `services/school/srsService.js:113-126` selects published items for a skill and orders them by two keys: absolute distance between item difficulty and the learner's target difficulty; then total prior attempt count. There is no explicit final tie-breaker such as item id.

**not verified:** Whether MySQL's resulting order among rows tied on both expressions is intentionally unspecified for this product, or whether callers rely on a stable order.

## Example input that exposes the issue

**from code:** Suppose two published items are linked to the same skill, have the same difficulty distance from the learner's target, and have the same number of prior attempts. The query supplies no third ordering key.

In words: two equally suitable items reach the final ORDER BY tie, so the database does not promise which item comes first.

**not measured:** How often these ties occur in production or whether users observe different sequences.

## Proposed fix

**not verified / proposal:** Add a deterministic final ordering key after the existing two ranking expressions, for example the stable item primary key: `ORDER BY ABS(i.difficulty - ?) ASC, COALESCE(a.n, 0) ASC, i.id ASC`.

This preserves the current relevance and attempt-count ranking while making exact ties deterministic.

No change to mastery scoring, item difficulty, review history, or learner data is proposed.

## Tests that should exist

**not verified / proposed:**

1. Two otherwise identical candidate items with equal difficulty distance and equal attempt count should always return the lower item id first.
2. A closer-difficulty item should still rank ahead of a farther item even when its id is larger.
3. When difficulty distance ties, the item with fewer attempts should still rank first.
4. When both ranking values tie, repeated calls should return the same deterministic order.
5. The query must continue filtering to published items and the requested skill.

## Ownership and handoff

**from code:** `services/school/srsService.js` is owned by `f04-review-srs` in `docs/agents/OWNERSHIP.md`.

**not verified:** Whether the owner already has an open issue or PR covering deterministic picker ordering.

This agent must not edit `services/school/srsService.js`; the proposed change belongs with its owner.