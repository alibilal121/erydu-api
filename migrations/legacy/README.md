# Legacy migrations

These files were applied to production before 2026-09-26. Their tables and
columns are all part of `migrations/000_baseline_schema.sql` (checked
against the production export), so `scripts/migrate.js` does not run them.
They are kept for history only. Several of them fail on a fresh database
(they depend on tables no migration created), which is why the baseline
exists.
