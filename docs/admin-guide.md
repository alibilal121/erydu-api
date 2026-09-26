# Admin guide (admin panel: `/admin`)

## Roles
| Role | Can do |
|---|---|
| **admin** | Everything, including users and roles, payments, integrations, AI keys, backups. Only admins can make someone admin/developer. |
| **developer** | Same as admin, except granting or removing the admin/developer roles. |
| **teacher** | Only the areas ticked in their **feature access** (Users → user → Features). Defaults: Dashboard, Learning, Learners, AI content, Content studio (translations), Curriculum, Docs. Teachers never get Users, Payments, Chat moderation, Integrations, Email, Push broadcasts, Schools, or global settings. |
| content roles (author / reviewer / publisher) | School curriculum workflow: authors submit, reviewers approve or reject, publishers publish. |

## Security (do this first)
1. **Turn on 2FA:** Settings → Security → Start setup → scan the QR code → enter the code. **Save the backup codes offline.**
2. With 2FA on, you confirm a code every 12 hours in the admin panel. To turn 2FA off you need a current code.
3. **Lost phone:** log in and use a backup code. If those are gone too, another admin removes your 2FA (see the incident runbook).

## Everyday tasks
| Task | Where |
|---|---|
| **Add a course** | Learning → Studio → New course → units → lessons → add exercises (multiple choice, matching, word order, speaking, …) → Publish |
| **Edit a school lesson** | Curriculum → Lesson studio. Submit → Review → Publish through Workflow |
| **Make someone a teacher** | Users → change role → set their Features |
| **See a learner's progress** | Learning → All learners → the learner |
| **Speaking answers to review** | Learning → Speaking queue |
| **Translations** (Arabic/English UI text) | Content studio → Translations |
| **Push notification to everyone** | Content studio → Push notifications (admins only) |
| **Payments, refunds, course access** | Payments (admins only) |
| **Marketplace approvals** | Marketplace → Pending review |
| **Chat reports and bans** | Chat → Reports / Bans (admins only) |
| **Impersonate a learner to debug** | Users → user → Impersonate (not possible for admin/developer accounts; logged) |

## Good practice
- Every delete asks for confirmation. Read it, because deletes are permanent.
- Don't share admin accounts. Give each person their own account with the lowest role that works.
- "Backup" in the admin panel is a partial JSON export (no passwords). Real backups are database dumps (see [backup-restore](backup-restore.md)).
