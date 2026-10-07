# Published ch2-05 — 2026-10-08 Baghdad

Owner directly authorized creating the next lesson, server publication and GitHub push. Only the existing ch2-05 placeholder row was updated; prior lessons and server code were not edited.

Backup before transaction commit: `/home/eryducom/lesson-backups/epidermis-2026-10-07T23-36-05-085Z/lesson-before.json`, directory 0700, file 0600. Contains only the target lesson row, never committed.

Live: https://erydu.com/school/lessons/lesson-g12-bio-1-2-05

Draft/published snapshots match; status published, 31 blocks, 13 graded blocks, custom layout enabled, 30 estimated minutes.

JSON SHA256: `f704e280fb4738fca4be44c7f86c5b607a127fd56d894a633b968a4f92f8c65e`.
Canonical JSON SHA256: `15f2fb642b9d05f80b52c1b3d935195a58602380d406ff5d25d39ef486760007`.

Images added under `/home/eryducom/public_html/school-media/biology/ch2-05/`; isolated student-renderer preview added under `/school-preview/epidermis-20261008/`. Existing frontend entry, assets, .htaccess, domains, dirty checkout and other rows untouched. No API restart needed. No push to main or merge.

`publish.cjs` performs server validation, SELECT FOR UPDATE, exact id/title/code and inspected-baseline checks, private backup, transactional update/readback and idempotent repeat. The dated migration wrapper requires the inspected baseline for first publication. For rollback, use the private row backup and first verify that the current canonical hash still equals this publication, to avoid overwriting later work.

Next lesson: **ch2-06 النسيج الوعائي — الخشب**, p56 vascular introduction and xylem heading through p57 before phloem; include applicable xylem table rows p52/p58 after reading them. Do not redo ch2-01–05.
