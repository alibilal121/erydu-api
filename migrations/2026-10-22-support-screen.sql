-- Support screen: logo, links, FAQ and the AI helper, all editable in the admin panel. Safe to run twice.
CREATE TABLE IF NOT EXISTS support_screen (
  id TINYINT NOT NULL DEFAULT 1,
  app_name VARCHAR(80) NOT NULL DEFAULT 'Erydu',
  tagline_en VARCHAR(200) NULL,
  tagline_ar VARCHAR(200) NULL,
  logo_url VARCHAR(500) NULL,
  website_url VARCHAR(300) NULL,
  telegram_url VARCHAR(300) NULL,
  instagram_url VARCHAR(300) NULL,
  facebook_url VARCHAR(300) NULL,
  address_en VARCHAR(300) NULL,
  address_ar VARCHAR(300) NULL,
  faq_json MEDIUMTEXT NULL,
  bot_enabled TINYINT(1) NOT NULL DEFAULT 0,
  bot_name VARCHAR(60) NOT NULL DEFAULT 'Erydu Assistant',
  bot_instructions TEXT NULL,
  bot_daily_limit SMALLINT NOT NULL DEFAULT 20,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO support_screen (id, tagline_en, tagline_ar, faq_json, bot_instructions) VALUES (1,
  'Learn languages. Study at school. All in one place.',
  'تعلّم اللغات. ادرس مدرستك. كل شيء في مكان واحد.',
  '[{"q_en":"How do I reset my password?","a_en":"On the sign-in page tap Forgot password and follow the email we send you.","q_ar":"كيف أستعيد كلمة المرور؟","a_ar":"في صفحة تسجيل الدخول اضغط نسيت كلمة المرور واتبع الرسالة التي نرسلها لك."},{"q_en":"How do I get Erydu Pro?","a_en":"Open Go Pro in the menu and choose the yearly plan.","q_ar":"كيف أحصل على إيريدو برو؟","a_ar":"افتح اشترك في برو من القائمة واختر الخطة السنوية."}]',
  'Be short, kind and clear. Answer only about Erydu: lessons, courses, Pro, account, payments and how to use the app. If you are not sure, or the person is upset or asks for a human, tell them to press "Chat with our team".');

CREATE TABLE IF NOT EXISTS support_bot_log (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NULL,
  source ENUM('ai','faq','none') NOT NULL DEFAULT 'ai',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_bot_user_day (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
