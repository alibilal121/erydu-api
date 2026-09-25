# Daybook — Content Production Playbook

How to run one content batch from start to finish.
Estimated: 8 weeks end-to-end for 200 items.

---

## Phase 1 — Recruit (Week 0)

### Who to hire
- Active Iraqi teacher (grades 6, 9 or 12)
- Fluent in Arabic, comfortable in English
- Familiar with the current Ministry curriculum
- Has taught the subject for at least 2 years

### Where to find
- Facebook groups: مدرسين العراق, ملازم العراق
- Direct referral from a school principal
- Iraq Education Network
- Word of mouth at teachers' unions

### Pay
- 1,500 IQD per MCQ / fill-blank
- 2,000 IQD per drag-match / sorting
- 3,000 IQD per step-solver
- 15,000 IQD per mock exam
- 1.4x multiplier if author also provides AR + KU

### Contract
Give them `docs/content-team/03-payment-terms.md`.

---

## Phase 2 — Onboard (Week 1, Day 1-2)

### Give them
1. Admin credentials for https://realtime.erydu.com/admin/
2. Read `docs/content-team/00-README.md`
3. Read `docs/content-team/01-author-style-guide.md`
4. Read `docs/content-team/02-item-writing-guide.md`

### Walk them through
- Download `skills-template.csv` from Skills > Import skills
- Download `items-mcq-template.csv` from Item bank > Bulk import
- Open in Excel
- Fill 10 items for one lesson
- Save as CSV
- Upload via Bulk import
- Preview → commit
- Mark in_review via Workflow bar

### Trial assignment
10 items for one lesson. Due in 3 days.

---

## Phase 3 — Trial review (Week 1, Day 3-5)

### Reviewer checklist
- All items solve correctly
- One correct answer per item
- Distractors reflect real misconceptions
- Language matches grade level
- AR + KU present
- Skill alignment correct

### Feedback
- Approve: "Accepted, start main batch"
- Send back: comment with the specific issue, ask for revision
- Reject: if quality is far below bar, reconsider contract

---

## Phase 4 — Main batch (Weeks 2-6)

### Cadence
- Author submits 40-60 items per week
- Reviewer responds within 48 hours
- Author fixes any rejected items same week

### Track progress

Admin > School Curriculum > Workflow:
- Draft: in progress by author
- In review: waiting for reviewer
- Approved: ready for publisher
- Published: live to students

### Quality gates

| Metric | Threshold |
|---|---|
| Rejection rate | below 20% per batch |
| Third-rejection items | zero per 200-item batch |
| Item accuracy in live use | above 90% after 1 month |

---

## Phase 5 — Translation (Week 6)

### If author provides AR + KU
Nothing to do — already in CSV.

### If author provides EN only
1. Admin > i18n > Arabic > context "School curriculum only"
2. Auto-translate missing keys
3. Human reviewer (Arabic teacher) polishes
4. Same for Kurdish if needed

---

## Phase 6 — Publish (Week 7)

### Reviewer approves final batch
- All items in `approved` status
- Admin > Workflow > Pending review
- Bulk approve

### Publisher publishes
- Filter items by grade + subject
- Multi-select
- Publish

### Verify
- Open the app as a student
- Go to /school
- Confirm the lesson list shows new items
- Answer 3 items end-to-end

---

## Phase 7 — Measure (Week 8+)

### After 1 month of student use

Admin > Workflow > Dashboard shows:
- Published items count
- Pending items count

Admin > School Curriculum > Analytics shows:
- Success rate per item
- Discrimination index
- Abandon rate

### Cull bad items
- Items with below 40% or above 95% accuracy
- Items abandoned more than 30% of the time
- Items with discrimination below 0.2

Move them to `archived` status.

### Pay out
- Count published items
- Calculate total = published count * rate
- Apply 10% bonus if zero 3rd-rejection items
- Apply 15% bonus if live accuracy above 90%
- Transfer within 7 days

---

## Batch template

For each new grade + subject:

| Step | Duration | Owner |
|---|---|---|
| 1. Recruit author | 1 week | Coordinator |
| 2. Onboard + trial | 2 days | Coordinator |
| 3. Trial review | 3 days | Reviewer |
| 4. Author main batch | 4-6 weeks | Author |
| 5. Weekly reviews | parallel | Reviewer |
| 6. Translate | 3 days | Translator |
| 7. Publish | 1 day | Publisher |
| 8. Measure | 4 weeks | Coordinator |

**Cost per 200 items:** roughly 300,000-600,000 IQD.

---

## Common failure modes

| Failure | Prevention |
|---|---|
| Author uses textbook content | Style guide enforcement + spot checks |
| Reviewer rubber-stamps | Rotate reviewers; measure their rejection rate |
| Translation drifts | Native-speaker reviewer for AR + KU |
| Items too easy | Track live accuracy; expect 65-85% |
| Author quits mid-batch | Pay weekly, not monthly |
| Items misaligned | Require skill_ids in every CSV |

---

## One-page summary

1. Hire 1 teacher
2. Give them the docs
3. Trial lesson (10 items)
4. Main batch (200 items over 4 weeks)
5. Weekly review
6. Translate (if not done)
7. Publish
8. Measure for 4 weeks
9. Pay + bonuses
10. Repeat for next grade

