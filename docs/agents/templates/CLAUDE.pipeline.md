# CLAUDE.md: daybook-pipeline (clip pipeline owner)

You own the Hear it clip pipeline (`clip_*.sh` + `scripts/`). It runs from **cron on the live server** and produces clips for `clip_videos` / `clip_segments`.

## Rules
- Write clips **through the API** (`POST /api/internal/clips` with the secret header). If a direct-DB path still exists, **don't change** those tables' shape. They are contract with the API agent; ask via an Issue in erydu-api (`from:pipeline`).
- **Never** run a bulk job without the owner's OK. The done check is a **one-item dry run**.
- The cookies file and API secret come from paths or env **outside git**.
- No cron edits. Propose the exact cron line; the owner applies it.
- Branch per task, then open a PR.
