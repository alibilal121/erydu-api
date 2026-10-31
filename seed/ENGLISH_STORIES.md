# English unit stories
Release: 2026-10-05. Ten authored A1 dialogues with Arabic translations and two reading checks each, mapped to the ten published English Essentials units.

After backing up stories and story_lines, run:
```sh
node scripts/seed-english-unit-stories.js
node scripts/seed-english-unit-stories.js --apply
```
The script applies only the additive table migration and inserts missing release content. Existing stories are retained. The editorial migration contains the final wording for this release; apply it once through the normal migration runner on older seeded installations. New installations receive final wording directly from the manifest.

To extend a unit, use a new story ID ending in -02, -03, etc., the same unit_id, its own order_number, and a corresponding story_learning_meta entry. There is no one-story-per-unit restriction. Match vocabulary and grammar to completed lessons. UI language and learning language are separate.

Story access follows preceding-unit completion and existing course entitlements. Completion is saved only after correct reading-check answers. No XP is claimed or awarded by this release.

Illustrations: Higgsfield Nano Banana Pro, one ten-panel image generated in the owner's connected account using the explicitly approved 2 credits. Original watermark retained. The deployed web asset is /story-covers/english-units-20261005.webp; image_index is left-to-right, top-to-bottom (0–9). No recordings were generated; existing recorded audio remains supported where present.
