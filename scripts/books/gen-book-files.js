#!/usr/bin/env node
// Generates docs/agents/books/<grade>-<subject>/BOOK.md for every book in docs/agents/books/registry.json.
// Safe to re-run: it never overwrites a BOOK.md that already exists unless --force (the work log is hand/agent edited).
//   node scripts/books/gen-book-files.js [--force]
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..', 'docs', 'agents', 'books');
const reg = JSON.parse(fs.readFileSync(path.join(root, 'registry.json'), 'utf8'));
const force = process.argv.includes('--force');

const GRADE_AR = { kg1: 'الروضة الأولى (KG1)', kg2: 'الروضة الثانية (KG2)', voc1: 'المهني — الأول', voc2: 'المهني — الثاني', voc3: 'المهني — الثالث' };
for (let i = 1; i <= 12; i++) GRADE_AR['g' + i] = `الصف ${['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر', 'الحادي عشر', 'الثاني عشر'][i]}`;
const STAGE_EN = { kindergarten: 'Kindergarten', primary: 'Primary', intermediate: 'Intermediate', secondary: 'Secondary', vocational: 'Vocational' };

// Known live structure (Grade 12 Biology, Chemistry, Physics), from scripts/books/g12-structure.txt
const known = {};
for (const line of fs.readFileSync(path.join(__dirname, 'g12-structure.txt'), 'utf8').split('\n')) {
  if (!line || line.startsWith('#')) continue;
  const [subject, term, unit, utitle, lessons] = line.split('|');
  (known[subject] = known[subject] || []).push({ term, unit, utitle, lessons: lessons.split(';') });
}
const DEFECTS = {
  biology: [
    'Unit `ch1` holds a stray published test lesson `test-1-1-10` ("الانتشار — درس تجريبي", rank 999). Owner decides: unpublish/remove. Do not renumber around it.',
    'Chapters `ch2`, `ch3`, `ch4`, `ch5` lessons have **0 interactive blocks** (`exercise_block_count = 0`). They must be upgraded to the style standard (see section 3).',
    'In `ch1`, lessons `ch1-12`, `ch1-13` have 0 interactive blocks and `ch1-14`, `ch1-21` have 4 and 1: upgrade. Lessons `ch1-20` and `ch1-21` overlap in topic (الانقسام الاختزالي): check against the printed book before touching.',
  ],
  chemistry: ['Only `ch1-12` has interactive blocks (17); all other lessons have 0. They must be upgraded to the gold-lesson standard (`specs/examples/chemistry-g12-gold-lesson-1-1-04.json`).'],
  physics: ['Plan and pilot lessons live in `docs/agents/books/physics-g12/` (agent `books-erydu`). Lessons `front-*` and `back-*` are book front/back matter (no quiz needed). All lessons currently have 0 interactive blocks: upgrade to the gold-lesson standard.'],
};

const KIT = { biology: 'biology/BIOLOGY-RULES.md', physics: 'physics/PHYSICS-RULES.md', math: 'math/MATH-RULES.md', arabic: 'arabic/ARABIC-RULES.md', 'arabic-grammar': 'arabic/ARABIC-RULES.md', english: 'english/ENGLISH-RULES.md', islamic: 'islamic/ISLAMIC-RULES.md' };
function kitLine(subject) {
  if (KIT[subject]) return "0b. **Style kit for this subject (owner's rules, wins over everything below): `docs/agents/lesson-style-kit/README.md`, then `docs/agents/lesson-style-kit/" + KIT[subject] + "`** (and `NEW-KITS-COMMON-RULES.md` for math/arabic/english/islamic). If this file and the kit disagree: STOP and report.";
  return "0b. **Style kit:** none yet for this subject (`docs/agents/lesson-style-kit/README.md` lists the subjects with a kit). Do not invent a style: STOP and ask the owner.";
}

function structure(b) {
  const k = b.grade === 'g12' && known[b.subject];
  if (!k) {
    return `### 4.1 Structure (not yet filled)

Status: **empty**. The agent fills this table **from the printed book's table of contents** (never from memory) before writing any lesson. Copy the numbering and the Arabic titles exactly as printed.

| Term | Unit code | Unit title (AR, as printed) | Lessons | Lesson codes | Book pages |
|---|---|---|---|---|---|
| term1 | ch1 | | | ch1-01 … | |
| term1 | ch2 | | | ch2-01 … | |
| term2 | ch3 | | | ch3-01 … | |

Lesson table (one block per unit, same columns as the Biology book):

| Code | Rank | Lesson title (AR, as printed) | Minutes | Book pages | Interactive blocks | Status |
|---|---|---|---|---|---|---|
| ch1-01 | 1 | | | | | planned |
`;
  }
  let out = '### 4.1 Structure (live in the database on 2026-10-07; the order below is the order in the app)\n\n';
  for (const u of k) {
    out += `#### ${u.term} — \`${u.unit}\` — ${u.utitle} (${u.lessons.length} lessons)\n\n| Code | Rank | Lesson title (AR) | Book pages | Work-log ref |\n|---|---|---|---|---|\n`;
    u.lessons.forEach((t, i) => { out += `| ${u.unit}-${String(i + 1).padStart(2, '0')} | ${i + 1} | ${t} | | |\n`; });
    out += '\n';
  }
  out += 'The "Book pages" column is empty on purpose: the agent that works on a lesson fills it from the printed book (see section 5).\n';
  return out;
}

function branchText(b) {
  if (b.grade === 'g12' && ['biology', 'chemistry', 'physics'].includes(b.subject)) return '**الفرع العلمي — Scientific** (`br-g12-sci`, confirmed in the database: both terms carry this branch)';
  if (b.grade === 'g11' || b.grade === 'g12') return '**To confirm.** Grades 11 and 12 have two branches: الفرع العلمي (Scientific, `br-g1X-sci`) and الفرع الأدبي (Literary, `br-g1X-lit`). Read `school_terms.branch_id` for this book in the database (or the printed book cover) and write it here: Scientific / Literary / Both (common book).';
  return 'None (no branch below Grade 11).';
}

function render(b) {
  const gradeAr = GRADE_AR[b.grade];
  const known12 = b.grade === 'g12' && known[b.subject];
  const dir = `${b.grade}-${b.subject}`;
  return `# Book file — ${gradeAr} / ${b.subject_en} (\`${b.id}\`)

> One file per book. The agent working on this book **reads this file first** and **records every piece of work in section 5** (what, how, from which book page to which page). Keep it short and true. If you did not run something, write "not run".
> Generated by \`scripts/books/gen-book-files.js\`; edit by hand afterwards (the generator never overwrites an existing file).

## 1. Identity

| Field | Value |
|---|---|
| Book id | \`${b.id}\` |
| Stage | ${STAGE_EN[b.stage] || b.stage} (\`${b.stage}\`) |
| Grade | ${gradeAr} (\`${b.grade}\`) |
| Branch | ${branchText(b)} |
| Subject | ${b.subject_en} (\`${b.subject}\`) |
| Official book title (AR, from the printed cover) | _to fill — do not invent; copy from the cover/title page_ |
| Edition / year / publisher | _to fill from the printed book_ |
| Terms | 2 — الفصل الأول (\`term1\`), الفصل الثاني (\`term2\`) |
| Content language | **Arabic only** (titles, lesson text, quiz text). No English/other titles are required (\`title_en\` stays empty, as in Biology). |
| Current live state | ${b.status === 'empty' ? 'empty — no units or lessons yet' : `${b.units} units, ${b.lessons} lessons (all published)`} |
| Wave | ${b.wave} (see \`registry.json\`) |
| Work folder | \`docs/agents/books/${dir}/\` |
| Rights | The owner supplies the PDF through the book pipeline (\`BOOK-INGESTION.md\`, \`~/book-inbox/\`, never in git). Text is used exactly as printed (see \`school-book-text-rules.md\`). |

## 2. Where this book sits in the platform

\`school_grades (${b.grade}) → school_terms (grade + subject + term1/term2${b.grade === 'g11' || b.grade === 'g12' ? ' + branch' : ''}) → school_units → school_lessons\`

A **book** = this subject in this grade (2 terms). A **unit** = one chapter of the printed book. A **lesson** = one numbered section of a chapter.

## 3. The school rules (same for every book — they decide how every lesson is written)

Read these before you write anything:

0. **\`docs/agents/specs/school-lesson-plan-2026-10.md\` (the lesson plan: look of lesson A + features of lesson B) and \`docs/agents/specs/school-book-text-rules.md\` — OWNER RULES: lesson text is the book's own text, word for word; nothing from any other source; every paragraph of the page range is included (nothing cut); images are redrawn to look similar. Read first; it overrides any "own words" wording below.**
${kitLine(b.subject)}
1. **\`docs/agents/specs/school-lesson-model-bio-g12-ch1-12.md\` — the owner's model lesson (Biology ch1-12, \`lesson-g12-bio-1-1-12\`): every lesson must look and be structured exactly like it.**
2. \`docs/agents/specs/school-lesson-style-standard.md\` and \`examples/chemistry-g12-gold-lesson-1-1-04.json\` — older standard (interactive blocks); where it conflicts with item 1, see section 8 of the model document.
3. Tools: \`scripts/school/build-lesson.js\` (builds the lesson from your spec; lectures only, with the cinematic explainer), \`scripts/audit-school-lesson.js <lesson.json> --lecture\`, \`scripts/school/check-lesson-coverage.js\` (verbatim + completeness check). Model lesson to copy: \`docs/agents/specs/examples/biology-g12-ch1-10-features-model-lesson.json\`.
3. \`docs/agents/BOOK-INGESTION.md\` — gates A (structure), B (rights/safety), C (QA); nothing publishes automatically.
4. \`docs/agents/SCHEDULE.md\` — limits (tasks per day, 1 open PR, 400-line diff cap) and branch names \`agent/<id>/<topic>\`.

Short form of the rules:

- **Numbering (exactly like the Biology book):** unit code \`ch<N>\` (N = the chapter number printed in the book, continuing across terms), lesson code \`ch<N>-<NN>\` (two digits, in book order), \`rank_order\` 1,2,3… inside the unit. Book front/back matter uses \`front-01\` / \`back-01\`. Never reuse or renumber a published code.
- **Titles:** Arabic, copied from the printed table of contents, same wording, same order. Same digits style as the book. No invented titles; no English titles.
- **Text:** exactly the book's text, all of it for the page range, nothing from outside the PDF (\`school-book-text-rules.md\`). The bullets below describe only the screen style and features.
- **Each lesson:** hero header (chapter + lesson badge, title, subtitle, minutes, **book pages**, number of activities) → hook callout → 3 goals → teaching sections (2–4 sentence chunks, then an interactive block; formulas/tables where the subject needs them) → at least 12 blocks and 6 different interactive types → closing question back to the hook → writing block → footer naming the next lesson. Minutes are 25–45.
- **Technical:** valid JSON; all CSS scoped under \`.lesson-custom-scope\`; mobile \`@media\`; no scripts, no \`@import\`, no inline handlers; Arabic text has \`dir="rtl"\`, numbers/formulas/units stay LTR. Audit: \`node scripts/audit-school-lesson.js <lesson.json>\` must print \`RESULT: PASS\`.
- **Done =** audit PASS + \`school-qa\` approval + a teacher spot-check + owner loads it. Agents never publish.

## 4. Book structure

${structure(b)}
${known12 ? `### 4.2 Known defects to fix (found 2026-10-07)\n\n${DEFECTS[b.subject].map((d) => '- ' + d).join('\n')}\n` : ''}
## 5. Work log (the agent appends one row per piece of work — never edit old rows)

| Date | Agent | Unit / lessons | Book pages (from → to) | What was done | How (source + method) | Branch / PR | Audit + review | Not done / not verified | Text coverage (items in book pages vs in lesson) |
|---|---|---|---|---|---|---|---|---|---|
| _example 2026-10-08_ | _school-lesson-author_ | _ch5-03 … ch5-05_ | _p. 41 → p. 52_ | _3 lessons written_ | _read pages from the owner's PDF, text copied word for word from the owner's PDF pages, placed in the model lesson layout_ | _agent/school-lesson-author/${b.subject}-${b.grade}-ch5 / #000_ | _audit PASS; school-qa pending_ | _figures on p. 47 not redrawn_ | _paragraphs 14/14, tables 2/2, figures 3/3_ |

Rules for the log:
- **Book pages** = the printed page numbers the lesson covers (from the page of the section title to the last page of the section). One row per lesson batch.
- **How** says what you actually did: which source, which tool/script, which blocks you built. "Not run" for anything you did not run.
- One row per PR. Update the row (status column only) when the review result arrives.
- Questions for the owner go to \`docs/agents/books/${dir}/questions.md\`, not into this table.

## 6. Progress summary (update with each row)

| Unit | Lessons in book | Written | Audit PASS | school-qa approved | Published |
|---|---|---|---|---|---|
${known12 ? known[b.subject].map((u) => `| ${u.unit} | ${u.lessons.length} | ${u.lessons.length} | _check_ | _check_ | ${u.lessons.length} |`).join('\n') : '| _fill after section 4.1_ | | 0 | 0 | 0 | 0 |'}
`;
}

let made = 0, kept = 0;
for (const b of reg.books) {
  const dir = path.join(root, `${b.grade}-${b.subject}`);
  const file = path.join(dir, 'BOOK.md');
  if (fs.existsSync(file) && !force) { kept++; continue; }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, render(b));
  made++;
}
console.log(`wrote ${made}, kept ${kept} (total ${reg.books.length})`);
