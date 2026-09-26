// scripts/data/hsk1.js
// ─────────────────────────────────────────────────────────────
// HSK 2.0 Level 1 — the published 150-word list, grouped into
// topic units for the chinese-basics restructure (HSK1 pilot).
//
// CANONICAL is the official word set, taken verbatim from
// github.com/drkameleon/complete-hsk-vocabulary
//   wordlists/exclusive/old/1.json  (150 entries)
// seed-hsk1.js asserts that UNITS covers exactly this set, once each.
// Pinyin/meanings are hand-written (the source's first "form" often
// picks a rare reading, e.g. 都 Dū, 听 yǐn).
// ─────────────────────────────────────────────────────────────

const CANONICAL = [
  '爱','八','爸爸','杯子','北京','本','不','不客气','菜','茶','吃','出租车','打电话','大','的',
  '点','电脑','电视','电影','东西','都','读','对不起','多','多少','儿子','二','饭馆','飞机','分钟',
  '高兴','个','工作','狗','汉语','好','喝','和','很','后面','回','会','火车站','几','家',
  '叫','今天','九','开','看','看见','块','来','老师','了','冷','里','零','六','妈妈',
  '吗','买','猫','没','没关系','米饭','名字','明天','哪','那','呢','能','你','年','女儿',
  '朋友','漂亮','苹果','七','前面','钱','请','去','热','人','认识','日','三','商店','上',
  '上午','少','什么','十','时候','是','书','谁','水','水果','睡觉','说话','四','岁','他',
  '她','太','天气','听','同学','喂','我','我们','五','喜欢','下','下午','下雨','先生','现在',
  '想','小','小姐','些','写','谢谢','星期','学生','学习','学校','一','衣服','医生','医院','椅子',
  '有','月','再见','在','怎么','怎么样','这','中国','中午','住','桌子','字','昨天','坐','做',
];

// word → [pinyin, English]
const W = {
  '你': ['nǐ', 'you'], '好': ['hǎo', 'good; well'], '再见': ['zàijiàn', 'goodbye'],
  '谢谢': ['xièxie', 'thank you'], '不客气': ['bú kèqi', "you're welcome"],
  '对不起': ['duìbuqǐ', 'sorry'], '没关系': ['méi guānxi', "it doesn't matter"],
  '请': ['qǐng', 'please; to invite'], '喂': ['wéi', 'hello (on the phone)'],
  '吗': ['ma', '(yes/no question particle)'], '呢': ['ne', '(question particle: and you?)'],
  '不': ['bù', 'not; no'],

  '我': ['wǒ', 'I; me'], '我们': ['wǒmen', 'we; us'], '他': ['tā', 'he; him'],
  '她': ['tā', 'she; her'], '人': ['rén', 'person; people'], '是': ['shì', 'to be'],
  '的': ['de', "(possessive particle) 's"], '叫': ['jiào', 'to be called'],
  '什么': ['shénme', 'what'], '名字': ['míngzi', 'name'], '谁': ['shéi', 'who'],
  '先生': ['xiānsheng', 'Mr.; sir'], '小姐': ['xiǎojiě', 'Miss; young lady'],

  '老师': ['lǎoshī', 'teacher'], '学生': ['xuésheng', 'student'], '同学': ['tóngxué', 'classmate'],
  '朋友': ['péngyou', 'friend'], '认识': ['rènshi', 'to know (someone)'],
  '学校': ['xuéxiào', 'school'], '学习': ['xuéxí', 'to study'], '汉语': ['Hànyǔ', 'Chinese (language)'],
  '字': ['zì', 'character; word'], '写': ['xiě', 'to write'], '读': ['dú', 'to read'],
  '书': ['shū', 'book'], '中国': ['Zhōngguó', 'China'], '北京': ['Běijīng', 'Beijing'],

  '一': ['yī', 'one'], '二': ['èr', 'two'], '三': ['sān', 'three'], '四': ['sì', 'four'],
  '五': ['wǔ', 'five'], '六': ['liù', 'six'], '七': ['qī', 'seven'], '八': ['bā', 'eight'],
  '九': ['jiǔ', 'nine'], '十': ['shí', 'ten'], '零': ['líng', 'zero'],
  '几': ['jǐ', 'how many (small numbers)'], '多少': ['duōshao', 'how many; how much'],
  '个': ['gè', '(general measure word)'], '岁': ['suì', 'years old'],

  '爸爸': ['bàba', 'dad'], '妈妈': ['māma', 'mom'], '儿子': ['érzi', 'son'], '女儿': ['nǚ\'ér', 'daughter'],
  '家': ['jiā', 'home; family'], '住': ['zhù', 'to live (somewhere)'], '有': ['yǒu', 'to have; there is'],
  '没': ['méi', 'not (have)'], '狗': ['gǒu', 'dog'], '猫': ['māo', 'cat'], '和': ['hé', 'and'],
  '都': ['dōu', 'all; both'], '桌子': ['zhuōzi', 'table; desk'], '椅子': ['yǐzi', 'chair'],
  '电脑': ['diànnǎo', 'computer'], '电视': ['diànshì', 'television'],

  '年': ['nián', 'year'], '月': ['yuè', 'month'], '日': ['rì', 'day (of the month)'],
  '星期': ['xīngqī', 'week'], '今天': ['jīntiān', 'today'], '明天': ['míngtiān', 'tomorrow'],
  '昨天': ['zuótiān', 'yesterday'], '现在': ['xiànzài', 'now'], '时候': ['shíhou', 'time; moment'],
  '点': ['diǎn', "o'clock"], '分钟': ['fēnzhōng', 'minute'], '上午': ['shàngwǔ', 'morning'],
  '中午': ['zhōngwǔ', 'noon'], '下午': ['xiàwǔ', 'afternoon'],

  '吃': ['chī', 'to eat'], '喝': ['hē', 'to drink'], '米饭': ['mǐfàn', 'cooked rice'],
  '菜': ['cài', 'dish; vegetable'], '水果': ['shuǐguǒ', 'fruit'], '苹果': ['píngguǒ', 'apple'],
  '茶': ['chá', 'tea'], '水': ['shuǐ', 'water'], '杯子': ['bēizi', 'cup; glass'],
  '饭馆': ['fànguǎn', 'restaurant'], '买': ['mǎi', 'to buy'], '钱': ['qián', 'money'],
  '块': ['kuài', 'yuan (money); piece'], '本': ['běn', '(measure word for books)'],
  '些': ['xiē', 'some'], '东西': ['dōngxi', 'thing; stuff'],

  '这': ['zhè', 'this'], '那': ['nà', 'that'], '哪': ['nǎ', 'which'], '在': ['zài', 'to be at; in'],
  '里': ['lǐ', 'inside'], '上': ['shàng', 'on; above'], '下': ['xià', 'under; below'],
  '前面': ['qiánmiàn', 'in front'], '后面': ['hòumiàn', 'behind'], '商店': ['shāngdiàn', 'shop'],
  '医院': ['yīyuàn', 'hospital'], '医生': ['yīshēng', 'doctor'],

  '去': ['qù', 'to go'], '来': ['lái', 'to come'], '回': ['huí', 'to return'], '坐': ['zuò', 'to sit; to take (transport)'],
  '开': ['kāi', 'to drive; to open'], '飞机': ['fēijī', 'airplane'], '出租车': ['chūzūchē', 'taxi'],
  '火车站': ['huǒchēzhàn', 'train station'], '睡觉': ['shuìjiào', 'to sleep'],
  '打电话': ['dǎ diànhuà', 'to make a phone call'], '看': ['kàn', 'to look; to watch'],
  '看见': ['kànjiàn', 'to see'], '听': ['tīng', 'to listen'], '说话': ['shuōhuà', 'to speak'],
  '做': ['zuò', 'to do; to make'], '工作': ['gōngzuò', 'to work; job'], '电影': ['diànyǐng', 'movie'],

  '大': ['dà', 'big'], '小': ['xiǎo', 'small'], '多': ['duō', 'many; much'], '少': ['shǎo', 'few; little'],
  '冷': ['lěng', 'cold'], '热': ['rè', 'hot'], '很': ['hěn', 'very'], '太': ['tài', 'too (much)'],
  '漂亮': ['piàoliang', 'pretty'], '高兴': ['gāoxìng', 'happy'], '天气': ['tiānqì', 'weather'],
  '下雨': ['xià yǔ', 'to rain'],

  '爱': ['ài', 'to love'], '喜欢': ['xǐhuan', 'to like'], '想': ['xiǎng', 'to want; to think'],
  '会': ['huì', 'can (learned skill)'], '能': ['néng', 'can; be able to'], '怎么': ['zěnme', 'how'],
  '怎么样': ['zěnmeyàng', 'how is it?'], '了': ['le', '(completed action particle)'],
  '衣服': ['yīfu', 'clothes'],
};

// Grammar sentences (space-separated tokens → word-order exercises).
// Each uses only words taught up to and including its unit
// (seed-hsk1.js validates this).
const UNITS = [
  { n: 1, title: 'Greetings & Courtesy', desc: 'Hello, thanks, sorry — and your first questions',
    grammar: '吗 turns a statement into a yes/no question; 呢 asks "and you?"',
    lessons: [
      { title: 'Hello & Goodbye', words: ['你', '好', '再见', '请'] },
      { title: 'Thanks & Sorry', words: ['谢谢', '不客气', '对不起', '没关系'] },
      { title: 'Questions & No', words: ['吗', '呢', '不', '喂'] },
    ],
    sentences: [
      { zh: '你 好 吗', en: 'How are you?' },
      { zh: '谢谢 你', en: 'Thank you' },
    ] },
  { n: 2, title: 'People & Names', desc: 'I, you, he, she — and what are you called?',
    grammar: '是 links two nouns; 的 marks possession; 什么/谁 stay where the answer goes',
    lessons: [
      { title: 'I, You, He, She', words: ['我', '我们', '他', '她', '人'] },
      { title: 'What Is Your Name?', words: ['是', '的', '叫', '什么', '名字'] },
      { title: 'Who Is That?', words: ['谁', '先生', '小姐'] },
    ],
    sentences: [
      { zh: '你 叫 什么 名字', en: 'What is your name?' },
      { zh: '她 是 谁', en: 'Who is she?' },
      { zh: '他 是 先生', en: 'He is Mr. …' },
    ] },
  { n: 3, title: 'School & Friends', desc: 'Teachers, classmates and studying Chinese',
    grammar: 'Verb + object order: 学习汉语 (study Chinese)',
    lessons: [
      { title: 'At School', words: ['老师', '学生', '同学', '学校'] },
      { title: 'Friends', words: ['朋友', '认识', '中国', '北京'] },
      { title: 'Reading & Writing', words: ['学习', '汉语', '字', '写', '读', '书'] },
    ],
    sentences: [
      { zh: '我 是 学生', en: 'I am a student' },
      { zh: '我 学习 汉语', en: 'I study Chinese' },
      { zh: '他 是 我 的 朋友', en: 'He is my friend' },
    ] },
  { n: 4, title: 'Numbers & Age', desc: 'Count to ten, ask how many, say your age',
    grammar: 'Number + measure word + noun: 三个人; 几 for small numbers, 多少 for any',
    lessons: [
      { title: 'One to Five', words: ['一', '二', '三', '四', '五'] },
      { title: 'Six to Ten', words: ['六', '七', '八', '九', '十', '零'] },
      { title: 'How Many & How Old', words: ['几', '多少', '个', '岁'] },
    ],
    sentences: [
      { zh: '你 几 岁', en: 'How old are you?' },
      { zh: '我 十 岁', en: 'I am ten years old' },
      { zh: '三 个 学生', en: 'Three students' },
    ] },
  { n: 5, title: 'Family & Home', desc: 'Family members, pets and things at home',
    grammar: '有 / 没有 for having; 都 means "all"; 和 joins nouns only',
    lessons: [
      { title: 'My Family', words: ['爸爸', '妈妈', '儿子', '女儿', '和'] },
      { title: 'Home & Pets', words: ['家', '住', '有', '没', '狗', '猫', '都'] },
      { title: 'Things at Home', words: ['桌子', '椅子', '电脑', '电视'] },
    ],
    sentences: [
      { zh: '我 有 一 个 儿子', en: 'I have a son' },
      { zh: '我 没 有 狗', en: "I don't have a dog" },
    ] },
  { n: 6, title: 'Time & Dates', desc: 'Days, dates and telling the time',
    grammar: 'Time words go before the verb: 我今天去 (I go today)',
    lessons: [
      { title: 'Today & Tomorrow', words: ['今天', '明天', '昨天', '现在', '时候'] },
      { title: 'Dates', words: ['年', '月', '日', '星期'] },
      { title: 'Telling the Time', words: ['点', '分钟', '上午', '中午', '下午'] },
    ],
    sentences: [
      { zh: '今天 星期 几', en: 'What day is it today?' },
      { zh: '现在 几 点', en: 'What time is it now?' },
    ] },
  { n: 7, title: 'Food & Shopping', desc: 'Eating, drinking, and buying things',
    grammar: '多少钱? asks the price; 本 is the measure word for books',
    lessons: [
      { title: 'Eat & Drink', words: ['吃', '喝', '米饭', '菜', '水', '茶'] },
      { title: 'Fruit & Restaurants', words: ['水果', '苹果', '杯子', '饭馆'] },
      { title: 'Shopping', words: ['买', '钱', '块', '本', '些', '东西'] },
    ],
    sentences: [
      { zh: '我 喝 茶', en: 'I drink tea' },
      { zh: '我 买 一 本 书', en: 'I buy a book' },
    ] },
  { n: 8, title: 'Places & Positions', desc: 'Where things are: here, there, in front, behind',
    grammar: '在 + place says where something is: 我在学校',
    lessons: [
      { title: 'This, That, Which', words: ['这', '那', '哪', '在'] },
      { title: 'Where Is It?', words: ['里', '上', '下', '前面', '后面'] },
      { title: 'Around Town', words: ['商店', '医院', '医生'] },
    ],
    sentences: [
      { zh: '我 在 学校', en: "I'm at school" },
      { zh: '猫 在 桌子 下', en: 'The cat is under the table' },
      { zh: '医院 在 哪', en: 'Where is the hospital?' },
      { zh: '这 个 多少 钱', en: 'How much is this?' },
      { zh: '爸爸 和 妈妈 都 在 家', en: 'Dad and Mom are both at home' },
    ] },
  { n: 9, title: 'Getting Around & Daily Life', desc: 'Going places, transport and everyday actions',
    grammar: '坐 + vehicle for how you travel; 去/来/回 for direction',
    lessons: [
      { title: 'Come & Go', words: ['去', '来', '回', '坐', '开'] },
      { title: 'Transport', words: ['飞机', '出租车', '火车站'] },
      { title: 'Everyday Actions', words: ['睡觉', '打电话', '看', '看见', '听', '说话'] },
      { title: 'Work & Movies', words: ['做', '工作', '电影'] },
    ],
    sentences: [
      { zh: '我 坐 出租车 去', en: "I'm going by taxi" },
      { zh: '我 去 看 电影', en: "I'm going to watch a movie" },
      { zh: '他 在 打电话', en: 'He is making a phone call' },
      { zh: '我 明天 上午 去', en: "I'm going tomorrow morning" },
    ] },
  { n: 10, title: 'Describing & Weather', desc: 'Big, small, hot, cold — and how is the weather?',
    grammar: '很 + adjective (很大); 太…了 for "too …"',
    lessons: [
      { title: 'Big & Small', words: ['大', '小', '多', '少', '很'] },
      { title: 'Weather', words: ['冷', '热', '天气', '下雨', '太'] },
      { title: 'Feelings & Looks', words: ['漂亮', '高兴'] },
    ],
    sentences: [
      { zh: '今天 很 冷', en: "It's cold today" },
      { zh: '她 很 漂亮', en: 'She is pretty' },
      { zh: '认识 你 很 高兴', en: 'Nice to meet you' },
    ] },
  { n: 11, title: 'Likes, Wants & Abilities', desc: 'Love, like, want, can — and asking how',
    grammar: '会 (learned skill) vs 能 (able to); 了 marks a completed action',
    lessons: [
      { title: 'Love & Like', words: ['爱', '喜欢', '想', '衣服'] },
      { title: 'Can & Able', words: ['会', '能', '怎么', '怎么样', '了'] },
    ],
    sentences: [
      { zh: '我 喜欢 喝 茶', en: 'I like drinking tea' },
      { zh: '我 会 写 字', en: 'I can write characters' },
      { zh: '明天 会 下雨', en: 'It will rain tomorrow' },
      { zh: '你 想 买 什么', en: 'What do you want to buy?' },
      { zh: '天气 怎么样', en: "How's the weather?" },
      { zh: '我 吃 了 米饭', en: 'I ate rice' },
    ] },
];

// Old chinese-basics lesson → HSK1 lessons that cover the same words.
// Used only to carry learners' completed-lesson credit across the
// restructure; checkpoints are never granted by mapping.
const OLD_LESSON_MAP = {
  'lesson-1-1': ['hsk1-u01-l1', 'hsk1-u01-l2'],   // Greetings
  'lesson-1-2': ['hsk1-u02-l1', 'hsk1-u02-l2'],   // Introductions
  'lesson-1-3': ['hsk1-u04-l1', 'hsk1-u04-l2'],   // Numbers 1–10
  'lesson-1-4': ['hsk1-u05-l1'],                  // Family
  'lesson-1-5': ['hsk1-u01-l3'],                  // Yes / No
  'lesson-2-3': ['hsk1-u07-l3'],                  // Money & Shopping
  'lesson-2-4': ['hsk1-u06-l3'],                  // Telling Time
  'lesson-2-5': ['hsk1-u06-l2'],                  // Days of the Week
  'lesson-3-4': ['hsk1-u03-l1'],                  // Relationships (friend, teacher, student)
  'lesson-3-5': ['hsk1-u04-l3'],                  // Age & Birthday
  'lesson-4-1': ['hsk1-u07-l1'],                  // Basic Foods
  'lesson-4-2': ['hsk1-u07-l1'],                  // Drinks
  'lesson-4-3': ['hsk1-u07-l2'],                  // Fruits
  'lesson-4-4': ['hsk1-u07-l2'],                  // At a Restaurant
};

module.exports = { CANONICAL, W, UNITS, OLD_LESSON_MAP };
