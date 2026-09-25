require('dotenv').config();
const db = require('./config/database');

const SEED = [
  {
    slug: 'privacy',
    title_en: 'Privacy Policy',
    title_ar: 'سياسة الخصوصية',
    category: 'legal',
    status: 'published',
    show_in_footer: 1,
    sort_order: 10,
    body_en: `# Privacy Policy

**Last updated: September 2026**

Welcome to Daybook ("we", "us"). This Privacy Policy explains how we collect, use, and protect your information when you use our platform at **erydu.com**.

## 1. What we collect

- **Account data** — your email, display name, and password (stored as a hash).
- **Learning data** — courses, lessons, exercises you complete, plus progress and answers.
- **Usage data** — device type, browser, IP address, pages visited.
- **Communication data** — messages you send through internal chat.

## 2. How we use it

- Deliver content and features you request.
- Track progress across lessons and courses.
- Improve the platform based on real usage.
- Prevent abuse, fraud, and unauthorized access.
- Send transactional emails. **We do not sell your data.**

## 3. Who can see it

Only you and people you interact with (accepted friends, teachers overseeing your class). Staff may access data to fix bugs, respond to support, or comply with the law.

## 4. Cookies

A small number of cookies remember your login, language, and theme. No advertising cookies.

## 5. Your rights

Request a copy of your data, correct inaccurate info, delete your account — we remove personal data within 30 days.

## 6. Security

HTTPS in transit, industry-standard encryption at rest, hashed passwords, audited access.

## 7. Children

Intended for students under supervision of schools and guardians.

## 8. Changes

Material changes announced on the platform.

## 9. Contact

**support@erydu.com**`,
    body_ar: `# سياسة الخصوصية

**آخر تحديث: سبتمبر ٢٠٢٦**

مرحباً بك في ديبوك. تشرح هذه السياسة كيف نجمع معلوماتك ونستخدمها ونحميها عند استخدامك منصتنا على **erydu.com**.

## ١. ما نجمعه

- **بيانات الحساب** — بريدك الإلكتروني واسمك وكلمة المرور (مشفَّرة).
- **بيانات التعلّم** — الدورات والدروس والتمارين التي تُكملها وتقدمك وإجاباتك.
- **بيانات الاستخدام** — نوع الجهاز، المتصفح، عنوان IP، الصفحات.
- **بيانات التواصل** — الرسائل التي ترسلها عبر الدردشة.

## ٢. كيف نستخدمها

- تقديم المحتوى والميزات التي تطلبها.
- متابعة تقدمك.
- تحسين المنصة.
- منع إساءة الاستخدام والاحتيال.
- إرسال رسائل المعاملات. **لا نبيع بياناتك.**

## ٣. من يمكنه رؤيتها

أنت والأشخاص الذين تتفاعل معهم فقط. قد يصل الموظفون للبيانات لإصلاح الأخطاء أو الدعم أو الامتثال للقانون.

## ٤. الكوكيز

عدد قليل لتذكّر تسجيل الدخول واللغة والسمة. بدون كوكيز إعلانية.

## ٥. حقوقك

اطلب نسخة، صحّح معلوماتك، احذف حسابك — نحذف البيانات خلال ٣٠ يوماً.

## ٦. الأمان

HTTPS أثناء النقل، تشفير معياري، كلمات مرور مشفَّرة، وصول مُدقَّق.

## ٧. الأطفال

للطلاب بإشراف المدارس وأولياء الأمور.

## ٨. التغييرات

تُعلَن التغييرات الجوهرية على المنصة.

## ٩. التواصل

**support@erydu.com**`,
  },
  {
    slug: 'terms',
    title_en: 'Terms of Service',
    title_ar: 'شروط الاستخدام',
    category: 'legal',
    status: 'published',
    show_in_footer: 1,
    sort_order: 20,
    body_en: `# Terms of Service

**Last updated: September 2026**

By creating a Daybook account you agree to these terms.

## 1. Your account

You are responsible for your password. Do not share it. If compromised, change it immediately.

## 2. Acceptable use

Do **not**:
- Impersonate others or create fake accounts.
- Upload illegal, hateful, or harmful content.
- Break, overload, or reverse-engineer the platform.
- Scrape data or spam other users.
- Bypass paywalls or access controls.

## 3. Your content

You keep ownership of what you create. You grant us a limited license to store and display it back to you and the people you share it with.

## 4. Our content

Lessons, videos, illustrations, and code belong to us or our licensors. Personal learning use only. Do not redistribute or resell.

## 5. Payments

Billed as described at purchase. Refunds per the purchase confirmation.

## 6. Availability

We aim for high uptime but may pause for maintenance.

## 7. Termination

We may suspend accounts that break these terms. You may close yours anytime.

## 8. Disclaimers

Provided "as is". Not responsible for decisions based on the content, or for indirect damages.

## 9. Changes

Continued use after an update means acceptance.

## 10. Contact

**support@erydu.com**`,
    body_ar: `# شروط الاستخدام

**آخر تحديث: سبتمبر ٢٠٢٦**

بإنشائك حساباً على ديبوك فإنك توافق على هذه الشروط.

## ١. حسابك

أنت مسؤول عن كلمة المرور. لا تشاركها. إذا شككت في الاختراق، غيّرها فوراً.

## ٢. الاستخدام المقبول

**ممنوع**:
- انتحال شخصية الآخرين.
- رفع محتوى غير قانوني أو ضار.
- إتلاف المنصة أو إثقالها أو الهندسة العكسية.
- جمع البيانات أو الإزعاج.
- تجاوز جدران الدفع.

## ٣. محتواك

تحتفظ بملكيته. وتمنحنا ترخيصاً محدوداً لعرضه.

## ٤. محتوانا

الدروس والفيديوهات والشيفرة ملكنا أو لمرخِّصينا. للتعلّم الشخصي فقط.

## ٥. الدفع

وفق ما هو موضَّح عند الشراء.

## ٦. التوفّر

نسعى لتوفّر عالٍ لكن قد نوقف للصيانة.

## ٧. الإنهاء

يحق لنا تعليق الحسابات المخالفة.

## ٨. إخلاء المسؤولية

"كما هي". لا مسؤولية عن القرارات أو الأضرار غير المباشرة.

## ٩. التغييرات

الاستمرار يعني القبول.

## ١٠. التواصل

**support@erydu.com**`,
  },
  {
    slug: 'cookies',
    title_en: 'Cookie Policy',
    title_ar: 'سياسة الكوكيز',
    category: 'legal',
    status: 'published',
    show_in_footer: 1,
    sort_order: 30,
    body_en: `# Cookie Policy

**Last updated: September 2026**

A small number of cookies keep Daybook working smoothly.

## Essential

- **Session token** — remembers you are logged in.
- **Language** — remembers your interface language.
- **Theme** — remembers light/dark/system.

Required to function. Cannot be turned off.

## Analytics

Lightweight analytics count page views and errors. Data is aggregated and anonymous.

## Third parties

No advertising or tracking scripts.

## Managing cookies

Clear from browser settings anytime. You'll need to sign in again afterward.`,
    body_ar: `# سياسة الكوكيز

**آخر تحديث: سبتمبر ٢٠٢٦**

عدد قليل من الكوكيز للحفاظ على عمل ديبوك بسلاسة.

## الأساسية

- **رمز الجلسة** — يتذكر تسجيل الدخول.
- **اللغة** — يتذكر لغة الواجهة.
- **السمة** — يتذكر الفاتح/الداكن/النظام.

ضرورية ولا يمكن تعطيلها.

## التحليلات

تحليلات خفيفة لعدّ المشاهدات والأخطاء. بيانات مجمَّعة ومجهولة.

## الأطراف الثالثة

لا سكربتات إعلانية أو تتبُّع.

## الإدارة

امسح من إعدادات المتصفح في أي وقت. ستحتاج لتسجيل الدخول مجدداً.`,
  },
];

(async () => {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS content_pages (
        id             INT AUTO_INCREMENT PRIMARY KEY,
        slug           VARCHAR(128) NOT NULL UNIQUE,
        title_en       VARCHAR(255) NOT NULL,
        title_ar       VARCHAR(255) NULL,
        body_en        LONGTEXT     NULL,
        body_ar        LONGTEXT     NULL,
        category       VARCHAR(32)  NOT NULL DEFAULT 'legal',
        status         ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
        show_in_footer TINYINT(1)   NOT NULL DEFAULT 0,
        sort_order     INT          NOT NULL DEFAULT 0,
        created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_status_category (status, category),
        INDEX idx_footer (show_in_footer, sort_order)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('  ✓ table content_pages ready');

    for (const p of SEED) {
      await db.query(`
        INSERT INTO content_pages
          (slug, title_en, title_ar, body_en, body_ar, category, status, show_in_footer, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          title_en  = VALUES(title_en),
          title_ar  = VALUES(title_ar),
          category  = VALUES(category),
          show_in_footer = VALUES(show_in_footer),
          sort_order = VALUES(sort_order)
      `, [p.slug, p.title_en, p.title_ar, p.body_en, p.body_ar,
          p.category, p.status, p.show_in_footer, p.sort_order]);
      console.log(`  ✓ seeded: ${p.slug}`);
    }

    const [rows] = await db.query(`
      SELECT id, slug, category, status, show_in_footer, sort_order,
             LENGTH(body_en) AS en, LENGTH(body_ar) AS ar
      FROM content_pages ORDER BY category, sort_order, slug
    `);
    console.log('');
    console.log('  ── Current content_pages ──');
    rows.forEach(r => console.log(
      '   ', String(r.id).padStart(3),
      '|', r.slug.padEnd(12),
      '|', r.category.padEnd(8),
      '|', r.status.padEnd(10),
      '| footer:', r.show_in_footer,
      '| EN:', String(r.en || 0).padStart(5),
      '| AR:', String(r.ar || 0).padStart(5)
    ));

  } catch (e) {
    console.log('  ERR:', e.message);
  }
  process.exit(0);
})();
