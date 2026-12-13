# Turkish A1 import preflight — 2026-10-03

## Verified
- Read the actual live database column definitions using read-only SHOW/SELECT queries.
- Existing course: turkish-journey; published flag is 1, but it has zero units and zero vocabulary.
- Prepared rows: 12 units, 48 lessons, 504 exercises, 187 vocabulary entries, 12 guidebooks.
- No proposed IDs conflict with existing database rows.
- All proposed exercise/vocabulary audio URLs remain null.
- English and Arabic guidebooks now use the learner reader's phrase/translation contract.
- Grammar support is separated by interface language; Turkish example text is preserved.
- Original lesson transfer dialogues are included in each localized guidebook, since lessons have no dialogue column.
- Preparation and preflight scripts perform no database writes. No API checkout reset, deployment or database import was performed.

## Import blocker
The live vocabulary table has translation_ar but no example_translation_ar.
The draft contains original Arabic example translations. Dropping them would contradict the owner's interface-language requirement.
A separate, idempotent schema change and reader support must be validated before importing these rows.

## Commands
From the Turkish draft worktree:
```sh
node scripts/prepare-turkish-a1-rows.js docs/agents/reports/school-lesson-author/TURKISH-A1-CONTENT/turkish-a1-content.json /tmp/turkish-a1-rows.json
```
Read-only database preflight requires the existing application's database module and its normal runtime configuration. Run from the application directory without printing or copying configuration:
```sh
node /path/to/local/workspace/turkish-a1-content-20261003/scripts/check-turkish-a1-import.js /path/to/local/workspace/turkish-a1-content-20261003/docs/agents/reports/school-lesson-author/TURKISH-A1-CONTENT/turkish-a1-content.json /path/to/local/workspace/apps/erydu-api/config/database.js
```
Exit 2 means structural checks block importing; no writes occur. The prepared JSON is an intermediate artifact, not an executable importer.

## Still not verified / not run
- Transactional insert-only importer and rollback: not implemented or run.
- Vocabulary Arabic-example schema addition and learner reader support: not implemented or run.
- Native Turkish, CEFR and Arabic review: not verified.
- Pending-audio learner behavior and Flutter playback: not verified.
- Live publication of this draft: not run.
- Other missing-language lesson authoring: not completed by this preflight.

The owner accepts empty audio. This does not make the official listening audio audit pass.
Audio replacement and another-agent handoff: [issue #199](https://github.com/alibilal121/erydu-api/issues/199).
Only the owner merges.

## Follow-up: draft imported on 2026-10-03

The original preflight blocker above was resolved by applying the idempotent Arabic-example schema addition twice successfully. The transactional importer then loaded all 12 units, 48 lessons, 504 exercises, 187 vocabulary entries and 12 guidebooks. Read-back counts match. Every vocabulary item has an Arabic example translation; every guidebook has Arabic grammar and phrases. Exercise/vocabulary recording counts are both zero. The course is unpublished (is_published=0), available for Admin review. No existing course IDs or learner progress were modified.

Backup: /path/to/local/workspace/backups/turkish-draft-20261003T194623Z. The folder contains the original course/schema, an insert-ID manifest and matching metadata before correction. Independent review and full learner/app verification remain unverified. The API Arabic-example endpoint changes are pushed separately in PR #194 and have not been deployed because its live checkout has unrelated edits. Web missing-audio/Arabic-matching handling is deployed from commit 47a638e, with backup /path/to/local/workspace/backups/web-empty-audio-20261003T195136Z.
