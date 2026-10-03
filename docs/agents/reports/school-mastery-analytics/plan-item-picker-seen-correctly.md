# Plan: adaptive item picker does not enforce “never seen correctly”

Agent: school-mastery-analytics

## Finding

**from code:** `services/school/srsService.js` in `getNextItemsForSkill()` says the picker should prefer items with “some randomness, never seen correctly”.

**from code:** The SQL subquery counts all attempts per item:

`SELECT item_id, COUNT(*) AS n FROM school_attempts WHERE user_id = ? GROUP BY item_id`

and the ordering is:

`ORDER BY ABS(i.difficulty - ?) ASC, COALESCE(a.n, 0) ASC`

Therefore an item that the learner has already answered correctly is not excluded. It is only penalized by its total attempt count.

**not verified:** Whether the comment is the intended product rule or only an outdated description.

## Example input

**from code:** Suppose a learner has mastery for the skill and there are two published items at equally suitable difficulty. Item A has never been attempted. Item B was answered correctly once. Both are eligible because there is no predicate excluding B after a correct attempt. Item B may still be returned, depending on ordering and the limit.

No learner data was used.

## Proposed fix in words

**not verified:** If the intended rule really is “never seen correctly”, the query should retain enough per-item history to distinguish an item with at least one correct attempt from one with none, and explicitly exclude items already answered correctly for that user/skill before applying the difficulty/attempt-count ordering.

**not verified:** If repeated practice of correctly answered items is intentional, the comment should instead be corrected to describe the actual selection policy.

No code change is proposed by this reporting agent.

## Tests that should exist

**not verified:** Add repository tests covering:

1. an unseen item is eligible;
2. an item with only incorrect attempts is eligible;
3. an item with at least one correct attempt is excluded when the “never seen correctly” rule is intended;
4. difficulty ordering still prefers the closest target among eligible items;
5. attempt-count ordering still breaks otherwise equal candidates;
6. no eligible item returns an empty result rather than incorrectly returning an already-correct item.

## Ownership and next action

**from code:** `services/school/srsService.js` is owned by `f04-review-srs` in `docs/agents/scopes.json`.

**from code:** This is an item-selection/item-quality concern, so the requested coordination label is `agent:school-assessment-designer`.

**not verified:** No runtime or production impact was measured.
