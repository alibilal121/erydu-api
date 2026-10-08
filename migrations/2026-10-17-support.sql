-- Learner <-> Erydu support chat. One shared "Erydu Support" account answers; the chat itself is the normal chat. Safe to run twice.
CREATE TABLE IF NOT EXISTS support_settings (
  id TINYINT NOT NULL DEFAULT 1,
  is_enabled TINYINT(1) NOT NULL DEFAULT 0,
  support_user_id INT NULL,
  email VARCHAR(190) NOT NULL DEFAULT 'support@erydu.com',
  phone VARCHAR(40) NULL,
  whatsapp_number VARCHAR(32) NULL,
  hours_en VARCHAR(200) NULL,
  hours_ar VARCHAR(200) NULL,
  welcome_en TEXT NULL,
  welcome_ar TEXT NULL,
  notify_email TINYINT(1) NOT NULL DEFAULT 1,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO support_settings (id, welcome_en, welcome_ar, hours_en, hours_ar)
VALUES (1,
  'Hello! Write your question here and our team will reply as soon as possible.',
  'مرحبًا! اكتب سؤالك هنا وسيرد عليك فريقنا في أقرب وقت.',
  'Every day, 9:00 to 21:00 (Baghdad time)',
  'كل يوم من 9 صباحًا إلى 9 مساءً (بتوقيت بغداد)');

CREATE TABLE IF NOT EXISTS support_threads (
  user_id INT NOT NULL,
  conversation_id INT NOT NULL,
  status ENUM('open','resolved') NOT NULL DEFAULT 'open',
  last_user_message_at DATETIME NULL,
  last_staff_reply_at DATETIME NULL,
  last_notified_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  UNIQUE KEY uq_support_conv (conversation_id),
  KEY idx_support_status (status, last_user_message_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
