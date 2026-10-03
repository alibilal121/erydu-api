# Plan: first-attempt mastery-score/confidence mismatch

Agent: school-mastery-analytics

## What is wrong

**from code:** `services/school/studentService.js:451-466` creates a new mastery row with confidence parameters and a separately stored `mastery_score`.

For a correct first attempt it stores:
- confidence_a = 2
- confidence_b = 1
- mastery_score = 0.5

But the mean implied by those confidence parameters is 2 / (2 + 1) = 0.667.

For an incorrect first attempt it stores:
- confidence_a = 1
- confidence_b = 2
- mastery_score = 0.0

But the implied mean is 1 / (1 + 2) = 0.333.

**from code:** Subsequent attempts calculate the score from confidence_a and confidence_b, so the stored first-attempt score can disagree with the score produced by the next update.

**not verified:** Whether the different first-attempt score is intentional product policy.

## Example inputs that expose it

**from code:** A new skill receives one correct attempt. The row says mastery_score 0.5 while its confidence parameters imply 0.667.

**from code:** A new skill receives one incorrect attempt. The row says mastery_score 0.0 while its confidence parameters imply 0.333.

**not measured:** How often first-attempt rows occur in production or whether the mismatch changes learner-visible behaviour.

## Fix in words

**not verified:** Product owner should choose the intended model.

Option A: make the persisted first-attempt mastery_score equal to the Beta mean implied by the stored confidence parameters. This keeps mastery_score mathematically consistent with later updates.

Option B: deliberately keep a separate first-attempt score policy, but document why it differs and ensure all consumers understand that mastery_score is not always confidence_a / (confidence_a + confidence_b).

No code change is proposed by this reporting agent.

## Tests that should exist

1. First correct attempt: assert the stored score matches the chosen product policy and is consistent with alpha/beta if Option A is selected.
2. First incorrect attempt: same assertion.
3. Second correct attempt after first correct: assert score follows the documented confidence update.
4. Second incorrect attempt after first correct: assert score follows the documented confidence update.
5. Boundary sequence reaching 0.60: assert state becomes practiced.
6. Boundary sequence reaching 0.85: assert state becomes mastered.
7. Regression sequence below 0.85: assert the SRS schedule behaviour matches the documented policy.

## Ownership

**from code:** The affected implementation is services/school/studentService.js.

**from code:** docs/agents/OWNERSHIP.md assigns services/school/studentService.js to school-classes-enrollment.

Therefore this report agent should not modify the implementation; the owner should decide and implement the fix.
