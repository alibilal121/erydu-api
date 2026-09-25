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
  const pool = ['Rice', 'Noodles', 'Water', 'Tea', 'Coffee', 'Bread', 'Meat', 'Fish'];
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
  { id: 'lesson-4-1', unit_id: 'chinese-unit-4', title: 'Basic Foods',    description: 'Rice, noodles, bread',           order_number: 1, xp_reward: 10, estimated_time: 5 },
  { id: 'lesson-4-2', unit_id: 'chinese-unit-4', title: 'Drinks',         description: 'Water, tea, coffee, juice',       order_number: 2, xp_reward: 10, estimated_time: 5 },
  { id: 'lesson-4-3', unit_id: 'chinese-unit-4', title: 'Fruits',         description: 'Apple, banana, orange, grape',    order_number: 3, xp_reward: 10, estimated_time: 5 },
  { id: 'lesson-4-4', unit_id: 'chinese-unit-4', title: 'At a Restaurant',description: 'Ordering, menu, bill',            order_number: 4, xp_reward: 10, estimated_time: 5 },
  { id: 'lesson-4-5', unit_id: 'chinese-unit-4', title: 'Taste & Flavor', description: 'Sweet, salty, spicy, sour',       order_number: 5, xp_reward: 10, estimated_time: 5 },
  { id: 'lesson-4-6', unit_id: 'chinese-unit-4', title: 'Unit review',    description: 'Food practice',                   order_number: 6, xp_reward: 20, estimated_time: 8 },
];

const EX = [];

// lesson 4-1 Basic Foods
EX.push(
  mc('lesson-4-1', 'How do you say "rice" in Chinese?', ['米饭', '面条', '面包', '水'], '米饭'),
  mc('lesson-4-1', 'How do you say "noodles" in Chinese?', ['面条', '米饭', '肉', '汤'], '面条'),
  mc('lesson-4-1', 'How do you say "bread" in Chinese?', ['面包', '面条', '鱼', '蛋'], '面包'),
  mc('lesson-4-1', 'How do you say "meat" in Chinese?', ['肉', '鱼', '蛋', '菜'], '肉'),
  mc('lesson-4-1', 'How do you say "fish" in Chinese?', ['鱼', '肉', '蛋', '鸡'], '鱼'),
  mc('lesson-4-1', 'How do you say "egg" in Chinese?', ['蛋', '肉', '鱼', '菜'], '蛋'),
  mc('lesson-4-1', 'How do you say "vegetable" in Chinese?', ['蔬菜', '水果', '肉', '汤'], '蔬菜'),
  mc('lesson-4-1', 'What does "米饭" mean?', ['Rice', 'Noodles', 'Bread', 'Soup'], 'Rice'),
  mc('lesson-4-1', 'What does "面条" mean?', ['Noodles', 'Rice', 'Meat', 'Bread'], 'Noodles'),
  mc('lesson-4-1', 'What does "面包" mean?', ['Bread', 'Rice', 'Noodles', 'Cake'], 'Bread'),
  mc('lesson-4-1', 'What does "肉" mean?', ['Meat', 'Fish', 'Egg', 'Vegetable'], 'Meat'),
  tf('lesson-4-1', '"米饭" means "noodles"', 'false'),
  tf('lesson-4-1', '"面条" means "noodles"', 'true'),
  tf('lesson-4-1', '"鱼" means "fish"', 'true'),
  fb('lesson-4-1', 'Complete: "mǐ ___" (米饭) = rice', 'fàn'),
  fb('lesson-4-1', 'Complete: "miàn ___" (面条) = noodles', 'tiáo'),
  li('lesson-4-1', '米饭', 'Rice'),
  li('lesson-4-1', '面条', 'Noodles'),
  li('lesson-4-1', '鱼', 'Fish'),
  wo('lesson-4-1', '米饭', 'Rice'),
  wo('lesson-4-1', '面包', 'Bread'),
);

// lesson 4-2 Drinks
EX.push(
  mc('lesson-4-2', 'How do you say "water" in Chinese?', ['水', '茶', '咖啡', '果汁'], '水'),
  mc('lesson-4-2', 'How do you say "tea" in Chinese?', ['茶', '水', '咖啡', '牛奶'], '茶'),
  mc('lesson-4-2', 'How do you say "coffee" in Chinese?', ['咖啡', '茶', '水', '酒'], '咖啡'),
  mc('lesson-4-2', 'How do you say "juice" in Chinese?', ['果汁', '牛奶', '茶', '水'], '果汁'),
  mc('lesson-4-2', 'How do you say "milk" in Chinese?', ['牛奶', '果汁', '茶', '酒'], '牛奶'),
  mc('lesson-4-2', 'How do you say "beer" in Chinese?', ['啤酒', '酒', '牛奶', '茶'], '啤酒'),
  mc('lesson-4-2', 'How do you say "I want water"?', ['我要水', '我要茶', '我要咖啡', '我要果汁'], '我要水'),
  mc('lesson-4-2', 'What does "水" mean?', ['Water', 'Tea', 'Coffee', 'Milk'], 'Water'),
  mc('lesson-4-2', 'What does "茶" mean?', ['Tea', 'Water', 'Coffee', 'Juice'], 'Tea'),
  mc('lesson-4-2', 'What does "咖啡" mean?', ['Coffee', 'Tea', 'Water', 'Milk'], 'Coffee'),
  mc('lesson-4-2', 'What does "我要茶" mean?', ['I want tea', 'I want water', 'I want coffee', 'I want juice'], 'I want tea'),
  tf('lesson-4-2', '"水" means "tea"', 'false'),
  tf('lesson-4-2', '"茶" means "tea"', 'true'),
  tf('lesson-4-2', '"牛奶" means "milk"', 'true'),
  fb('lesson-4-2', 'Complete: "kā ___" (咖啡) = coffee', 'fēi'),
  fb('lesson-4-2', 'Complete: "guǒ ___" (果汁) = juice', 'zhī'),
  li('lesson-4-2', '水', 'Water'),
  li('lesson-4-2', '茶', 'Tea'),
  li('lesson-4-2', '咖啡', 'Coffee'),
  wo('lesson-4-2', '我要水', 'I want water'),
  wo('lesson-4-2', '咖啡', 'Coffee'),
);

// lesson 4-3 Fruits
EX.push(
  mc('lesson-4-3', 'How do you say "apple" in Chinese?', ['苹果', '香蕉', '橘子', '葡萄'], '苹果'),
  mc('lesson-4-3', 'How do you say "banana" in Chinese?', ['香蕉', '苹果', '橘子', '西瓜'], '香蕉'),
  mc('lesson-4-3', 'How do you say "orange" in Chinese?', ['橘子', '苹果', '香蕉', '草莓'], '橘子'),
  mc('lesson-4-3', 'How do you say "grape" in Chinese?', ['葡萄', '苹果', '香蕉', '橘子'], '葡萄'),
  mc('lesson-4-3', 'How do you say "watermelon" in Chinese?', ['西瓜', '苹果', '香蕉', '葡萄'], '西瓜'),
  mc('lesson-4-3', 'How do you say "strawberry" in Chinese?', ['草莓', '苹果', '橘子', '葡萄'], '草莓'),
  mc('lesson-4-3', 'What does "苹果" mean?', ['Apple', 'Banana', 'Orange', 'Grape'], 'Apple'),
  mc('lesson-4-3', 'What does "香蕉" mean?', ['Banana', 'Apple', 'Orange', 'Watermelon'], 'Banana'),
  mc('lesson-4-3', 'What does "橘子" mean?', ['Orange', 'Apple', 'Banana', 'Grape'], 'Orange'),
  mc('lesson-4-3', 'What does "水果" mean?', ['Fruit', 'Vegetable', 'Meat', 'Drink'], 'Fruit'),
  tf('lesson-4-3', '"苹果" means "banana"', 'false'),
  tf('lesson-4-3', '"香蕉" means "banana"', 'true'),
  tf('lesson-4-3', '"西瓜" means "watermelon"', 'true'),
  fb('lesson-4-3', 'Complete: "píng ___" (苹果) = apple', 'guǒ'),
  fb('lesson-4-3', 'Complete: "xī ___" (西瓜) = watermelon', 'guā'),
  li('lesson-4-3', '苹果', 'Apple'),
  li('lesson-4-3', '香蕉', 'Banana'),
  wo('lesson-4-3', '苹果', 'Apple'),
  wo('lesson-4-3', '水果', 'Fruit'),
);

// lesson 4-4 At a Restaurant
EX.push(
  mc('lesson-4-4', 'How do you say "menu"?', ['菜单', '水', '钱', '服务员'], '菜单'),
  mc('lesson-4-4', 'How do you say "waiter"?', ['服务员', '菜单', '厨师', '老板'], '服务员'),
  mc('lesson-4-4', 'How do you say "the bill"?', ['账单', '菜单', '钱', '水'], '账单'),
  mc('lesson-4-4', 'How do you say "I am hungry"?', ['我饿了', '我渴了', '我累了', '我要水'], '我饿了'),
  mc('lesson-4-4', 'How do you say "I am thirsty"?', ['我渴了', '我饿了', '我累了', '我要水'], '我渴了'),
  mc('lesson-4-4', 'How do you say "I would like to order"?', ['我要点菜', '我要结账', '我要水', '我要茶'], '我要点菜'),
  mc('lesson-4-4', 'How do you say "Check please"?', ['请结账', '请点菜', '请坐', '请进'], '请结账'),
  mc('lesson-4-4', 'What does "账单" mean?', ['Bill', 'Menu', 'Waiter', 'Food'], 'Bill'),
  mc('lesson-4-4', 'What does "我饿了" mean?', ['I am hungry', 'I am thirsty', 'I am tired', 'I want water'], 'I am hungry'),
  mc('lesson-4-4', 'What does "我要点菜" mean?', ["I'd like to order", 'The bill please', 'I want water', 'I want tea'], "I'd like to order"),
  tf('lesson-4-4', '"菜单" means "menu"', 'true'),
  tf('lesson-4-4', '"我饿了" means "I am thirsty"', 'false'),
  tf('lesson-4-4', '"请结账" means "Check please"', 'true'),
  fb('lesson-4-4', 'Complete: "cài ___" (菜单) = menu', 'dān'),
  fb('lesson-4-4', 'Complete: "zhàng ___" (账单) = bill', 'dān'),
  li('lesson-4-4', '菜单', 'Menu'),
  li('lesson-4-4', '服务员', 'Waiter'),
  wo('lesson-4-4', '我饿了', 'I am hungry'),
  wo('lesson-4-4', '请结账', 'Check please'),
);

// lesson 4-5 Taste & Flavor
EX.push(
  mc('lesson-4-5', 'How do you say "sweet"?', ['甜', '咸', '辣', '酸'], '甜'),
  mc('lesson-4-5', 'How do you say "salty"?', ['咸', '甜', '辣', '苦'], '咸'),
  mc('lesson-4-5', 'How do you say "spicy"?', ['辣', '甜', '咸', '酸'], '辣'),
  mc('lesson-4-5', 'How do you say "sour"?', ['酸', '甜', '苦', '辣'], '酸'),
  mc('lesson-4-5', 'How do you say "bitter"?', ['苦', '酸', '甜', '咸'], '苦'),
  mc('lesson-4-5', 'How do you say "delicious"?', ['好吃', '好喝', '好看', '好听'], '好吃'),
  mc('lesson-4-5', 'How do you say "yummy drink"?', ['好喝', '好吃', '好看', '好听'], '好喝'),
  mc('lesson-4-5', 'What does "甜" mean?', ['Sweet', 'Salty', 'Spicy', 'Sour'], 'Sweet'),
  mc('lesson-4-5', 'What does "辣" mean?', ['Spicy', 'Sweet', 'Salty', 'Bitter'], 'Spicy'),
  mc('lesson-4-5', 'What does "好吃" mean?', ['Delicious (food)', 'Delicious (drink)', 'Pretty', 'Nice to hear'], 'Delicious (food)'),
  tf('lesson-4-5', '"甜" means "salty"', 'false'),
  tf('lesson-4-5', '"辣" means "spicy"', 'true'),
  tf('lesson-4-5', '"好吃" means "delicious"', 'true'),
  fb('lesson-4-5', 'Complete: "hǎo ___" (好吃) = delicious food', 'chī'),
  fb('lesson-4-5', 'Complete: "hǎo ___" (好喝) = delicious drink', 'hē'),
  li('lesson-4-5', '好吃', 'Delicious'),
  li('lesson-4-5', '甜', 'Sweet'),
  wo('lesson-4-5', '好吃', 'Delicious'),
  wo('lesson-4-5', '我饿了', 'I am hungry'),
);

// lesson 4-6 Review
EX.push(
  mc('lesson-4-6', 'How do you say "rice"?', ['米饭', '面条', '面包', '肉'], '米饭'),
  mc('lesson-4-6', 'How do you say "water"?', ['水', '茶', '咖啡', '果汁'], '水'),
  mc('lesson-4-6', 'How do you say "apple"?', ['苹果', '香蕉', '橘子', '葡萄'], '苹果'),
  mc('lesson-4-6', 'How do you say "spicy"?', ['辣', '甜', '咸', '酸'], '辣'),
  mc('lesson-4-6', 'What does "菜单" mean?', ['Menu', 'Bill', 'Waiter', 'Food'], 'Menu'),
  mc('lesson-4-6', 'What does "我饿了" mean?', ['I am hungry', 'I am thirsty', 'I am full', 'I am tired'], 'I am hungry'),
  mc('lesson-4-6', 'What does "好吃" mean?', ['Delicious (food)', 'Delicious (drink)', 'Sweet', 'Spicy'], 'Delicious (food)'),
  mc('lesson-4-6', 'What does "茶" mean?', ['Tea', 'Water', 'Coffee', 'Milk'], 'Tea'),
  mc('lesson-4-6', 'What does "水果" mean?', ['Fruit', 'Vegetable', 'Meat', 'Fish'], 'Fruit'),
  mc('lesson-4-6', 'How do you say "Check please"?', ['请结账', '我要点菜', '我饿了', '我要水'], '请结账'),
  tf('lesson-4-6', '"米饭" means "noodles"', 'false'),
  tf('lesson-4-6', '"苹果" means "apple"', 'true'),
  tf('lesson-4-6', '"辣" means "spicy"', 'true'),
  fb('lesson-4-6', 'Complete: "miàn ___" (面条) = noodles', 'tiáo'),
  fb('lesson-4-6', 'Complete: "kā ___" (咖啡) = coffee', 'fēi'),
  li('lesson-4-6', '面条', 'Noodles'),
  li('lesson-4-6', '咖啡', 'Coffee'),
  wo('lesson-4-6', '米饭', 'Rice'),
  wo('lesson-4-6', '我要点菜', "I'd like to order"),
);

(async () => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // Ensure unit exists
    await conn.query(
      `INSERT INTO units (id, course_id, title, description, order_number)
       VALUES ('chinese-unit-4', 'chinese-basics', 'Food & Drinks',
               'Learn food, drinks, fruits, and restaurant phrases', 4)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title), description = VALUES(description),
         order_number = VALUES(order_number)`
    );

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
    console.log(`✅ Unit 4 seeded: ${LESSONS.length} lessons, ${EX.length} exercises`);
  } catch (err) {
    await conn.rollback();
    console.error('❌ Seed failed:', err);
    process.exit(1);
  } finally {
    conn.release();
    process.exit(0);
  }
})();
