/**
 * Seed Chinese Unit 1 with rich content:
 *  - 6 lessons
 *  - ~90 exercises (multiple-choice, listening, fill-blank, true-false, word-order)
 *  - Real Chinese characters + pinyin + English
 *  - TTS audio (streamelements) + placeholder images (picsum)
 *  - YouTube video per lesson
 *
 * Idempotent — safe to run multiple times.
 */
const db = require('../config/database');

// ── Helpers ────────────────────────────────────────────
const tts = (text) =>
  `https://api.streamelements.com/kappa/v2/speech?voice=Zhiyu&text=${encodeURIComponent(text)}`;
const img = (seed) =>
  `https://picsum.photos/seed/${encodeURIComponent(seed)}/500/400`;

const LESSON_VIDEOS = {
  'lesson-1-1': 'https://www.youtube.com/embed/Ah0S6hAbM6s', // Chinese Greetings
  'lesson-1-2': 'https://www.youtube.com/embed/dQw4w9WgXcQ', // placeholder (replace)
  'lesson-1-3': 'https://www.youtube.com/embed/qkPUbIVSkho', // Numbers 1-10
  'lesson-1-4': 'https://www.youtube.com/embed/h8xgRcC4k-8', // Family members
  'lesson-1-5': 'https://www.youtube.com/embed/dQw4w9WgXcQ', // placeholder
  'lesson-1-6': 'https://www.youtube.com/embed/dQw4w9WgXcQ', // placeholder
};

// ── Lessons ────────────────────────────────────────────
const LESSONS = [
  { id: 'lesson-1-1', title: 'Greetings',       desc: 'Hello, goodbye, thank you, sorry',   order: 1, xp: 10, mins: 5 },
  { id: 'lesson-1-2', title: 'Introductions',   desc: 'Say your name and ask others',       order: 2, xp: 10, mins: 5 },
  { id: 'lesson-1-3', title: 'Numbers 1–10',    desc: 'Count from 一 to 十',                 order: 3, xp: 15, mins: 6 },
  { id: 'lesson-1-4', title: 'Family',          desc: 'Talk about family members',          order: 4, xp: 15, mins: 6 },
  { id: 'lesson-1-5', title: 'Yes / No',        desc: 'Basic agreement and negation',       order: 5, xp: 15, mins: 5 },
  { id: 'lesson-1-6', title: 'Unit review',     desc: 'Checkpoint — mixed exercises',       order: 6, xp: 30, mins: 8, type: 'checkpoint' },
];

// ── Vocabulary per lesson ──────────────────────────────
const VOCAB = {
  'lesson-1-1': [
    { zh: '你好',     py: 'nǐ hǎo',      en: 'Hello' },
    { zh: '再见',     py: 'zài jiàn',    en: 'Goodbye' },
    { zh: '谢谢',     py: 'xiè xiè',     en: 'Thank you' },
    { zh: '不客气',   py: 'bù kè qì',    en: "You're welcome" },
    { zh: '对不起',   py: 'duì bù qǐ',   en: 'Sorry' },
    { zh: '没关系',   py: 'méi guān xi', en: "It's OK" },
    { zh: '早上好',   py: 'zǎo shàng hǎo', en: 'Good morning' },
    { zh: '晚安',     py: 'wǎn ān',      en: 'Good night' },
    { zh: '请',       py: 'qǐng',        en: 'Please' },
    { zh: '你好吗',   py: 'nǐ hǎo ma',   en: 'How are you?' },
  ],
  'lesson-1-2': [
    { zh: '我叫',     py: 'wǒ jiào',     en: 'My name is' },
    { zh: '你叫什么', py: 'nǐ jiào shén me', en: "What's your name?" },
    { zh: '我是',     py: 'wǒ shì',      en: 'I am' },
    { zh: '很高兴',   py: 'hěn gāo xìng', en: 'Very happy' },
    { zh: '认识你',   py: 'rèn shi nǐ',  en: 'To meet you' },
    { zh: '请多关照', py: 'qǐng duō guān zhào', en: 'Please take care of me' },
    { zh: '是',       py: 'shì',         en: 'Yes / to be' },
    { zh: '不是',     py: 'bù shì',      en: 'Is not' },
  ],
  'lesson-1-3': [
    { zh: '一', py: 'yī',   en: 'One' },
    { zh: '二', py: 'èr',   en: 'Two' },
    { zh: '三', py: 'sān',  en: 'Three' },
    { zh: '四', py: 'sì',   en: 'Four' },
    { zh: '五', py: 'wǔ',   en: 'Five' },
    { zh: '六', py: 'liù',  en: 'Six' },
    { zh: '七', py: 'qī',   en: 'Seven' },
    { zh: '八', py: 'bā',   en: 'Eight' },
    { zh: '九', py: 'jiǔ',  en: 'Nine' },
    { zh: '十', py: 'shí',  en: 'Ten' },
  ],
  'lesson-1-4': [
    { zh: '爸爸', py: 'bà ba',  en: 'Dad' },
    { zh: '妈妈', py: 'mā ma',  en: 'Mom' },
    { zh: '哥哥', py: 'gē ge',  en: 'Older brother' },
    { zh: '姐姐', py: 'jiě jie', en: 'Older sister' },
    { zh: '弟弟', py: 'dì di',  en: 'Younger brother' },
    { zh: '妹妹', py: 'mèi mei', en: 'Younger sister' },
    { zh: '家',   py: 'jiā',    en: 'Home / family' },
    { zh: '家人', py: 'jiā rén', en: 'Family members' },
  ],
  'lesson-1-5': [
    { zh: '是',   py: 'shì',    en: 'To be / yes' },
    { zh: '不是', py: 'bù shì', en: 'Is not' },
    { zh: '有',   py: 'yǒu',    en: 'To have' },
    { zh: '没有', py: 'méi yǒu', en: 'Not have' },
    { zh: '要',   py: 'yào',    en: 'To want' },
    { zh: '不要', py: 'bù yào', en: "Don't want" },
    { zh: '好',   py: 'hǎo',    en: 'Good' },
    { zh: '不好', py: 'bù hǎo', en: 'Not good' },
  ],
};

// ── Exercise templates ─────────────────────────────────
function buildExercises(lessonId) {
  const vocab = VOCAB[lessonId] || [];
  const ex = [];
  let n = 0;
  const id = () => `${lessonId}-ex-${++n}`;

  // 1) Multiple choice: English → Chinese (all vocab)
  vocab.forEach((v, i) => {
    if (i % 2 === 0) {
      const distractors = vocab.filter(x => x.zh !== v.zh).slice(0, 3).map(x => x.zh);
      ex.push({
        id: id(),
        type: 'multiple-choice',
        question: `How do you say "${v.en}" in Chinese?`,
        options: shuffle([v.zh, ...distractors]),
        correct_answer: v.zh,
        audio_url: tts(v.zh),
        image_url: img(v.zh),
        hint: `Pinyin: ${v.py}`,
        difficulty: 1,
        xp_reward: 5,
      });
    }
  });

  // 2) Multiple choice: Chinese → English
  vocab.forEach((v, i) => {
    if (i % 3 === 0) {
      const distractors = vocab.filter(x => x.en !== v.en).slice(0, 3).map(x => x.en);
      ex.push({
        id: id(),
        type: 'multiple-choice',
        question: `What does "${v.zh}" mean?`,
        options: shuffle([v.en, ...distractors]),
        correct_answer: v.en,
        audio_url: tts(v.zh),
        image_url: img(v.zh + '-img'),
        hint: `Sounds like: ${v.py}`,
        difficulty: 1,
        xp_reward: 5,
      });
    }
  });

  // 3) Listening: play audio, choose meaning
  vocab.forEach((v, i) => {
    if (i % 3 === 1) {
      const distractors = vocab.filter(x => x.en !== v.en).slice(0, 3).map(x => x.en);
      ex.push({
        id: id(),
        type: 'listening',
        question: 'Listen and choose the correct meaning',
        options: shuffle([v.en, ...distractors]),
        correct_answer: v.en,
        audio_url: tts(v.zh),
        hint: `First sound: ${v.py[0]}`,
        difficulty: 2,
        xp_reward: 6,
      });
    }
  });

  // 4) Fill-blank: complete the pinyin
  vocab.forEach((v, i) => {
    if (i % 4 === 0) {
      ex.push({
        id: id(),
        type: 'fill-blank',
        question: `Complete: "${v.py[0]}___" means "${v.en}"`,
        options: shuffle([v.py.slice(1), v.py.slice(1, 2) + 'x', 'ab', 'qq'].filter(x => x !== v.py.slice(1))),
        correct_answer: v.py.slice(1),
        audio_url: tts(v.zh),
        hint: `Full pinyin is: ${v.py}`,
        difficulty: 2,
        xp_reward: 6,
      });
    }
  });

  // 5) True/False: random statement
  vocab.forEach((v, i) => {
    if (i % 4 === 1) {
      const isTrue = i % 2 === 0;
      const otherWord = vocab[(i + 1) % vocab.length];
      ex.push({
        id: id(),
        type: 'true-false',
        question: `"${v.zh}" means "${isTrue ? v.en : otherWord.en}"`,
        options: ['true', 'false'],
        correct_answer: isTrue ? 'true' : 'false',
        audio_url: tts(v.zh),
        hint: 'Think about the pinyin',
        difficulty: 2,
        xp_reward: 5,
      });
    }
  });

  // 6) Word-order: build the sentence from characters
  vocab.forEach((v, i) => {
    if (i % 5 === 0 && v.zh.length >= 2) {
      const chars = v.zh.split('');
      ex.push({
        id: id(),
        type: 'word-order',
        question: `Arrange to say "${v.en}"`,
        options: shuffle(chars),
        correct_answer: v.zh,
        audio_url: tts(v.zh),
        hint: `Starts with: ${chars[0]}`,
        difficulty: 3,
        xp_reward: 8,
      });
    }
  });

  return ex;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── Main ───────────────────────────────────────────────
async function main() {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    console.log('🔎 Finding Chinese Basics course…');
    const [courses] = await conn.query(
      "SELECT id FROM courses WHERE id = 'chinese-basics' OR language = 'Chinese' LIMIT 1"
    );
    if (courses.length === 0) {
      throw new Error('No Chinese course found. Create one first.');
    }
    const courseId = courses[0].id;
    console.log(`   → Course: ${courseId}`);

    // Upsert Unit 1
    console.log('📚 Upserting Unit 1…');
    await conn.query(
      `INSERT INTO units (id, course_id, title, description, order_number, vocab_count, video_url)
       VALUES ('chinese-unit-1', ?, 'Greetings & Basics', 'Learn to greet, introduce yourself, count, and talk about family.', 1, 42, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         description = VALUES(description),
         vocab_count = VALUES(vocab_count),
         video_url = VALUES(video_url)`,
      [courseId, LESSON_VIDEOS['lesson-1-1']]
    );

    // Insert each lesson + exercises
    for (const lesson of LESSONS) {
      console.log(`   📝 ${lesson.id} — ${lesson.title}`);

      await conn.query(
        `INSERT INTO lessons
         (id, unit_id, title, description, order_number, type, xp_reward, estimated_time, video_url)
         VALUES (?, 'chinese-unit-1', ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           description = VALUES(description),
           xp_reward = VALUES(xp_reward),
           estimated_time = VALUES(estimated_time),
           video_url = VALUES(video_url)`,
        [
          lesson.id,
          lesson.title,
          lesson.desc,
          lesson.order,
          lesson.type || 'regular',
          lesson.xp,
          lesson.mins,
          LESSON_VIDEOS[lesson.id] || null,
        ]
      );

      // Delete old exercises for this lesson, then re-insert
      await conn.query('DELETE FROM exercises WHERE lesson_id = ?', [lesson.id]);

      const exs = buildExercises(lesson.id);
      for (const ex of exs) {
        await conn.query(
          `INSERT INTO exercises
           (id, lesson_id, type, question, options, correct_answer, audio_url, image_url, hint, difficulty, xp_reward)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            ex.id,
            lesson.id,
            ex.type,
            ex.question,
            ex.options ? JSON.stringify(ex.options) : null,
            ex.correct_answer,
            ex.audio_url || null,
            ex.image_url || null,
            ex.hint || null,
            ex.difficulty || 1,
            ex.xp_reward || 5,
          ]
        );
      }
      console.log(`      → ${exs.length} exercises`);
    }

    await conn.commit();

    // Summary
    const [[{ total }]] = await conn.query(
      'SELECT COUNT(*) AS total FROM exercises WHERE lesson_id LIKE "lesson-1-%"'
    );
    console.log('');
    console.log('✅ Seeded Chinese Unit 1');
    console.log(`   Course:      ${courseId}`);
    console.log(`   Unit:        chinese-unit-1`);
    console.log(`   Lessons:     ${LESSONS.length}`);
    console.log(`   Exercises:   ${total}`);
    console.log('');
  } catch (err) {
    await conn.rollback();
    console.error('❌ Seed failed:', err);
    process.exit(1);
  } finally {
    conn.release();
    process.exit(0);
  }
}

main();
