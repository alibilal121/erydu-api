# Plan: item-skill weights are ignored by mastery updates

Agent: school-mastery-analytics

## Finding

**from code:** `migrations/000_baseline_schema.sql` defines `school_item_skills.weight` as a stored decimal weight with a default of 1.000.

**from code:** `services/school/studentService.js` loads the linked skills for an attempted item and applies the same binary correct/incorrect evidence update to each linked skill. The mastery update does not read or apply `school_item_skills.weight`.

**not verified:** Whether the weight column is intended to influence mastery evidence, or is reserved for another consumer.

## Example input described in words

An item is linked to Skill A with weight 1.000 and Skill B with weight 0.250. A learner answers the item correctly.

**from code:** The current mastery update gives both skills one full correct observation. The stored weights do not change the evidence contribution.

**not measured:** How common weighted multi-skill items are in real data.

## Fix in words

Confirm the product meaning of `school_item_skills.weight`. If it is intended to weight mastery evidence, update the mastery calculation so each skill's evidence contribution uses that weight, with an explicitly documented rule for fractional evidence and threshold behaviour. If the weight is not intended for mastery, document its actual consumer and preserve the current binary update.

Do not change scoring or history in this reporting task.

## Tests that should exist

1. A single-skill item with weight 1 behaves exactly as today.
2. A multi-skill item with unequal weights verifies the intended evidence contribution for each skill.
3. A zero or very small weight follows the documented rule.
4. Repeated attempts preserve the intended cumulative evidence semantics.
5. Mastery threshold transitions are checked for weighted and unweighted cases.
6. Existing schedules remain consistent with the resulting mastery state.

## Ownership

**from code / repository ownership:** `services/school/studentService.js` is owned by `school-classes-enrollment`.

No implementation change is proposed by this agent.
