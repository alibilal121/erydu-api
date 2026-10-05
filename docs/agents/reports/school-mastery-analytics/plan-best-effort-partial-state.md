# Plan: best-effort attempt-to-mastery/SRS partial state

Agent: school-mastery-analytics

## Finding

**from code:** `services/school/studentService.js:407-433` inserts the learner attempt first, then updates mastery and SRS in separate best-effort try/catch blocks. A failure in either follow-up is logged and the request still returns `{ id, ok: true }`.

**from code:** Mastery and SRS can therefore be absent or stale even though the corresponding attempt row was accepted.

**not verified:** How often either follow-up fails in production, whether retries/reconciliation exist elsewhere, or whether this best-effort contract is intentional.

## Example input described in words

**from code:** An otherwise valid attempt is inserted successfully. If the mastery update throws after the insert—for example because its skill-link query or mastery write fails—the attempt remains stored while mastery is not updated. If the SRS block then also fails, the attempt has neither a current mastery-derived review schedule nor a reported request failure.

**not measured:** Frequency or learner impact.

## Fix in words

The owning agent should define an explicit consistency policy rather than silently treating the three writes as independent success.

Possible design: keep the attempt as the source event, record a durable follow-up/reconciliation signal when mastery or SRS processing fails, and make the repair idempotent. Do not rewrite learner history and do not make a failed secondary calculation erase an already-recorded attempt.

**not verified:** The repository's intended retry/job infrastructure and transaction policy were not inspected deeply enough to select the final mechanism.

## Tests that should exist

1. Attempt insert succeeds and mastery update fails: request behaviour and persisted state are explicitly asserted.
2. Attempt insert succeeds and SRS update fails: request behaviour and persisted schedule state are explicitly asserted.
3. Both follow-up operations succeed: current behaviour remains unchanged.
4. Retry/reconciliation, if introduced, is idempotent and does not duplicate evidence.
5. A missing skill link remains a deliberate, test-covered no-op if that is still the intended policy.
6. No test uses live learner data or a production database.

## Ownership

**from code / ownership map:** `services/school/studentService.js` is owned by `school-classes-enrollment`.

This report proposes no code change by school-mastery-analytics.
