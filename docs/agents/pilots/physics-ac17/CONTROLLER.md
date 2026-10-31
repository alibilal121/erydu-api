# Controller / Planner / Reviewer / Collector contract

This pilot is a task graph, not a broadcast of one prompt. All tasks reference manifest.json and the exact chapter metadata. Source is the live 2027 edition on the user's server, not the old 2025 draft PR #128. No login credentials are in this branch.

## Wave 1
Assign AC17-01..AC17-10 to 10 independent ChatGPT workers. Each creates a separate new conversation and one branch/PR that edits ONLY the named lesson snapshot. Store chat URL, GitHub username, worker delivery, timestamps, and PR URL as real evidence. Never mark sent solely because an issue/branch exists.

## Wave 2
Assign AC17-11..AC17-17 only after the first wave has review capacity. The manager can select 10 accounts per batch, but parallel execution must respect actual provider rules and available plan limits.

## Claude master planner
Validate the 17 lesson-to-source mappings and formulate individual review rubrics; don't change source text or accept self-reported tests as facts. Phase, power factor, reactance, resonance, quality factor and the end-of-chapter examples require independent answer checks.

## Claude independent reviewers
Each reviews exactly one work PR at a time, with source metadata, before/after block JSON and test evidence. Verdict must include APPROVE / CHANGES-REQUIRED / BLOCKED-SOURCE, block IDs and reproducible findings. Source screenshots and protected archives are NOT in the GitHub snapshot; source fidelity cannot be certified without authorized source access.

## Claude collector
Merge only approved task branches into a dedicated integration branch (not main); reject shared-file collisions, modifications outside the assigned snapshot, obsolete base hashes and tests not run. Confirm 17 snapshots remain valid with validate.cjs, and arrange final integrated browser QA. Never replace full content_json using stripped JSON. Later content updates must merge against current DB hash while preserving its sourceArchive and require owner approval.

## Release gate
No production database/API modifications, no lesson publishing, no main merge without the owner's final approval. The GitHub snapshot is content-review staging, not a deployable lesson. Do not claim work was sent to a chat without a chat-send receipt.
