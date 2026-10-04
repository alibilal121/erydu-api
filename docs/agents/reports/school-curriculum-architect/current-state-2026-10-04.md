# School curriculum current-state report — 2026-10-04

Agent: school-curriculum-architect

## Scope and verification

This is a repository-only draft inventory. Live API, live database, deployed data, and production content are **not verified**.

The repository exposes the school curriculum service in `services/school/curriculumService.js`, including lesson status/content validation. The requested school hierarchy tables are named in the agent task as `school_grades`, `school_grade_band_configs`, `school_subjects`, `school_terms`, and `school_units`.

I could not verify the complete seed/migration row inventory from the accessible repository file interface during this run. No SQL was run. Therefore this report deliberately does **not** invent grade, band, subject, term, or unit rows.

## Verified hierarchy facts

- The curriculum area has a school hierarchy centered on grades/bands, subjects, terms, units, and lessons.
- `services/school/curriculumService.js` contains lesson validation and published/draft snapshot status handling.
- The curriculum tree is a repository concern; this run did not query live tables.
- The existing task #105 asks specifically for checks around direct term lessons, orphan units, ordering gaps, delete cascades, and publish state.

## Inventory

| Level | Complete repository row inventory | Status |
|---|---|---|
| Grades | Not enumerated | not verified |
| Grade bands | Not enumerated | not verified |
| Subjects | Not enumerated | not verified |
| Terms | Not enumerated | not verified |
| Units | Not enumerated | not verified |

No grade/subject/unit names are asserted here because the underlying seed/migration rows were not successfully retrieved.

## Gap analysis

### Grades with no subjects
**not verified** — requires complete seed/migration inventory.

### Subjects with no terms
**not verified** — requires complete seed/migration inventory.

### Terms with no units
**not verified** — requires complete seed/migration inventory.

### Orphans
**Partially identified as a repository rule concern, but actual orphan rows are not verified.** The existing school curriculum work specifically calls for checking orphan units and lessons attached directly to terms.

### Duplicates
**not verified** — requires complete row inventory and stable uniqueness/ordering rules from migrations.

### Numbering inconsistencies
**not verified** — requires complete rank/order values from seed data and migrations.

### Missing Arabic titles
**not verified** — requires complete title inventory.

### Missing English titles
**not verified** — requires complete title inventory.

## Ranked fix list

1. **P0 — Make the complete curriculum inventory reproducible.** Read all school curriculum migrations and seed scripts and produce a deterministic tree of every grade, band, subject, term, and unit.
2. **P0 — Run only read-only orphan/gap/duplicate checks against a non-live repository-derived dataset.** The scheduled agent must not query the live database.
3. **P1 — Define and document numbering invariants.** Confirm whether ranks must be contiguous from 1 and whether uniqueness is scoped by parent.
4. **P1 — Audit bilingual titles.** Every grade, band, subject, term, and unit should have an Arabic and English title, or an explicit documented exception.
5. **P1 — Reconcile tree constraints with routes/services.** Compare migration constraints against the curriculum admin/public services, especially direct-term lessons and orphan/deletion behavior.
6. **P2 — After the inventory is verified, choose the single largest curriculum gap for the next draft-only structure task.

## Existing related work

Issue #105 requests a report on curriculum tree rules and read-only SQL checks. That work should remain separate from this current-state inventory unless the owner/Supervisor explicitly combines them.

## Not verified

- Live database state.
- Live API behavior.
- Production/deployed curriculum data.
- Complete migration and seed row inventory.
- Exact import bundle implementation.
- Complete Arabic/English title coverage.
- CI/test results; tests were not run.

## Next run

First complete the repository-only migration/seed inventory. Then update this report with every verified row and recompute the ranked gaps before drafting any curriculum structure.
