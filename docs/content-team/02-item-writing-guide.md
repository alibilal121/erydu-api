# Daybook - Item Writing Guide

For: Teachers writing questions for the Daybook item bank
Version: 1.0

---

## Item types

You will write these 6 types. Each has its own CSV columns.

### 1. Multiple Choice (MCQ)

Best for: Concept checks, calculations, definitions.

Structure: One question + 3-4 options + one correct index.

Example:
    question_en: "Solve 2x + 5 = 11"
    options_json: ["x = 2", "x = 3", "x = 4", "x = 5"]
    correct_index: 1
    explanation_en: "Subtract 5 from both sides to get 2x = 6, then divide by 2: x = 3."

Rules:
- Options must be the same length and grammar
- Correct answer should be evenly distributed across positions 0-3
- Never use "All of the above"

### 2. Fill in the Blank

Best for: Vocabulary, formulas, historical facts.

Structure: Text with ____ markers + accepted answers per blank.

Example:
    text_en: "The capital of Iraq is ____."
    blanks_json: [{"accepted_answers": ["Baghdad"]}]

Rules:
- One blank per concept
- Accept obvious variants (spelling, transliteration)

### 3. Drag and Match

Best for: Pairings (term to definition, number to word).

Example:
    left_json: ["2x=6", "x+5=9", "3x=12"]
    right_json: ["x=3", "x=4", "x=5"]
    correct_pairs: [[0,0],[1,1],[2,2]]

### 4. Sorting

Best for: Classification (categories, groups, timelines).

Example:
    categories_json: ["Even", "Odd"]
    items_json: [{"text":"2","category_index":0}, {"text":"3","category_index":1}]

### 5. Step Solver

Best for: Multi-step problems (equations, proofs).

Example:
    prompt_en: "Solve 3x + 4 = 19 step by step"
    steps_json: [
      {"step_label":"Subtract 4","accepted_answers":["3x = 15"]},
      {"step_label":"Divide by 3","accepted_answers":["x = 5"]}
    ]

### 6. Timed Mock (Exam container)

Best for: Full mock exams. This wraps other items.

Example:
    title_en: "Grade 9 Math Mock Exam - Term 1"
    duration_seconds: 3600
    item_ids: ["q.linear.001", "q.linear.002"]

---

## How to write 20 items for a lesson

| # | Type | Purpose |
|---|---|---|
| 1-4 | MCQ (simple) | Warm-up |
| 5-10 | MCQ (varied) | Core concept checks |
| 11-13 | Fill in the blank | Terminology |
| 14-16 | Drag/Match | Pairing concepts |
| 17-18 | Sorting | Classification |
| 19 | Step solver | Multi-step |
| 20 | MCQ (hard) | Challenge |

Difficulty should increase gradually. Items 1-15 at ~85% success, 16-20 at ~65%.

---

## Item difficulty scale

| Level | Description |
|---|---|
| 1.0 | Remember - a fact seen once |
| 2.0 | Understand - apply a definition |
| 3.0 | Apply - use a known procedure |
| 4.0 | Analyze - decide which procedure |
| 5.0 | Evaluate/Create - critique, extend, build |

Most items should be 2.0 to 3.5.

---

## Alignment to skills

Every item must have a skill_ids column pointing to one skill.

The skill tells us what the item measures. Example:
- Skill: g9.math.linear.onevar
- Item: "Solve 2x + 5 = 11"
- Because this tests one-variable linear equations

If you don't have a skill, ask the curriculum mapper to add it.

---

## Common mistakes

| Mistake | Why it's a problem |
|---|---|
| Two skills in one item | Can't measure either accurately |
| Ambiguous phrasing | Students argue about the answer |
| Too-long question text | Doesn't fit on a phone screen |
| Hidden assumptions | Some students can't access the reference |
| Emoji or slang | Doesn't fit exam-prep tone |
| Negative questions ("Which is NOT...") | Slower to read, easy to misread |

---

## Submitting

1. Fill out one CSV per lesson using the template
2. Run Admin -> School Curriculum -> Item bank -> Bulk import
3. Fix any validation errors in preview
4. Mark items in_review via the workflow bar
5. A reviewer will approve or send back with a comment
