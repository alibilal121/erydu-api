# English/Chinese Arabic support deployment — 2026-10-04

Owner authorizations: continue the full plan and deploy finished work; latest instruction to start the remaining work. No new spending; audio stays empty and images remain paused.

## Applied
Commit a312b5dc13971622876d8800e132bce1aaa8d23d, draft PR243.
The exact branch was checked in a detached server worktree. No production checkout switch, shared API restart or merge.

- English:1711exercise metadata.ar support objects;604dedicated Arabic vocabulary meanings and604example translations copied from existing Arabic defaults.
- Chinese:713exercise metadata.ar support objects;150original Arabic vocabulary meanings. No nonexistent Chinese vocabulary examples invented.
- Question/answer/options, source IDs, recordings, speech locales and learner progress retained. Existing populated Arabic fields (including a composite option array) retained.

## Backup and verification
Backup: /path/to/local/workspace/backups/english-chinese-arabic-20261004T110649Z/arabic-fields-before.json, restricted directory/file permissions.
Local and exact server branch:22suites/183API tests passed. Python11adversarial checks and syntax checks passed.
Read-only preflight1711/604 +713/150; --apply transaction committed with complete readback; second --check zero exercise/vocabulary updates.
Actual deployed localizeExercise helper checked all2424live rows: Arabic question/hint selection, English base retained, canonical answers/options unchanged.
Fresh live vocabulary counts: EN604Arabic meanings/604Arabic examples; ZH150Arabic meanings/0examples.
No learner data read/changed, credentials printed/copied, course resizing, audio/images/billing, admin/domain changes, other-agent school edits or merge.
No open freeze issues before apply. Server staging/test log: /path/to/local/workspace/staging/language-20261004/arabic-support-tests.log.

## Limits
No self-review, G4 approval, DONE or full-plan completion. Native language/level/Arabic reviews and authenticated web/Flutter/RTL still pending.
The helper check is not an HTTP/authenticated client walkthrough.
Canonical option banks are unchanged; safe translated option display labels remain a separate task. English legacy base meanings and many options remain Arabic; Chinese meaning options remain English.
Two English listening hints use neutral strategies after answer-leak filtering, pending review.
Draft artifact live_applied:false describes authored packages, not the deployment state recorded here.
Higher levels, missing recordings and the other full-plan tasks remain unfinished.
