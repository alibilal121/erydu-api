#!/usr/bin/env node
/**
 * Arabic titles and unit descriptions for the Chinese (HSK1) course. Without them the API answers in English
 * even when the app asks for Arabic (title_ar / description_ar are empty).
 *
 *   node scripts/add-i18n-hsk1-titles.js           dry run (default)
 *   node scripts/add-i18n-hsk1-titles.js --apply   fills ONLY empty title_ar / description_ar (never overwrites)
 *
 * Grammar notes keep the Chinese characters as they are; only the explanation is Arabic.
 * Never run --apply against production without the owner's go and a fresh backup.
 */
const UNITS = {
  'hsk1-u01': ['التحيات والمجاملات', 'مرحبًا، شكرًا، آسف — وأولى أسئلتك. القواعد: 吗 تحوّل الجملة الخبرية إلى سؤال بنعم أو لا؛ 呢 تعني «وأنت؟»'],
  'hsk1-u02': ['الناس والأسماء', 'أنا، أنت، هو، هي — وما اسمك؟ القواعد: 是 تربط اسمين؛ 的 تدل على الملكية؛ 什么 و谁 تبقيان في مكان الإجابة'],
  'hsk1-u03': ['المدرسة والأصدقاء', 'المعلمون وزملاء الصف ودراسة اللغة الصينية. القواعد: الفعل ثم المفعول: 学习汉语 (يدرس الصينية)'],
  'hsk1-u04': ['الأرقام والعمر', 'عُدّ حتى عشرة، واسأل كم العدد، وقل عمرك. القواعد: عدد + وحدة عدّ + اسم: 三个人؛ 几 للأعداد الصغيرة و多少 لأي عدد'],
  'hsk1-u05': ['العائلة والبيت', 'أفراد العائلة والحيوانات الأليفة وأشياء البيت. القواعد: 有 و没有 للملكية؛ 都 تعني «كلهم»؛ 和 تربط الأسماء فقط'],
  'hsk1-u06': ['الوقت والتواريخ', 'الأيام والتواريخ وقول الساعة. القواعد: كلمات الوقت قبل الفعل: 我今天去 (أذهب اليوم)'],
  'hsk1-u07': ['الطعام والتسوق', 'الأكل والشرب وشراء الأشياء. القواعد: 多少钱؟ تسأل عن السعر؛ 本 هي وحدة عدّ الكتب'],
  'hsk1-u08': ['الأماكن والمواضع', 'أين الأشياء: هنا، هناك، أمام، خلف. القواعد: 在 + مكان تقول أين الشيء: 我在学校'],
  'hsk1-u09': ['التنقل والحياة اليومية', 'الذهاب إلى الأماكن والمواصلات والأفعال اليومية. القواعد: 坐 + وسيلة النقل لكيفية السفر؛ 去 و来 و回 للاتجاه'],
  'hsk1-u10': ['الوصف والطقس', 'كبير، صغير، حار، بارد — وكيف الطقس؟ القواعد: 很 + صفة (很大)؛ 太…了 بمعنى «أكثر من اللازم»'],
  'hsk1-u11': ['الحب والرغبة والقدرة', 'الحب، الإعجاب، الرغبة، القدرة — وكيف نسأل. القواعد: 会 (مهارة متعلَّمة) مقابل 能 (قادر)؛ 了 تدل على فعل تم'],
};

const LESSONS = {
  'hsk1-u01-l1': 'مرحبًا ومع السلامة', 'hsk1-u01-l2': 'شكرًا وآسف', 'hsk1-u01-l3': 'أسئلة و«لا»',
  'hsk1-u02-l1': 'أنا وأنت وهو وهي', 'hsk1-u02-l2': 'ما اسمك؟', 'hsk1-u02-l3': 'من ذاك؟',
  'hsk1-u03-l1': 'في المدرسة', 'hsk1-u03-l2': 'الأصدقاء', 'hsk1-u03-l3': 'القراءة والكتابة',
  'hsk1-u04-l1': 'من واحد إلى خمسة', 'hsk1-u04-l2': 'من ستة إلى عشرة', 'hsk1-u04-l3': 'كم العدد وكم العمر',
  'hsk1-u05-l1': 'عائلتي', 'hsk1-u05-l2': 'البيت والحيوانات الأليفة', 'hsk1-u05-l3': 'أشياء في البيت',
  'hsk1-u06-l1': 'اليوم والغد', 'hsk1-u06-l2': 'التواريخ', 'hsk1-u06-l3': 'قول الساعة',
  'hsk1-u07-l1': 'أكل وشرب', 'hsk1-u07-l2': 'فواكه ومطاعم', 'hsk1-u07-l3': 'التسوق',
  'hsk1-u08-l1': 'هذا وذاك وأيّ', 'hsk1-u08-l2': 'أين هو؟', 'hsk1-u08-l3': 'في أرجاء المدينة',
  'hsk1-u09-l1': 'الذهاب والمجيء', 'hsk1-u09-l2': 'المواصلات', 'hsk1-u09-l3': 'أفعال يومية', 'hsk1-u09-l4': 'العمل والأفلام',
  'hsk1-u10-l1': 'كبير وصغير', 'hsk1-u10-l2': 'الطقس', 'hsk1-u10-l3': 'المشاعر والمظهر',
  'hsk1-u11-l1': 'الحب والإعجاب', 'hsk1-u11-l2': 'يستطيع وقادر',
};

// Every unit has a checkpoint lesson: "<unit title> - review".
for (const [uid, [title]] of Object.entries(UNITS)) LESSONS[`${uid}-cp`] = `${title} — مراجعة`;
const CHECKPOINT_DESC_AR = 'مراجعة شاملة للوحدة';

async function main() {
  const apply = process.argv.includes('--apply');
  const db = require('../config/database');
  let changes = 0;
  const say = (m) => console.log(m);

  for (const [id, [title, desc]] of Object.entries(UNITS)) {
    const [rows] = await db.query('SELECT title_ar, description_ar FROM units WHERE id = ?', [id]);
    if (!rows.length) { say(`  unit ${id}: not in the database (skipped)`); continue; }
    const needT = !rows[0].title_ar, needD = !rows[0].description_ar;
    if (needT || needD) { changes++; say(`  unit ${id}: ${needT ? 'title ' : ''}${needD ? 'description ' : ''}-> ${title}`); }
    if (apply && (needT || needD)) {
      await db.query('UPDATE units SET title_ar = COALESCE(NULLIF(title_ar, ""), ?), description_ar = COALESCE(NULLIF(description_ar, ""), ?) WHERE id = ?', [title, desc, id]);
    }
  }
  for (const [id, title] of Object.entries(LESSONS)) {
    const [rows] = await db.query('SELECT title_ar, description_ar, type FROM lessons WHERE id = ?', [id]);
    if (!rows.length) { say(`  lesson ${id}: not in the database (skipped)`); continue; }
    const isCp = id.endsWith('-cp');
    const needT = !rows[0].title_ar, needD = isCp && !rows[0].description_ar;
    if (needT || needD) { changes++; say(`  lesson ${id}: -> ${title}`); }
    if (apply && (needT || needD)) {
      await db.query('UPDATE lessons SET title_ar = COALESCE(NULLIF(title_ar, ""), ?), description_ar = COALESCE(NULLIF(description_ar, ""), ?) WHERE id = ?',
        [title, isCp ? CHECKPOINT_DESC_AR : null, id]);
    }
  }
  say(`${changes} row(s) ${apply ? 'updated' : 'would be updated'} (only empty Arabic fields are filled).`);
  if (!apply) say('Dry run - nothing written. Re-run with --apply.');
}

module.exports = { UNITS, LESSONS };

if (require.main === module) {
  main().then(() => process.exit(0)).catch((e) => { console.error(e.message); process.exit(1); });
}
