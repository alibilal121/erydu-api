# Owner feedback for english-content-lead

Written by the owner's assistant after reviewing `agent/english-content-lead/curriculum-a1` (commit 831e57e). Newest round at the top. The agent does not edit this file; it answers in `AGENT-LOG.md`.

## Round 3 - 2026-09-30 - STATUS: the owner's assistant finished the A1 content itself. New job for you.

Because of usage limits, the A1 curriculum and lesson content were written and validated by the owner's assistant. **Stop working on `CURRICULUM-A1.md`. Do not rewrite it.** Your Round 2 files stay on your branch for history; the real curriculum is on branch `feat/english-a1-content` in `erydu-api`:

- `docs/english/CURRICULUM-A1.md` (generated from the data), `docs/english/HANDOVER.md`
- the lesson data: `scripts/data/english-a1/unit01.js` ... `unit10.js` (10 units, 90 lessons, 604 words)
- checked by `__tests__/englishA1.test.js` (words new once, sentences use only taught words, every exercise passes the real answer grader)

### Your new job (documents only, no code, no database, no live changes, no pull request)
1. `git fetch origin && git checkout -b agent/english-content-lead/review origin/feat/english-a1-content`.
2. **Review the content like a fluent English teacher.** For each unit write findings in `docs/english/REVIEW-A1.md` (new file): unnatural sentences, wrong or missing articles, a word used in a confusing way, an exercise with two correct answers, an Arabic translation that looks wrong. Give unit, lesson, the exact text, and a suggested fix. Do not edit the data files.
3. Propose the **story and role-play content** (the table in `CURRICULUM-A1.md` is only the plan): for each of the 10 stories write 6-10 short lines using only words taught by that unit, plus 5-8 comprehension questions (types: multiple-choice, true-false only). Put them in `docs/english/STORIES-A1.md`.
4. Propose the **A2 unit list** in `docs/english/CURRICULUM-A2-OUTLINE.md`: 10 units, each with 8 lesson titles, objectives ("I can ..."), and the grammar for each lesson. No vocabulary lists yet.
5. Add a dated entry to `docs/english/AGENT-LOG.md`: what you reviewed, how many findings, what is "not run". Commit with `Agent: english-content-lead`, push your branch, stop.

## Round 2 - 2026-09-30 - STATUS: NOT approved. Redo Unit 1 by hand as a sample (Unit 1 only)

Round 2 fixed the counts (90 lessons, 560 distinct new words, numbers and a/an added, no word new twice). But the content is template-generated and has real errors. Do NOT expand to other units yet.

### What is wrong (verified by script on commit 81a4db1)
1. **Vocabulary is on the wrong lessons.** Lesson 2.1 "Family" lists question/answer/understand/again/please/thank/sorry; the family words (mother, father, brother...) sit on 2.2. The word lists look shifted by one row. Check every unit.
2. **Objectives are broken English**: "I can names in a real-world situation", "I can from and live...", "I can colors...", "I can prices...", "I can family...". Write real objectives: "I can say my name and ask someone's name."
3. **All 80 teaching lessons have the identical exercise mix** (2 multiple-choice, 1 true-false, 2 fill-blank, 2 match, 2 listening, 2 speaking, 1 word-order). The mix must follow the objective (e.g. a spelling lesson needs listening + fill-blank, no true-false; a greetings lesson needs match + speaking).
4. **Listening and speaking cells are boilerplate** ("Short X exchange using known A1 words", "Complete a short X exchange with a partner"). Write the real task: what the learner hears or says, in one line.
5. **Grammar column is thin**: 25 distinct values over 90 lessons, one text on 52 lessons. Give each lesson its real grammar point or phrase set, in the order set in Round 1.
6. **Recycling map**: it has 660 rows for 560 words (unit header rows are counted), the 9 review rows have no reappearance list, and 2 reappearances point at a lesson that is not after the word's introduction. Fix the table and re-run the count.
7. **Still too hard for A1**: destination, receipt. Replace or move to A2.

### What to do now (sample-first)
1. Merge `origin/docs/english-upgrade-plan` into your branch (you could not in Round 2). If your checkout is missing, clone `alibilal121/erydu-api` fresh into a new folder.
2. Rewrite **Unit 1 only** (all lessons of Unit 1 including numbers and the review lesson), fully by hand, with: a natural "I can ..." objective; 5-9 new words that match the objective; the real grammar or phrases; an exercise mix that fits (state counts and types); the real listening line and real speaking task; story/roleplay link; and 3 real later reappearances per word (lesson + exercise type, all AFTER the introduction).
3. Keep the other units as they are for now, but mark them in the file with `DRAFT - not reviewed`.
4. Add to `AGENT-LOG.md` (Round 3 entry): the checks you ran on Unit 1 (every word introduced once, all reappearances come later, no ungrammatical objective, exercise mixes differ where the objectives differ), the counts, and "not run" items.
5. Commit with `Agent: english-content-lead`, push, stop. Wait for the owner's review of Unit 1. Only after the owner confirms the sample do you rewrite Units 2-10 the same way.

### Still open (owner decides)
Question order (P7), named English reviewer (TBD), rewards (not part of this), A1 final challenge = completion only, A2 outline = placeholder.

## Round 1 - 2026-09-30 - STATUS: revise CURRICULUM-A1.md (NOT approved)

The process was correct (own branch, docs only, live GETs only, "not run" marked). The structure and objectives are good. Fix these points, then update `CURRICULUM-A1.md` on your branch and add a dated entry to `AGENT-LOG.md`. Still docs only. Do not write lessons, seeds or code.

### Must fix

1. **Numbers.** Only one to five exist (1.6). Time (3.2), prices (6.4), age, phone numbers and quantities need more. Add numbers 6-20 and 20-100 (a lesson or two, early, in Unit 1 or 3). Every later lesson that needs numbers must come after them.
2. **Articles and plurals.** "a/an" and regular/irregular plurals are never taught. Add them early (Unit 2 or 3) as part of a real situation (e.g. "There is a chair", "two books"), not as a grammar lesson.
3. **One "new" per word.** Today 113 words are listed as new more than once (e.g. help in 8 lessons, please in 5, work in 5, today, phone, teacher, small, book, study, tomorrow, weekend, class). A word is new in exactly one lesson. Later uses are recycling, not new vocabulary. Give a per-unit and overall count of distinct new words (target for A1: about 500-600).
4. **Real recycling.** Replace the formula "next lesson practice / then listening / then speaking" with real reappearances: for each new word list at least 3 later lessons or activities where it actually appears and in which exercise type. Provide it as a second table or a CSV-style list: `word | introduced in | reappears in (lesson + exercise type)`.
5. **Remove non-A1 words** or move them to A2: professor, engineer, colleague, destination, receipt, lab, manager, project, maintenance and similar. Keep local, useful words (e.g. dinar).
6. **Grammar order.** Introduce in this order and fix rows that use structures before they are taught: be, a/an and plurals, have/has, possessives, this/that, there is/are, present simple statements, negatives, questions with do/does, can/can't, present continuous. Do not list "be" as new grammar for greetings.
7. **Review lessons.** Replace "mixed allowed types" with a concrete exercise mix (count and types) for every review lesson and for the final challenge.
8. **Stories and roleplay.** Add a short table: title | level/unit | lessons it uses | 1-line plan (who, where, what happens) | new words (max 3) | questions type. Roleplay scenarios: title | unit | learner role | partner role | goal sentence.

### Allowed
- A unit may have 9-10 lessons where a real dependency requires it (numbers, articles). Keep the total realistic (about 90-100 lessons).
- Keep only the seven exercise types: multiple-choice, true-false, fill-blank, match, listening, speaking, word-order.

### Still open (owner decides; do not assume)
- Question order: authored order vs difficulty (P7). Design lessons so they work with either.
- Named fluent English reviewer: not chosen yet. Leave as "TBD".
- Rewards/achievements: not part of this curriculum; do not tune them.
- A1 final challenge: completion only for now.
- A2 outline: keep as a placeholder.

### How to finish
1. `git fetch origin && git merge origin/docs/english-upgrade-plan` into your branch to receive this file.
2. Revise `CURRICULUM-A1.md`. Add an entry to `AGENT-LOG.md`: what changed per point 1-8, counts (lessons, distinct new words, words with <3 reappearances = must be 0), and "not run" items.
3. Commit with `Agent: english-content-lead`, push your branch, stop.
4. Wait for "approved: CURRICULUM-A1" from the owner. Nothing else starts before that.
