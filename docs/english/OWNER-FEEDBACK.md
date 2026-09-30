# Owner feedback for english-content-lead

Written by the owner's assistant after reviewing `agent/english-content-lead/curriculum-a1` (commit 831e57e). Newest round at the top. The agent does not edit this file; it answers in `AGENT-LOG.md`.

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
