# HSK1 Chinese Speaking Prompts — Batch 1

Status: DRAFT ONLY. Requires lang-accuracy-reviewer APPROVED and owner approval before any import or publication.

Scope: 10 beginner speaking prompts for Chinese HSK1 learners. Each prompt includes target sentence, pinyin with tone marks, English and Arabic translations, difficulty, skill, model answer, acceptable-answer guidance, and a learner tip.

## Prompt 1 — Greeting
- Target: 你好。
- Pinyin: Nǐ hǎo.
- English: Hello.
- Arabic: مرحبًا.
- Difficulty: 1
- Skill: Basic greeting and clear third-tone production.
- Model answer: 你好。
- Acceptable answer: 你好 or a natural equivalent greeting used in the course.
- Tip (EN): Keep both syllables clear and friendly.
- النصيحة (AR): انطق المقطعين بوضوح وبنبرة ودودة.

## Prompt 2 — Saying your name
- Target: 我叫安娜。
- Pinyin: Wǒ jiào Ānnà.
- English: My name is Anna.
- Arabic: اسمي آنا.
- Difficulty: 1
- Skill: Self-introduction with 我叫.
- Model answer: 我叫安娜。
- Acceptable answer: 我叫 + a simple learner-selected name; no personal data is required.
- Tip (EN): Pause lightly after 我 and keep 叫 short and clear.
- النصيحة (AR): توقّف قليلًا بعد 我 وانطق 叫 بوضوح وقِصر.

## Prompt 3 — Asking a name
- Target: 你叫什么名字？
- Pinyin: Nǐ jiào shénme míngzi?
- English: What is your name?
- Arabic: ما اسمك؟
- Difficulty: 2
- Skill: Asking a basic information question.
- Model answer: 你叫什么名字？
- Acceptable answer: The full sentence with understandable word order and question intonation.
- Tip (EN): Raise your voice slightly at the end of the question.
- النصيحة (AR): ارفع نبرة صوتك قليلًا في نهاية السؤال.

## Prompt 4 — Saying where you are from
- Target: 我是学生。
- Pinyin: Wǒ shì xuésheng.
- English: I am a student.
- Arabic: أنا طالب/طالبة.
- Difficulty: 1
- Skill: Using 是 for a simple identity statement.
- Model answer: 我是学生。
- Acceptable answer: 我是 + a course-approved beginner identity word.
- Tip (EN): Make 是 distinct from 我 so the two words do not run together.
- النصيحة (AR): اجعل 是 واضحة ومنفصلة عن 我 حتى لا تندمج الكلمتان.

## Prompt 5 — Saying what you like
- Target: 我喜欢喝水。
- Pinyin: Wǒ xǐhuan hē shuǐ.
- English: I like drinking water.
- Arabic: أحب شرب الماء.
- Difficulty: 2
- Skill: Expressing a simple preference.
- Model answer: 我喜欢喝水。
- Acceptable answer: 我喜欢 + a safe HSK1 item from the course vocabulary.
- Tip (EN): Keep 喜欢 smooth; do not stress every syllable equally.
- النصيحة (AR): انطق 喜欢 بسلاسة ولا تشدّد على كل مقطع بالتساوي.

## Prompt 6 — Asking if someone is well
- Target: 你好吗？
- Pinyin: Nǐ hǎo ma?
- English: How are you?
- Arabic: كيف حالك؟
- Difficulty: 1
- Skill: Using 吗 for a yes/no question.
- Model answer: 你好吗？
- Acceptable answer: The sentence with a clear question ending.
- Tip (EN): Keep 吗 light and short at the end.
- النصيحة (AR): اجعل 吗 خفيفة وقصيرة في النهاية.

## Prompt 7 — Saying you are well
- Target: 我很好。
- Pinyin: Wǒ hěn hǎo.
- English: I am very well.
- Arabic: أنا بخير جدًا.
- Difficulty: 1
- Skill: Basic state description with 很.
- Model answer: 我很好。
- Acceptable answer: 我很好 or another course-approved beginner response to 你好吗？
- Tip (EN): Let 很 connect naturally to 好 without a long pause.
- النصيحة (AR): صِل 很 بـ 好 بشكل طبيعي من دون توقّف طويل.

## Prompt 8 — Saying what you are learning
- Target: 我学习汉语。
- Pinyin: Wǒ xuéxí Hànyǔ.
- English: I study Chinese.
- Arabic: أدرس اللغة الصينية.
- Difficulty: 2
- Skill: Talking about study with a common verb phrase.
- Model answer: 我学习汉语。
- Acceptable answer: 我学习 + a course-approved language or subject.
- Tip (EN): Keep the two syllables in 学习 even and connected.
- النصيحة (AR): انطق مقطعي 学习 بإيقاع متوازن ومتصّل.

## Prompt 9 — Asking if someone speaks Chinese
- Target: 你会说汉语吗？
- Pinyin: Nǐ huì shuō Hànyǔ ma?
- English: Can you speak Chinese?
- Arabic: هل تستطيع التحدث بالصينية؟
- Difficulty: 2
- Skill: Using 会 and 吗 in a practical question.
- Model answer: 你会说汉语吗？
- Acceptable answer: The full sentence with understandable rhythm and final question intonation.
- Tip (EN): Give 会 and 说 their own space so the meaning stays clear.
- النصيحة (AR): اترك مسافة صوتية واضحة بين 会 و说 حتى يبقى المعنى مفهومًا.

## Prompt 10 — Saying goodbye
- Target: 再见。
- Pinyin: Zàijiàn.
- English: Goodbye.
- Arabic: إلى اللقاء.
- Difficulty: 1
- Skill: Basic closing phrase and final-syllable clarity.
- Model answer: 再见。
- Acceptable answer: 再见 with both syllables audible.
- Tip (EN): Finish the second syllable clearly instead of dropping the ending.
- النصيحة (AR): أنهِ المقطع الثاني بوضوح ولا تُسقط نهايته.

## Implementation note
The current speaking route exposes target text, translation, pronunciation hint, difficulty, and submission status/score fields. It queues audio submissions but does not expose a separate automatic tone, pronunciation, or fluency score in the route response. Therefore:
- audio not checked
- live data not verified
- runtime tests not run
