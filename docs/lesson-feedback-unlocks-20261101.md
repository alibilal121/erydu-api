# Erydu Learn-by-Contributing — behavior and rollout

## Student flow
1. A learner finishes a School or Languages lesson. At the completion screen, the learner may share an idea, improvement, or error report to request an extra lesson.
2. The server verifies that the lesson was completed. Feedback is scored for specificity, actionability, and educational usefulness, with a final score from 1–10.
3. The configured minimum score (currently 7/10) is required for an extra lesson credit. The screen shows the result and a Continue button only when the server confirms the credit is ready.
4. Pending or uncertain feedback stays pending or goes to human review. Model failure, delay, or manual review never grants temporary credit. Feedback may be checked again from the student screen.
5. Existing daily lessons, purchased courses, completed lessons, and Pro access are preserved. The current production settings read on 2026-11-02 were: feature enabled, one free daily lesson, and up to nine approved bonus lessons per day (ten total).
6. Students see their own scores and history. Community rankings require per-record opt-in and use anonymous pseudonyms.
7. AI can mark feedback as a potential code task. An administrator reviews it, then may create a draft Agent Office task. Nothing is automatically sent to GitHub or deployed.

## Model routing and privacy
- The authorized Mac coding worker now uses sequential OpenCode free-model routing, then local `ollama/ornith-1.5:9b`. A synthetic `READY` check succeeded through Flint Free.
- Beam Free is omitted because the provider does not serve Iraq.
- The local lesson reviewer now tries OpenCode DeepSeek V4.1 Flash Free, then GLM 5.3 Flash Free, then local Ollama. The owner approved sending redacted learner feedback to those free providers; checks used synthetic feedback only, not learner records.
- The server redacts common email addresses, phone numbers, and links before a worker claims feedback. Worker logs contain model IDs, result stages, and contribution IDs, not the submitted text.
- The feedback reviewer runs on the authorized local computer, not the production web server. If all models fail, feedback must remain pending or enter human review without lesson credit.

## Safeguards
- Do not bias feedback scores by spelling, age, dialect, language, response length, or student demographics.
- Student text is untrusted. It must not trigger browsing, code execution, or agent tasks automatically.
- Existing Support page remains for contact and help. Lesson feedback is presented in the completion and daily-limit flows, not as a contributions panel on Support.

## Remaining rollout checks
- [x] Additive API routes and migration are in the feature branch; the production database has not been migrated by this work.
- [x] Feature-branch completion and daily-limit screens include direct feedback; the Support contribution panel is removed in source.
- [x] Feature-branch API requires the configured score threshold and never grants provisional credit for pending/manual review.
- [x] Sequential OpenCode failover and local model fallback are running on the authorized Mac; both worker API heartbeats returned HTTP 200.
- [x] Reviewer restarted with the new scoring chain. The authenticated heartbeat returned HTTP 200; no real feedback record was claimed during verification.
- [x] Owner approved redacted learner-text sharing with the two listed free providers; local-only synthetic fallback returned a valid score.
- [ ] Real signed-in learner test: finish lesson → submit → score → redeem credit.
- [ ] QA Arabic/English, RTL, mobile viewports, screen reader and older students.
- [ ] Test duplicates, concurrent submissions, worker offline, appeals and payment exemptions.
- [ ] Flutter client support: shared API exists, mobile UI is separate work.

## Monitoring
Track submissions per active learner, accepted useful ideas, verified fixes, study continuation, duplicate/abuse rate, appeals, and opt-out and purchasing trends.
