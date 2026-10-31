const db = require('../config/database');

const TTS = (text) =>
  `https://api.streamelements.com/kappa/v2/speech?voice=Zhiyu&text=${encodeURIComponent(text)}`;

let exCounters = {};
function nextId(lesson) {
  exCounters[lesson] = (exCounters[lesson] || 0) + 1;
  return `${lesson}-ex-${exCounters[lesson]}`;
}

function mc(lesson, question, options, answer, hint = null) {
  return {
    id: nextId(lesson), lesson_id: lesson, type: 'multiple-choice',
    question, options: JSON.stringify(options), correct_answer: answer,
    hint, difficulty: 1, xp_reward: 5, audio_url: null, image_url: null,
  };
}
function tf(lesson, statement, answer, hint = null) {
  return {
    id: nextId(lesson), lesson_id: lesson, type: 'true-false',
    question: statement, options: JSON.stringify(['true', 'false']),
    correct_answer: answer, hint, difficulty: 1, xp_reward: 5,
    audio_url: null, image_url: null,
  };
}
function fb(lesson, prompt, answer, hint = null) {
  return {
    id: nextId(lesson), lesson_id: lesson, type: 'fill-blank',
    question: prompt, options: null, correct_answer: answer,
    hint, difficulty: 2, xp_reward: 6, audio_url: null, image_url: null,
  };
}
function li(lesson, chinese, meaning, hint = null) {
  const distractors = ['Goodbye', 'Thank you', 'Sorry', 'Good morning', 'Hello'].filter(x => x !== meaning).slice(0, 3);
  return {
    id: nextId(lesson), lesson_id: lesson, type: 'listening',
    question: 'Listen and choose the correct meaning',
    options: JSON.stringify([meaning, ...distractors]),
    correct_answer: meaning, hint, difficulty: 2, xp_reward: 6,
    audio_url: TTS(chinese), image_url: null,
  };
}
function wo(lesson, chinese, meaning, hint = null) {
  return {
    id: nextId(lesson), lesson_id: lesson, type: 'word-order',
    question: `Arrange to say "${meaning}"`,
    options: JSON.stringify(chinese.split('')),
    correct_answer: chinese, hint, difficulty: 2, xp_reward: 6,
    audio_url: TTS(chinese), image_url: null,
  };
}

const LESSONS = [
  { id: 'lesson-2-1', unit_id: 'chinese-unit-2', title: 'Numbers 11-20', description: '十一 to 二十', order_number: 1, xp_reward: 10, estimated_time: 5 },
  { id: 'lesson-2-2', unit_id: 'chinese-unit-2', title: 'Tens', description: '三十, 四十, 五十...', order_number: 2, xp_reward: 10, estimated_time: 5 },
  { id: 'lesson-2-3', unit_id: 'chinese-unit-2', title: 'Money & Shopping', description: '元, 块, 多少钱', order_number: 3, xp_reward: 10, estimated_time: 5 },
  { id: 'lesson-2-4', unit_id: 'chinese-unit-2', title: 'Telling Time', description: '点, 半, 分', order_number: 4, xp_reward: 10, estimated_time: 5 },
  { id: 'lesson-2-5', unit_id: 'chinese-unit-2', title: 'Days of the Week', description: '星期一 to 星期日', order_number: 5, xp_reward: 10, estimated_time: 5 },
  { id: 'lesson-2-6', unit_id: 'chinese-unit-2', title: 'Unit review', description: 'Numbers practice', order_number: 6, xp_reward: 20, estimated_time: 8 },
];

const EX = [];

// lesson-1-6 review
EX.push(
  mc('lesson-1-6', 'How do you say "Hello" in Chinese?', ['谢谢', '你好', '再见', '请'], '你好'),
  mc('lesson-1-6', 'How do you say "Thank you" in Chinese?', ['不客气', '对不起', '谢谢', '请'], '谢谢'),
  mc('lesson-1-6', 'How do you say "Goodbye" in Chinese?', ['你好', '再见', '早上好', '晚安'], '再见'),
  mc('lesson-1-6', 'What does "早上好" mean?', ['Good night', 'Good morning', 'Good afternoon', 'Hello'], 'Good morning'),
  mc('lesson-1-6', 'What does "对不起" mean?', ['Sorry', 'Thank you', 'Please', 'Excuse me'], 'Sorry'),
  mc('lesson-1-6', 'What does "我叫..." mean?', ['I am called...', 'You are...', 'He is...', 'We are...'], 'I am called...'),
  mc('lesson-1-6', 'What is "1" in Chinese?', ['一', '二', '三', '十'], '一'),
  mc('lesson-1-6', 'What is "5" in Chinese?', ['四', '五', '六', '七'], '五'),
  mc('lesson-1-6', 'What is "10" in Chinese?', ['九', '十', '八', '七'], '十'),
  mc('lesson-1-6', 'What does "妈妈" mean?', ['Father', 'Mother', 'Brother', 'Sister'], 'Mother'),
  mc('lesson-1-6', 'What does "爸爸" mean?', ['Father', 'Mother', 'Brother', 'Sister'], 'Father'),
  tf('lesson-1-6', '"你好" means "Thank you"', 'false'),
  tf('lesson-1-6', '"谢谢" means "Thank you"', 'true'),
  tf('lesson-1-6', '"再见" means "Goodbye"', 'true'),
  fb('lesson-1-6', 'Complete: "n___ hǎo" means "Hello"', 'ǐ'),
  fb('lesson-1-6', 'Complete: "xi___ xie" means "Thank you"', 'è'),
  wo('lesson-1-6', '早上好', 'Good morning'),
  wo('lesson-1-6', '不客气', "You're welcome"),
  li('lesson-1-6', '你好', 'Hello'),
  li('lesson-1-6', '谢谢', 'Thank you'),
);

// Unit 2 lesson 2-1
EX.push(
  mc('lesson-2-1', 'How do you say "11" in Chinese?', ['十一', '十二', '二十', '一十'], '十一'),
  mc('lesson-2-1', 'How do you say "12" in Chinese?', ['十二', '十一', '二十', '二'], '十二'),
  mc('lesson-2-1', 'How do you say "15" in Chinese?', ['十五', '五十', '十四', '十六'], '十五'),
  mc('lesson-2-1', 'How do you say "20" in Chinese?', ['二十', '十二', '二', '二十一'], '二十'),
  mc('lesson-2-1', 'How do you say "18" in Chinese?', ['十八', '八十', '十七', '十九'], '十八'),
  mc('lesson-2-1', 'What does "十三" mean?', ['13', '30', '3', '33'], '13'),
  mc('lesson-2-1', 'What does "十六" mean?', ['16', '60', '6', '66'], '16'),
  mc('lesson-2-1', 'What does "十九" mean?', ['19', '90', '9', '99'], '19'),
  mc('lesson-2-1', 'What does "十四" mean?', ['14', '40', '4', '44'], '14'),
  tf('lesson-2-1', '"十二" means "20"', 'false'),
  tf('lesson-2-1', '"十一" means "11"', 'true'),
  tf('lesson-2-1', '"十七" means "17"', 'true'),
  fb('lesson-2-1', 'Complete: "shí ___" (十二) means "12"', 'èr'),
  fb('lesson-2-1', 'Complete: "shí ___" (十五) means "15"', 'wǔ'),
  li('lesson-2-1', '十一', '11'),
  li('lesson-2-1', '二十', '20'),
  wo('lesson-2-1', '十一', '11'),
  wo('lesson-2-1', '二十', '20'),
);

// lesson 2-2
EX.push(
  mc('lesson-2-2', 'What is "30" in Chinese?', ['三十', '十三', '三', '四十'], '三十'),
  mc('lesson-2-2', 'What is "40" in Chinese?', ['四十', '十四', '四', '五十'], '四十'),
  mc('lesson-2-2', 'What is "50" in Chinese?', ['五十', '十五', '五', '六十'], '五十'),
  mc('lesson-2-2', 'What is "60" in Chinese?', ['六十', '十六', '六', '七十'], '六十'),
  mc('lesson-2-2', 'What is "70" in Chinese?', ['七十', '十七', '七', '八十'], '七十'),
  mc('lesson-2-2', 'What is "80" in Chinese?', ['八十', '十八', '八', '九十'], '八十'),
  mc('lesson-2-2', 'What is "90" in Chinese?', ['九十', '十九', '九', '一百'], '九十'),
  mc('lesson-2-2', 'What is "100" in Chinese?', ['一百', '一千', '十', '零'], '一百'),
  mc('lesson-2-2', 'What does "三十" mean?', ['30', '13', '3', '33'], '30'),
  mc('lesson-2-2', 'What does "五十" mean?', ['50', '15', '5', '55'], '50'),
  mc('lesson-2-2', 'What does "八十" mean?', ['80', '18', '8', '88'], '80'),
  tf('lesson-2-2', '"三十" means "13"', 'false'),
  tf('lesson-2-2', '"四十" means "40"', 'true'),
  fb('lesson-2-2', 'Complete: "sān ___" (三十) = 30', 'shí'),
  fb('lesson-2-2', 'Complete: "wǔ ___" (五十) = 50', 'shí'),
  li('lesson-2-2', '三十', '30'),
  li('lesson-2-2', '一百', '100'),
  wo('lesson-2-2', '四十', '40'),
);

// lesson 2-3
EX.push(
  mc('lesson-2-3', 'How do you say "yuan" (Chinese currency)?', ['元', '块', '钱', '分'], '元'),
  mc('lesson-2-3', 'How do you say "How much is it?"', ['多少钱？', '几点了？', '在哪里？', '为什么？'], '多少钱？'),
  mc('lesson-2-3', 'How do you say "too expensive"?', ['太贵了', '太便宜了', '太好了', '太大了'], '太贵了'),
  mc('lesson-2-3', 'What does "便宜" mean?', ['Cheap', 'Expensive', 'Good', 'Bad'], 'Cheap'),
  mc('lesson-2-3', 'What does "买" mean?', ['Buy', 'Sell', 'Give', 'Take'], 'Buy'),
  mc('lesson-2-3', 'What does "卖" mean?', ['Sell', 'Buy', 'Give', 'Take'], 'Sell'),
  mc('lesson-2-3', 'How do you say "10 yuan"?', ['十元', '十块', '块钱十', '十块钱'], '十元'),
  mc('lesson-2-3', 'What does "我买这个" mean?', ["I'll buy this", "I'll sell this", 'This is cheap', 'This is expensive'], "I'll buy this"),
  tf('lesson-2-3', '"多少钱？" means "How much is it?"', 'true'),
  tf('lesson-2-3', '"便宜" means "expensive"', 'false'),
  fb('lesson-2-3', 'Complete: "duōshao ___" (多少钱) = how much money', 'qián'),
  fb('lesson-2-3', 'Complete: "tài ___ le" (太贵了) = too expensive', 'guì'),
  li('lesson-2-3', '多少钱', 'How much'),
  li('lesson-2-3', '太贵了', 'Too expensive'),
  wo('lesson-2-3', '太贵了', 'Too expensive'),
  wo('lesson-2-3', '我买这个', "I'll buy this"),
);

// lesson 2-4
EX.push(
  mc('lesson-2-4', 'How do you say "o\'clock" in Chinese?', ['点', '分', '半', '时'], '点'),
  mc('lesson-2-4', 'How do you say "half past" in Chinese?', ['半', '点', '分', '刻'], '半'),
  mc('lesson-2-4', 'How do you say "minute"?', ['分', '点', '半', '时'], '分'),
  mc('lesson-2-4', 'What does "三点" mean?', ["3 o'clock", "3 minutes", '3 seconds', '30 minutes'], "3 o'clock"),
  mc('lesson-2-4', 'What does "两点半" mean?', ['2:30', '2:00', '2:15', '12:30'], '2:30'),
  mc('lesson-2-4', 'What does "现在几点？" mean?', ['What time is it?', 'Where are you?', 'What day is it?', 'How are you?'], 'What time is it?'),
  mc('lesson-2-4', 'What does "早上" mean?', ['Morning', 'Evening', 'Afternoon', 'Night'], 'Morning'),
  mc('lesson-2-4', 'What does "晚上" mean?', ['Evening / Night', 'Morning', 'Afternoon', 'Noon'], 'Evening / Night'),
  tf('lesson-2-4', '"三点" means "3 o\'clock"', 'true'),
  tf('lesson-2-4', '"两点半" means "2:00"', 'false'),
  fb('lesson-2-4', 'Complete: "sān ___" (三点) = 3 o\'clock', 'diǎn'),
  fb('lesson-2-4', 'Complete: "liǎng diǎn ___" (两点半) = 2:30', 'bàn'),
  li('lesson-2-4', '三点', "3 o'clock"),
  li('lesson-2-4', '两点半', '2:30'),
  wo('lesson-2-4', '现在几点', 'What time is it'),
);

// lesson 2-5
EX.push(
  mc('lesson-2-5', 'How do you say "Monday"?', ['星期一', '星期天', '星期', '星期二'], '星期一'),
  mc('lesson-2-5', 'How do you say "Wednesday"?', ['星期三', '星期二', '星期四', '星期'], '星期三'),
  mc('lesson-2-5', 'How do you say "Friday"?', ['星期五', '星期四', '星期六', '星期'], '星期五'),
  mc('lesson-2-5', 'How do you say "Saturday"?', ['星期六', '星期五', '星期日', '星期'], '星期六'),
  mc('lesson-2-5', 'How do you say "Sunday"?', ['星期日', '星期六', '星期一', '星期'], '星期日'),
  mc('lesson-2-5', 'What does "星期二" mean?', ['Tuesday', 'Monday', 'Wednesday', 'Sunday'], 'Tuesday'),
  mc('lesson-2-5', 'What does "星期四" mean?', ['Thursday', 'Tuesday', 'Friday', 'Sunday'], 'Thursday'),
  mc('lesson-2-5', 'What does "周末" mean?', ['Weekend', 'Weekday', 'Monday', 'Holiday'], 'Weekend'),
  mc('lesson-2-5', 'What does "今天" mean?', ['Today', 'Tomorrow', 'Yesterday', 'Now'], 'Today'),
  mc('lesson-2-5', 'What does "明天" mean?', ['Tomorrow', 'Today', 'Yesterday', 'Now'], 'Tomorrow'),
  tf('lesson-2-5', '"星期一" means "Monday"', 'true'),
  tf('lesson-2-5', '"星期五" means "Wednesday"', 'false'),
  fb('lesson-2-5', 'Complete: "xīngqī ___" (星期三) = Wednesday', 'sān'),
  fb('lesson-2-5', 'Complete: "xīngqī ___" (星期六) = Saturday', 'liù'),
  li('lesson-2-5', '星期一', 'Monday'),
  li('lesson-2-5', '星期日', 'Sunday'),
  wo('lesson-2-5', '星期六', 'Saturday'),
);

// lesson 2-6 review
EX.push(
  mc('lesson-2-6', 'How do you say "25"?', ['二十五', '五十二', '二十', '十五'], '二十五'),
  mc('lesson-2-6', 'How do you say "72"?', ['七十二', '二十七', '七十', '十七'], '七十二'),
  mc('lesson-2-6', 'How do you say "99"?', ['九十九', '九十', '十九', '一百'], '九十九'),
  mc('lesson-2-6', 'What does "四十五" mean?', ['45', '54', '40', '15'], '45'),
  mc('lesson-2-6', 'What does "六十八" mean?', ['68', '86', '60', '18'], '68'),
  mc('lesson-2-6', 'What does "一百" mean?', ['100', '10', '1000', '110'], '100'),
  mc('lesson-2-6', 'How do you say "How much is it?"', ['多少钱？', '几点了？', '在哪里？', '谁？'], '多少钱？'),
  mc('lesson-2-6', 'What does "太贵了" mean?', ['Too expensive', 'Too cheap', 'Very good', 'Very bad'], 'Too expensive'),
  mc('lesson-2-6', 'How do you say "3:30"?', ['三点半', '三点', '两点半', '四点半'], '三点半'),
  mc('lesson-2-6', 'What does "现在几点？" mean?', ['What time is it?', 'Where is it?', 'What day?', 'How old?'], 'What time is it?'),
  mc('lesson-2-6', 'How do you say "Friday"?', ['星期五', '星期四', '星期六', '星期三'], '星期五'),
  mc('lesson-2-6', 'What does "明天" mean?', ['Tomorrow', 'Today', 'Yesterday', 'Weekend'], 'Tomorrow'),
  tf('lesson-2-6', '"三十" means "13"', 'false'),
  tf('lesson-2-6', '"星期二" means "Tuesday"', 'true'),
  tf('lesson-2-6', '"两点半" means "2:30"', 'true'),
  fb('lesson-2-6', 'Complete: "wǔ shí ___" (五十二) = 52', 'èr'),
  fb('lesson-2-6', 'Complete: "qī shí ___" (七十二) = 72', 'èr'),
  li('lesson-2-6', '四十五', '45'),
  li('lesson-2-6', '九十九', '99'),
  wo('lesson-2-6', '二十五', '25'),
  wo('lesson-2-6', '三点半', "3:30"),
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
