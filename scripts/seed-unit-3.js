const db = require('../config/database');

const TTS = (text) =>
  `https://api.streamelements.com/kappa/v2/speech?voice=Zhiyu&text=${encodeURIComponent(text)}`;

let exCounters = {};
function nextId(lesson) {
  exCounters[lesson] = (exCounters[lesson] || 0) + 1;
  return `${lesson}-ex-${exCounters[lesson]}`;
}
function mc(lesson, question, options, answer, hint = null) {
  return { id: nextId(lesson), lesson_id: lesson, type: 'multiple-choice',
    question, options: JSON.stringify(options), correct_answer: answer,
    hint, difficulty: 1, xp_reward: 5, audio_url: null, image_url: null };
}
function tf(lesson, statement, answer, hint = null) {
  return { id: nextId(lesson), lesson_id: lesson, type: 'true-false',
    question: statement, options: JSON.stringify(['true', 'false']),
    correct_answer: answer, hint, difficulty: 1, xp_reward: 5,
    audio_url: null, image_url: null };
}
function fb(lesson, prompt, answer, hint = null) {
  return { id: nextId(lesson), lesson_id: lesson, type: 'fill-blank',
    question: prompt, options: null, correct_answer: answer,
    hint, difficulty: 2, xp_reward: 6, audio_url: null, image_url: null };
}
function li(lesson, chinese, meaning, hint = null) {
  const pool = ['Mother', 'Father', 'Grandmother', 'Grandfather', 'Sister', 'Brother'];
  const distractors = pool.filter(x => x !== meaning).slice(0, 3);
  return { id: nextId(lesson), lesson_id: lesson, type: 'listening',
    question: 'Listen and choose the correct meaning',
    options: JSON.stringify([meaning, ...distractors]),
    correct_answer: meaning, hint, difficulty: 2, xp_reward: 6,
    audio_url: TTS(chinese), image_url: null };
}
function wo(lesson, chinese, meaning, hint = null) {
  return { id: nextId(lesson), lesson_id: lesson, type: 'word-order',
    question: `Arrange to say "${meaning}"`,
    options: JSON.stringify(chinese.split('')),
    correct_answer: chinese, hint, difficulty: 2, xp_reward: 6,
    audio_url: TTS(chinese), image_url: null };
}

const LESSONS = [
  { id: 'lesson-3-1', unit_id: 'chinese-unit-3', title: 'Extended Family', description: 'Grandparents, cousins, relatives', order_number: 1, xp_reward: 10, estimated_time: 5 },
  { id: 'lesson-3-2', unit_id: 'chinese-unit-3', title: 'Describing People', description: 'Tall, short, young, old', order_number: 2, xp_reward: 10, estimated_time: 5 },
  { id: 'lesson-3-3', unit_id: 'chinese-unit-3', title: 'Feelings', description: 'Happy, sad, tired, hungry', order_number: 3, xp_reward: 10, estimated_time: 5 },
  { id: 'lesson-3-4', unit_id: 'chinese-unit-3', title: 'Relationships', description: 'Friend, teacher, student', order_number: 4, xp_reward: 10, estimated_time: 5 },
  { id: 'lesson-3-5', unit_id: 'chinese-unit-3', title: 'Age & Birthday', description: 'How old, birthday wishes', order_number: 5, xp_reward: 10, estimated_time: 5 },
  { id: 'lesson-3-6', unit_id: 'chinese-unit-3', title: 'Unit review', description: 'Family & relationships review', order_number: 6, xp_reward: 20, estimated_time: 8 },
];

const EX = [];

// lesson 3-1 — Extended Family
EX.push(
  mc('lesson-3-1', 'What does "爷爷" mean?', ["Father's father", "Father's mother", 'Mother', 'Uncle'], "Father's father"),
  mc('lesson-3-1', 'What does "奶奶" mean?', ["Father's mother", "Father's father", 'Aunt', 'Sister'], "Father's mother"),
  mc('lesson-3-1', 'What does "外公" mean?', ["Mother's father", "Mother's mother", 'Uncle', 'Cousin'], "Mother's father"),
  mc('lesson-3-1', 'What does "外婆" mean?', ["Mother's mother", "Mother's father", 'Aunt', 'Niece'], "Mother's mother"),
  mc('lesson-3-1', 'What does "叔叔" mean?', ["Father's younger brother", "Father's older brother", 'Mother', 'Grandfather'], "Father's younger brother"),
  mc('lesson-3-1', 'What does "阿姨" mean?', ['Aunt', 'Uncle', 'Mother', 'Grandmother'], 'Aunt'),
  mc('lesson-3-1', 'What does "表哥" mean?', ['Older male cousin', 'Younger brother', 'Grandfather', 'Uncle'], 'Older male cousin'),
  mc('lesson-3-1', 'What does "妹妹" mean?', ['Younger sister', 'Older sister', 'Mother', 'Daughter'], 'Younger sister'),
  mc('lesson-3-1', 'How do you say "family"?', ['家庭', '朋友', '老师', '学校'], '家庭'),
  mc('lesson-3-1', 'What does "哥哥" mean?', ['Older brother', 'Younger brother', 'Father', 'Uncle'], 'Older brother'),
  tf('lesson-3-1', '"爷爷" means "mother\'s father"', 'false'),
  tf('lesson-3-1', '"奶奶" means "father\'s mother"', 'true'),
  tf('lesson-3-1', '"阿姨" means "aunt"', 'true'),
  fb('lesson-3-1', 'Complete: "yé ___" (爷爷) = grandfather', 'ye'),
  fb('lesson-3-1', 'Complete: "mèi ___" (妹妹) = younger sister', 'mei'),
  li('lesson-3-1', '妈妈', 'Mother'),
  li('lesson-3-1', '爸爸', 'Father'),
  wo('lesson-3-1', '哥哥', 'Older brother'),
  wo('lesson-3-1', '家庭', 'Family'),
);

// lesson 3-2 — Describing People
EX.push(
  mc('lesson-3-2', 'What does "高" mean?', ['Tall', 'Short', 'Fat', 'Thin'], 'Tall'),
  mc('lesson-3-2', 'What does "矮" mean?', ['Short (height)', 'Tall', 'Young', 'Old'], 'Short (height)'),
  mc('lesson-3-2', 'What does "胖" mean?', ['Fat / chubby', 'Thin', 'Tall', 'Short'], 'Fat / chubby'),
  mc('lesson-3-2', 'What does "瘦" mean?', ['Thin', 'Fat', 'Tall', 'Young'], 'Thin'),
  mc('lesson-3-2', 'What does "年轻" mean?', ['Young', 'Old', 'Tall', 'Short'], 'Young'),
  mc('lesson-3-2', 'What does "漂亮" mean?', ['Beautiful', 'Ugly', 'Tall', 'Short'], 'Beautiful'),
  mc('lesson-3-2', 'What does "帅" mean?', ['Handsome', 'Beautiful', 'Ugly', 'Strong'], 'Handsome'),
  mc('lesson-3-2', 'How do you say "He is tall"?', ['他很高', '他很矮', '他很胖', '他很瘦'], '他很高'),
  mc('lesson-3-2', 'How do you say "She is beautiful"?', ['她很漂亮', '他很帅', '她很高', '她很瘦'], '她很漂亮'),
  mc('lesson-3-2', 'What does "可爱" mean?', ['Cute', 'Ugly', 'Tall', 'Sad'], 'Cute'),
  tf('lesson-3-2', '"高" means "short"', 'false'),
  tf('lesson-3-2', '"漂亮" means "beautiful"', 'true'),
  tf('lesson-3-2', '"胖" means "thin"', 'false'),
  fb('lesson-3-2', 'Complete: "他很___" (他很帅) = He is handsome', '帅'),
  fb('lesson-3-2', 'Complete: "她很___" (她很可爱) = She is cute', '可爱'),
  li('lesson-3-2', '高', 'Tall'),
  li('lesson-3-2', '年轻', 'Young'),
  wo('lesson-3-2', '他很高', 'He is tall'),
  wo('lesson-3-2', '她很漂亮', 'She is beautiful'),
);

// lesson 3-3 — Feelings
EX.push(
  mc('lesson-3-3', 'What does "高兴" mean?', ['Happy', 'Sad', 'Angry', 'Tired'], 'Happy'),
  mc('lesson-3-3', 'What does "难过" mean?', ['Sad', 'Happy', 'Angry', 'Excited'], 'Sad'),
  mc('lesson-3-3', 'What does "生气" mean?', ['Angry', 'Happy', 'Sad', 'Tired'], 'Angry'),
  mc('lesson-3-3', 'What does "累" mean?', ['Tired', 'Hungry', 'Thirsty', 'Angry'], 'Tired'),
  mc('lesson-3-3', 'What does "饿" mean?', ['Hungry', 'Tired', 'Thirsty', 'Full'], 'Hungry'),
  mc('lesson-3-3', 'What does "渴" mean?', ['Thirsty', 'Hungry', 'Tired', 'Cold'], 'Thirsty'),
  mc('lesson-3-3', 'How do you say "I am happy"?', ['我很高兴', '我很难过', '我很累', '我很饿'], '我很高兴'),
  mc('lesson-3-3', 'How do you say "I am tired"?', ['我很累', '我很高兴', '我很饿', '我很渴'], '我很累'),
  mc('lesson-3-3', 'What does "怎么了？" mean?', ["What's wrong?", "What's this?", 'Who are you?', 'Where are you?'], "What's wrong?"),
  mc('lesson-3-3', 'What does "开心" mean?', ['Happy', 'Sad', 'Angry', 'Tired'], 'Happy'),
  tf('lesson-3-3', '"高兴" means "sad"', 'false'),
  tf('lesson-3-3', '"累" means "tired"', 'true'),
  tf('lesson-3-3', '"饿" means "thirsty"', 'false'),
  fb('lesson-3-3', 'Complete: "我很___" (我很累) = I am tired', '累'),
  fb('lesson-3-3', 'Complete: "我很___" (我很饿) = I am hungry', '饿'),
  li('lesson-3-3', '高兴', 'Happy'),
  li('lesson-3-3', '难过', 'Sad'),
  wo('lesson-3-3', '我很高兴', 'I am happy'),
  wo('lesson-3-3', '我很累', 'I am tired'),
);

// lesson 3-4 — Relationships
EX.push(
  mc('lesson-3-4', 'What does "朋友" mean?', ['Friend', 'Teacher', 'Student', 'Family'], 'Friend'),
  mc('lesson-3-4', 'What does "老师" mean?', ['Teacher', 'Student', 'Friend', 'Doctor'], 'Teacher'),
  mc('lesson-3-4', 'What does "学生" mean?', ['Student', 'Teacher', 'Doctor', 'Friend'], 'Student'),
  mc('lesson-3-4', 'What does "男" mean?', ['Male', 'Female', 'Old', 'Young'], 'Male'),
  mc('lesson-3-4', 'What does "女" mean?', ['Female', 'Male', 'Old', 'Young'], 'Female'),
  mc('lesson-3-4', 'What does "男朋友" mean?', ['Boyfriend', 'Girlfriend', 'Friend', 'Husband'], 'Boyfriend'),
  mc('lesson-3-4', 'What does "女朋友" mean?', ['Girlfriend', 'Boyfriend', 'Friend', 'Wife'], 'Girlfriend'),
  mc('lesson-3-4', 'What does "医生" mean?', ['Doctor', 'Teacher', 'Student', 'Nurse'], 'Doctor'),
  mc('lesson-3-4', 'How do you say "He is my friend"?', ['他是我的朋友', '她是我的朋友', '我朋友很高', '我的朋友很累'], '他是我的朋友'),
  mc('lesson-3-4', 'What does "同学" mean?', ['Classmate', 'Teacher', 'Friend', 'Doctor'], 'Classmate'),
  tf('lesson-3-4', '"朋友" means "enemy"', 'false'),
  tf('lesson-3-4', '"老师" means "teacher"', 'true'),
  tf('lesson-3-4', '"女朋友" means "boyfriend"', 'false'),
  fb('lesson-3-4', 'Complete: "他是我的好___" (好朋友) = He is my good friend', '朋友'),
  fb('lesson-3-4', 'Complete: "她是___" (她是医生) = She is a doctor', '医生'),
  li('lesson-3-4', '朋友', 'Friend'),
  li('lesson-3-4', '老师', 'Teacher'),
  wo('lesson-3-4', '我的朋友', 'My friend'),
  wo('lesson-3-4', '他是我的朋友', 'He is my friend'),
);

// lesson 3-5 — Age & Birthday
EX.push(
  mc('lesson-3-5', 'How do you ask "How old are you?" (child)', ['你几岁？', '你多大？', '你叫什么？', '你在哪？'], '你几岁？'),
  mc('lesson-3-5', 'What does "岁" mean?', ['Years old', 'Months', 'Days', 'Time'], 'Years old'),
  mc('lesson-3-5', 'How do you say "I am 20 years old"?', ['我二十岁', '我十二岁', '我两岁', '我很大'], '我二十岁'),
  mc('lesson-3-5', 'What does "生日" mean?', ['Birthday', 'Holiday', 'New year', 'Anniversary'], 'Birthday'),
  mc('lesson-3-5', 'What does "生日快乐" mean?', ['Happy birthday', 'Happy new year', 'Happy day', 'Good luck'], 'Happy birthday'),
  mc('lesson-3-5', 'What does "多大" mean?', ['How old (older person)', 'How tall', 'How much', 'How many'], 'How old (older person)'),
  mc('lesson-3-5', 'What does "出生" mean?', ['Be born', 'Grow up', 'Live', 'Die'], 'Be born'),
  mc('lesson-3-5', 'How do you say "My birthday is in May"?', ['我的生日在五月', '我的生日在三月', '我的生日在十月', '我的生日在十二月'], '我的生日在五月'),
  mc('lesson-3-5', 'How do you say "She is 18"?', ['她十八岁', '她八十岁', '她八岁', '她很大'], '她十八岁'),
  mc('lesson-3-5', 'What does "蛋糕" mean?', ['Cake', 'Bread', 'Rice', 'Noodles'], 'Cake'),
  tf('lesson-3-5', '"生日快乐" means "Happy birthday"', 'true'),
  tf('lesson-3-5', '"我二十岁" means "I am 12"', 'false'),
  tf('lesson-3-5', '"几岁" is used for children', 'true'),
  fb('lesson-3-5', 'Complete: "我十___岁" (我十五岁) = I am 15', '五'),
  fb('lesson-3-5', 'Complete: "祝你生日___" (祝你生日快乐) = Happy birthday to you', '快乐'),
  li('lesson-3-5', '生日', 'Birthday'),
  li('lesson-3-5', '蛋糕', 'Cake'),
  wo('lesson-3-5', '生日快乐', 'Happy birthday'),
  wo('lesson-3-5', '我二十岁', 'I am 20'),
);

// lesson 3-6 — Unit review
EX.push(
  mc('lesson-3-6', 'What does "爷爷" mean?', ["Father's father", 'Grandmother', 'Uncle', 'Cousin'], "Father's father"),
  mc('lesson-3-6', 'What does "高" mean?', ['Tall', 'Short', 'Fat', 'Thin'], 'Tall'),
  mc('lesson-3-6', 'What does "高兴" mean?', ['Happy', 'Sad', 'Angry', 'Tired'], 'Happy'),
  mc('lesson-3-6', 'What does "朋友" mean?', ['Friend', 'Teacher', 'Student', 'Doctor'], 'Friend'),
  mc('lesson-3-6', 'What does "生日快乐" mean?', ['Happy birthday', 'Happy new year', 'Good luck', 'Good day'], 'Happy birthday'),
  mc('lesson-3-6', 'How do you say "I am tired"?', ['我很累', '我很饿', '我很难过', '我很生气'], '我很累'),
  mc('lesson-3-6', 'How do you say "She is beautiful"?', ['她很漂亮', '他很帅', '她很高', '她很瘦'], '她很漂亮'),
  mc('lesson-3-6', 'How do you say "He is my friend"?', ['他是我的朋友', '她是我的朋友', '我朋友很高', '我的朋友很累'], '他是我的朋友'),
  mc('lesson-3-6', 'What does "医生" mean?', ['Doctor', 'Teacher', 'Student', 'Nurse'], 'Doctor'),
  mc('lesson-3-6', 'What does "我很饿" mean?', ['I am hungry', 'I am tired', 'I am thirsty', 'I am sad'], 'I am hungry'),
  mc('lesson-3-6', 'What does "女朋友" mean?', ['Girlfriend', 'Boyfriend', 'Friend', 'Wife'], 'Girlfriend'),
  mc('lesson-3-6', 'How do you say "I am 20 years old"?', ['我二十岁', '我十二岁', '我两岁', '我很大'], '我二十岁'),
  tf('lesson-3-6', '"奶奶" means "grandmother"', 'true'),
  tf('lesson-3-6', '"高兴" means "sad"', 'false'),
  tf('lesson-3-6', '"朋友" means "friend"', 'true'),
  fb('lesson-3-6', 'Complete: "他很___" (他很高) = He is tall', '高'),
  fb('lesson-3-6', 'Complete: "她是我的___" (她是我的朋友) = She is my friend', '朋友'),
  li('lesson-3-6', '哥哥', 'Brother'),
  li('lesson-3-6', '老师', 'Teacher'),
  wo('lesson-3-6', '我很高兴', 'I am happy'),
  wo('lesson-3-6', '生日快乐', 'Happy birthday'),
);

(async () => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    for (const l of LESSONS) {
      await conn.query(
        `INSERT INTO lessons
           (id, unit_id, title, description, order_number, type, xp_reward, estimated_time, video_url)
         VALUES (?, ?, ?, ?, ?, 'regular', ?, ?, NULL)
         ON DUPLICATE KEY UPDATE
           unit_id = VALUES(unit_id), title = VALUES(title),
           description = VALUES(description), order_number = VALUES(order_number),
           xp_reward = VALUES(xp_reward), estimated_time = VALUES(estimated_time)`,
        [l.id, l.unit_id, l.title, l.description, l.order_number, l.xp_reward, l.estimated_time]
      );
    }
    for (const e of EX) {
      await conn.query(
        `INSERT INTO exercises
           (id, lesson_id, type, question, options, correct_answer, audio_url, image_url, hint, difficulty, xp_reward)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           type = VALUES(type), question = VALUES(question), options = VALUES(options),
           correct_answer = VALUES(correct_answer), audio_url = VALUES(audio_url),
           image_url = VALUES(image_url), hint = VALUES(hint),
           difficulty = VALUES(difficulty), xp_reward = VALUES(xp_reward)`,
        [e.id, e.lesson_id, e.type, e.question, e.options, e.correct_answer,
         e.audio_url, e.image_url, e.hint, e.difficulty, e.xp_reward]
      );
    }
    await conn.commit();
    console.log(`✅ Seeded ${LESSONS.length} lessons and ${EX.length} exercises`);
  } catch (err) {
    await conn.rollback();
    console.error('❌ Seed failed:', err);
    process.exit(1);
  } finally {
    conn.release();
    process.exit(0);
  }
})();
