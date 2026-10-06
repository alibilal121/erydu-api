-- Radio: multi-language starter content + fields the player needs.
-- Safe to run twice: columns are added only if missing, rows use fixed ids with
-- ON DUPLICATE KEY UPDATE (audio_url is never overwritten, so recordings added
-- later are kept). Text only: no recordings are included; the player shows
-- "recording not available yet" and the learner reads the text.
-- Undo: UPDATE radio_episodes SET is_published = 0 WHERE id REGEXP '^radio-(ar|en|fr|de|es|tr|ja|ko)-[12]$';

SET @s = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE radio_lines ADD COLUMN translation_ar TEXT NULL', 'SELECT 1')
          FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'radio_lines' AND column_name = 'translation_ar');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = (SELECT IF(COUNT(*) = 0, 'ALTER TABLE radio_lines ADD COLUMN transliteration VARCHAR(500) NULL', 'SELECT 1')
          FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'radio_lines' AND column_name = 'transliteration');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

INSERT INTO radio_episodes (id, course_id, title, title_ar, description, description_ar, duration_seconds, difficulty, xp_reward, order_number, is_published) VALUES ('radio-ar-1', 'arabic-foundations', 'Meeting a Friend', 'لقاء صديق', 'Greet a friend and introduce yourself.', 'حيِّ صديقًا وعرّف بنفسك.', 40, 1, 25, 1, 1) ON DUPLICATE KEY UPDATE title=VALUES(title), title_ar=VALUES(title_ar), description=VALUES(description), description_ar=VALUES(description_ar), order_number=VALUES(order_number);
INSERT INTO radio_lines (id, episode_id, speaker, speaker_avatar, text, translation, translation_ar, transliteration, order_number) VALUES
  ('rl-ar-1-1', 'radio-ar-1', 'Ahmad', '👨', 'السَّلَامُ عَلَيْكُمْ!', 'Peace be upon you! (Hello!)', NULL, NULL, 1),
  ('rl-ar-1-2', 'radio-ar-1', 'Lina', '👩', 'وَعَلَيْكُمُ السَّلَامُ! كَيْفَ حَالُكَ؟', 'And peace be upon you! How are you?', NULL, NULL, 2),
  ('rl-ar-1-3', 'radio-ar-1', 'Ahmad', '👨', 'أَنَا بِخَيْرٍ، شُكْرًا. وَأَنْتِ؟', 'I am fine, thank you. And you?', NULL, NULL, 3),
  ('rl-ar-1-4', 'radio-ar-1', 'Lina', '👩', 'أَنَا بِخَيْرٍ أَيْضًا. اِسْمِي لِينَا.', 'I am fine too. My name is Lina.', NULL, NULL, 4),
  ('rl-ar-1-5', 'radio-ar-1', 'Ahmad', '👨', 'تَشَرَّفْنَا يَا لِينَا!', 'Pleased to meet you, Lina!', NULL, NULL, 5)
ON DUPLICATE KEY UPDATE speaker=VALUES(speaker), speaker_avatar=VALUES(speaker_avatar), text=VALUES(text), translation=VALUES(translation), translation_ar=VALUES(translation_ar), transliteration=VALUES(transliteration), order_number=VALUES(order_number);

INSERT INTO radio_episodes (id, course_id, title, title_ar, description, description_ar, duration_seconds, difficulty, xp_reward, order_number, is_published) VALUES ('radio-ar-2', 'arabic-foundations', 'At the Café', 'في المقهى', 'Order a drink and ask the price.', 'اطلب مشروبًا واسأل عن الثمن.', 40, 1, 25, 2, 1) ON DUPLICATE KEY UPDATE title=VALUES(title), title_ar=VALUES(title_ar), description=VALUES(description), description_ar=VALUES(description_ar), order_number=VALUES(order_number);
INSERT INTO radio_lines (id, episode_id, speaker, speaker_avatar, text, translation, translation_ar, transliteration, order_number) VALUES
  ('rl-ar-2-1', 'radio-ar-2', 'Waiter', '🧑‍🍳', 'أَهْلًا وَسَهْلًا! مَاذَا تُرِيدُ؟', 'Welcome! What would you like?', NULL, NULL, 1),
  ('rl-ar-2-2', 'radio-ar-2', 'Sara', '👩', 'أُرِيدُ قَهْوَةً مِنْ فَضْلِكَ.', 'I would like a coffee, please.', NULL, NULL, 2),
  ('rl-ar-2-3', 'radio-ar-2', 'Waiter', '🧑‍🍳', 'هَلْ تُرِيدِينَ سُكَّرًا؟', 'Would you like sugar?', NULL, NULL, 3),
  ('rl-ar-2-4', 'radio-ar-2', 'Sara', '👩', 'لَا، شُكْرًا. كَمِ الثَّمَنُ؟', 'No, thank you. How much is it?', NULL, NULL, 4),
  ('rl-ar-2-5', 'radio-ar-2', 'Waiter', '🧑‍🍳', 'خَمْسَةُ رِيَالَاتٍ.', 'Five riyals.', NULL, NULL, 5)
ON DUPLICATE KEY UPDATE speaker=VALUES(speaker), speaker_avatar=VALUES(speaker_avatar), text=VALUES(text), translation=VALUES(translation), translation_ar=VALUES(translation_ar), transliteration=VALUES(transliteration), order_number=VALUES(order_number);

INSERT INTO radio_episodes (id, course_id, title, title_ar, description, description_ar, duration_seconds, difficulty, xp_reward, order_number, is_published) VALUES ('radio-en-1', 'english-essentials', 'Meeting a New Colleague', 'التعرف على زميل جديد', 'Introduce yourself and say where you are from.', 'عرّف بنفسك وقل من أين أنت.', 40, 1, 25, 1, 1) ON DUPLICATE KEY UPDATE title=VALUES(title), title_ar=VALUES(title_ar), description=VALUES(description), description_ar=VALUES(description_ar), order_number=VALUES(order_number);
INSERT INTO radio_lines (id, episode_id, speaker, speaker_avatar, text, translation, translation_ar, transliteration, order_number) VALUES
  ('rl-en-1-1', 'radio-en-1', 'Mia', '👩', 'Hi, I''m Mia. Nice to meet you.', NULL, 'مرحبًا، أنا ميا. تشرفت بمعرفتك.', NULL, 1),
  ('rl-en-1-2', 'radio-en-1', 'Omar', '👨', 'Nice to meet you too. I''m Omar.', NULL, 'وأنا أيضًا تشرفت بمعرفتك. أنا عمر.', NULL, 2),
  ('rl-en-1-3', 'radio-en-1', 'Mia', '👩', 'Where are you from?', NULL, 'من أين أنت؟', NULL, 3),
  ('rl-en-1-4', 'radio-en-1', 'Omar', '👨', 'I''m from Egypt. And you?', NULL, 'أنا من مصر. وأنت؟', NULL, 4),
  ('rl-en-1-5', 'radio-en-1', 'Mia', '👩', 'I''m from Canada.', NULL, 'أنا من كندا.', NULL, 5)
ON DUPLICATE KEY UPDATE speaker=VALUES(speaker), speaker_avatar=VALUES(speaker_avatar), text=VALUES(text), translation=VALUES(translation), translation_ar=VALUES(translation_ar), transliteration=VALUES(transliteration), order_number=VALUES(order_number);

INSERT INTO radio_episodes (id, course_id, title, title_ar, description, description_ar, duration_seconds, difficulty, xp_reward, order_number, is_published) VALUES ('radio-en-2', 'english-essentials', 'Ordering Lunch', 'طلب الغداء', 'Order food and a drink at a restaurant.', 'اطلب طعامًا ومشروبًا في مطعم.', 40, 1, 25, 2, 1) ON DUPLICATE KEY UPDATE title=VALUES(title), title_ar=VALUES(title_ar), description=VALUES(description), description_ar=VALUES(description_ar), order_number=VALUES(order_number);
INSERT INTO radio_lines (id, episode_id, speaker, speaker_avatar, text, translation, translation_ar, transliteration, order_number) VALUES
  ('rl-en-2-1', 'radio-en-2', 'Waiter', '🧑‍🍳', 'Hello! Are you ready to order?', NULL, 'مرحبًا! هل أنت مستعد للطلب؟', NULL, 1),
  ('rl-en-2-2', 'radio-en-2', 'Sam', '👨', 'Yes, I''d like a chicken sandwich, please.', NULL, 'نعم، أريد شطيرة دجاج من فضلك.', NULL, 2),
  ('rl-en-2-3', 'radio-en-2', 'Waiter', '🧑‍🍳', 'Would you like anything to drink?', NULL, 'هل تريد شيئًا لتشربه؟', NULL, 3),
  ('rl-en-2-4', 'radio-en-2', 'Sam', '👨', 'A glass of water, please.', NULL, 'كوب ماء من فضلك.', NULL, 4),
  ('rl-en-2-5', 'radio-en-2', 'Waiter', '🧑‍🍳', 'Sure. That''s eight dollars.', NULL, 'حاضر. المجموع ثمانية دولارات.', NULL, 5)
ON DUPLICATE KEY UPDATE speaker=VALUES(speaker), speaker_avatar=VALUES(speaker_avatar), text=VALUES(text), translation=VALUES(translation), translation_ar=VALUES(translation_ar), transliteration=VALUES(transliteration), order_number=VALUES(order_number);

INSERT INTO radio_episodes (id, course_id, title, title_ar, description, description_ar, duration_seconds, difficulty, xp_reward, order_number, is_published) VALUES ('radio-fr-1', 'french-a1', 'Introductions', 'التعارف', 'Say hello and introduce yourself.', 'قل مرحبًا وعرّف بنفسك.', 40, 1, 25, 1, 1) ON DUPLICATE KEY UPDATE title=VALUES(title), title_ar=VALUES(title_ar), description=VALUES(description), description_ar=VALUES(description_ar), order_number=VALUES(order_number);
INSERT INTO radio_lines (id, episode_id, speaker, speaker_avatar, text, translation, translation_ar, transliteration, order_number) VALUES
  ('rl-fr-1-1', 'radio-fr-1', 'Claire', '👩', 'Bonjour ! Je m''appelle Claire.', 'Hello! My name is Claire.', 'مرحبًا! اسمي كلير.', NULL, 1),
  ('rl-fr-1-2', 'radio-fr-1', 'Paul', '👨', 'Bonjour Claire ! Moi, c''est Paul.', 'Hello Claire! I''m Paul.', 'مرحبًا كلير! أنا بول.', NULL, 2),
  ('rl-fr-1-3', 'radio-fr-1', 'Claire', '👩', 'Comment ça va ?', 'How are you?', 'كيف حالك؟', NULL, 3),
  ('rl-fr-1-4', 'radio-fr-1', 'Paul', '👨', 'Ça va bien, merci. Et toi ?', 'I''m fine, thanks. And you?', 'أنا بخير، شكرًا. وأنت؟', NULL, 4),
  ('rl-fr-1-5', 'radio-fr-1', 'Claire', '👩', 'Très bien. Enchantée !', 'Very well. Pleased to meet you!', 'بخير جدًا. تشرفت بمعرفتك!', NULL, 5)
ON DUPLICATE KEY UPDATE speaker=VALUES(speaker), speaker_avatar=VALUES(speaker_avatar), text=VALUES(text), translation=VALUES(translation), translation_ar=VALUES(translation_ar), transliteration=VALUES(transliteration), order_number=VALUES(order_number);

INSERT INTO radio_episodes (id, course_id, title, title_ar, description, description_ar, duration_seconds, difficulty, xp_reward, order_number, is_published) VALUES ('radio-fr-2', 'french-a1', 'At the Bakery', 'في المخبز', 'Buy bread and ask the price.', 'اشترِ خبزًا واسأل عن الثمن.', 40, 1, 25, 2, 1) ON DUPLICATE KEY UPDATE title=VALUES(title), title_ar=VALUES(title_ar), description=VALUES(description), description_ar=VALUES(description_ar), order_number=VALUES(order_number);
INSERT INTO radio_lines (id, episode_id, speaker, speaker_avatar, text, translation, translation_ar, transliteration, order_number) VALUES
  ('rl-fr-2-1', 'radio-fr-2', 'Baker', '🧑‍🍳', 'Bonjour ! Vous désirez ?', 'Hello! What would you like?', 'مرحبًا! ماذا تريد؟', NULL, 1),
  ('rl-fr-2-2', 'radio-fr-2', 'Emma', '👩', 'Je voudrais une baguette, s''il vous plaît.', 'I''d like a baguette, please.', 'أريد رغيف باغيت من فضلك.', NULL, 2),
  ('rl-fr-2-3', 'radio-fr-2', 'Baker', '🧑‍🍳', 'Voilà. Autre chose ?', 'Here you go. Anything else?', 'تفضّل. هل تريد شيئًا آخر؟', NULL, 3),
  ('rl-fr-2-4', 'radio-fr-2', 'Emma', '👩', 'Non, merci. C''est combien ?', 'No, thank you. How much is it?', 'لا، شكرًا. كم الثمن؟', NULL, 4),
  ('rl-fr-2-5', 'radio-fr-2', 'Baker', '🧑‍🍳', 'Un euro vingt.', 'One euro twenty.', 'يورو وعشرون سنتًا.', NULL, 5)
ON DUPLICATE KEY UPDATE speaker=VALUES(speaker), speaker_avatar=VALUES(speaker_avatar), text=VALUES(text), translation=VALUES(translation), translation_ar=VALUES(translation_ar), transliteration=VALUES(transliteration), order_number=VALUES(order_number);

INSERT INTO radio_episodes (id, course_id, title, title_ar, description, description_ar, duration_seconds, difficulty, xp_reward, order_number, is_published) VALUES ('radio-de-1', 'german-a1', 'Introductions', 'التعارف', 'Say hello and say where you are from.', 'قل مرحبًا وقل من أين أنت.', 40, 1, 25, 1, 1) ON DUPLICATE KEY UPDATE title=VALUES(title), title_ar=VALUES(title_ar), description=VALUES(description), description_ar=VALUES(description_ar), order_number=VALUES(order_number);
INSERT INTO radio_lines (id, episode_id, speaker, speaker_avatar, text, translation, translation_ar, transliteration, order_number) VALUES
  ('rl-de-1-1', 'radio-de-1', 'Anna', '👩', 'Hallo! Ich heiße Anna.', 'Hello! My name is Anna.', 'مرحبًا! اسمي آنا.', NULL, 1),
  ('rl-de-1-2', 'radio-de-1', 'Jonas', '👨', 'Hallo Anna! Ich bin Jonas.', 'Hello Anna! I''m Jonas.', 'مرحبًا آنا! أنا يوناس.', NULL, 2),
  ('rl-de-1-3', 'radio-de-1', 'Anna', '👩', 'Woher kommst du?', 'Where are you from?', 'من أين أنت؟', NULL, 3),
  ('rl-de-1-4', 'radio-de-1', 'Jonas', '👨', 'Ich komme aus Berlin. Und du?', 'I''m from Berlin. And you?', 'أنا من برلين. وأنت؟', NULL, 4),
  ('rl-de-1-5', 'radio-de-1', 'Anna', '👩', 'Ich komme aus Wien. Freut mich!', 'I''m from Vienna. Nice to meet you!', 'أنا من فيينا. تشرفت بمعرفتك!', NULL, 5)
ON DUPLICATE KEY UPDATE speaker=VALUES(speaker), speaker_avatar=VALUES(speaker_avatar), text=VALUES(text), translation=VALUES(translation), translation_ar=VALUES(translation_ar), transliteration=VALUES(transliteration), order_number=VALUES(order_number);

INSERT INTO radio_episodes (id, course_id, title, title_ar, description, description_ar, duration_seconds, difficulty, xp_reward, order_number, is_published) VALUES ('radio-de-2', 'german-a1', 'In the Café', 'في المقهى', 'Order a coffee and ask the price.', 'اطلب قهوة واسأل عن الثمن.', 40, 1, 25, 2, 1) ON DUPLICATE KEY UPDATE title=VALUES(title), title_ar=VALUES(title_ar), description=VALUES(description), description_ar=VALUES(description_ar), order_number=VALUES(order_number);
INSERT INTO radio_lines (id, episode_id, speaker, speaker_avatar, text, translation, translation_ar, transliteration, order_number) VALUES
  ('rl-de-2-1', 'radio-de-2', 'Waiter', '🧑‍🍳', 'Guten Tag! Was möchten Sie?', 'Good day! What would you like?', 'يومك سعيد! ماذا تريد؟', NULL, 1),
  ('rl-de-2-2', 'radio-de-2', 'Lea', '👩', 'Ich möchte einen Kaffee, bitte.', 'I''d like a coffee, please.', 'أريد قهوة من فضلك.', NULL, 2),
  ('rl-de-2-3', 'radio-de-2', 'Waiter', '🧑‍🍳', 'Mit Milch?', 'With milk?', 'بالحليب؟', NULL, 3),
  ('rl-de-2-4', 'radio-de-2', 'Lea', '👩', 'Ja, bitte. Was kostet das?', 'Yes, please. How much is that?', 'نعم من فضلك. كم يكلّف هذا؟', NULL, 4),
  ('rl-de-2-5', 'radio-de-2', 'Waiter', '🧑‍🍳', 'Drei Euro fünfzig.', 'Three euros fifty.', 'ثلاثة يورو وخمسون سنتًا.', NULL, 5)
ON DUPLICATE KEY UPDATE speaker=VALUES(speaker), speaker_avatar=VALUES(speaker_avatar), text=VALUES(text), translation=VALUES(translation), translation_ar=VALUES(translation_ar), transliteration=VALUES(transliteration), order_number=VALUES(order_number);

INSERT INTO radio_episodes (id, course_id, title, title_ar, description, description_ar, duration_seconds, difficulty, xp_reward, order_number, is_published) VALUES ('radio-es-1', 'spanish-explorer', 'Introductions', 'التعارف', 'Greet someone and introduce yourself.', 'حيِّ شخصًا وعرّف بنفسك.', 40, 1, 25, 1, 1) ON DUPLICATE KEY UPDATE title=VALUES(title), title_ar=VALUES(title_ar), description=VALUES(description), description_ar=VALUES(description_ar), order_number=VALUES(order_number);
INSERT INTO radio_lines (id, episode_id, speaker, speaker_avatar, text, translation, translation_ar, transliteration, order_number) VALUES
  ('rl-es-1-1', 'radio-es-1', 'Carlos', '👨', '¡Hola! Me llamo Carlos.', 'Hello! My name is Carlos.', 'مرحبًا! اسمي كارلوس.', NULL, 1),
  ('rl-es-1-2', 'radio-es-1', 'Marta', '👩', '¡Hola, Carlos! Yo soy Marta.', 'Hello, Carlos! I''m Marta.', 'مرحبًا كارلوس! أنا مارتا.', NULL, 2),
  ('rl-es-1-3', 'radio-es-1', 'Carlos', '👨', '¿Cómo estás?', 'How are you?', 'كيف حالك؟', NULL, 3),
  ('rl-es-1-4', 'radio-es-1', 'Marta', '👩', 'Estoy bien, gracias. ¿Y tú?', 'I''m fine, thanks. And you?', 'أنا بخير، شكرًا. وأنت؟', NULL, 4),
  ('rl-es-1-5', 'radio-es-1', 'Carlos', '👨', 'Muy bien. ¡Mucho gusto!', 'Very well. Nice to meet you!', 'بخير جدًا. تشرفت بمعرفتك!', NULL, 5)
ON DUPLICATE KEY UPDATE speaker=VALUES(speaker), speaker_avatar=VALUES(speaker_avatar), text=VALUES(text), translation=VALUES(translation), translation_ar=VALUES(translation_ar), transliteration=VALUES(transliteration), order_number=VALUES(order_number);

INSERT INTO radio_episodes (id, course_id, title, title_ar, description, description_ar, duration_seconds, difficulty, xp_reward, order_number, is_published) VALUES ('radio-es-2', 'spanish-explorer', 'At the Café', 'في المقهى', 'Order a coffee and ask how much it is.', 'اطلب قهوة واسأل عن الثمن.', 40, 1, 25, 2, 1) ON DUPLICATE KEY UPDATE title=VALUES(title), title_ar=VALUES(title_ar), description=VALUES(description), description_ar=VALUES(description_ar), order_number=VALUES(order_number);
INSERT INTO radio_lines (id, episode_id, speaker, speaker_avatar, text, translation, translation_ar, transliteration, order_number) VALUES
  ('rl-es-2-1', 'radio-es-2', 'Waiter', '🧑‍🍳', '¡Buenos días! ¿Qué desea?', 'Good morning! What would you like?', 'صباح الخير! ماذا تريد؟', NULL, 1),
  ('rl-es-2-2', 'radio-es-2', 'Lucía', '👩', 'Quiero un café con leche, por favor.', 'I''d like a coffee with milk, please.', 'أريد قهوة بالحليب من فضلك.', NULL, 2),
  ('rl-es-2-3', 'radio-es-2', 'Waiter', '🧑‍🍳', '¿Algo más?', 'Anything else?', 'أي شيء آخر؟', NULL, 3),
  ('rl-es-2-4', 'radio-es-2', 'Lucía', '👩', 'No, gracias. ¿Cuánto es?', 'No, thank you. How much is it?', 'لا، شكرًا. كم الثمن؟', NULL, 4),
  ('rl-es-2-5', 'radio-es-2', 'Waiter', '🧑‍🍳', 'Dos euros.', 'Two euros.', 'يوروان.', NULL, 5)
ON DUPLICATE KEY UPDATE speaker=VALUES(speaker), speaker_avatar=VALUES(speaker_avatar), text=VALUES(text), translation=VALUES(translation), translation_ar=VALUES(translation_ar), transliteration=VALUES(transliteration), order_number=VALUES(order_number);

INSERT INTO radio_episodes (id, course_id, title, title_ar, description, description_ar, duration_seconds, difficulty, xp_reward, order_number, is_published) VALUES ('radio-tr-1', 'turkish-journey', 'Getting to Know Each Other', 'التعارف', 'Greet someone and ask how they are.', 'حيِّ شخصًا واسأله عن حاله.', 40, 1, 25, 1, 1) ON DUPLICATE KEY UPDATE title=VALUES(title), title_ar=VALUES(title_ar), description=VALUES(description), description_ar=VALUES(description_ar), order_number=VALUES(order_number);
INSERT INTO radio_lines (id, episode_id, speaker, speaker_avatar, text, translation, translation_ar, transliteration, order_number) VALUES
  ('rl-tr-1-1', 'radio-tr-1', 'Ayşe', '👩', 'Merhaba! Benim adım Ayşe.', 'Hello! My name is Ayşe.', 'مرحبًا! اسمي عائشة.', NULL, 1),
  ('rl-tr-1-2', 'radio-tr-1', 'Mehmet', '👨', 'Merhaba Ayşe! Ben Mehmet.', 'Hello Ayşe! I''m Mehmet.', 'مرحبًا عائشة! أنا محمد.', NULL, 2),
  ('rl-tr-1-3', 'radio-tr-1', 'Ayşe', '👩', 'Nasılsın?', 'How are you?', 'كيف حالك؟', NULL, 3),
  ('rl-tr-1-4', 'radio-tr-1', 'Mehmet', '👨', 'İyiyim, teşekkürler. Sen nasılsın?', 'I''m fine, thanks. How are you?', 'أنا بخير، شكرًا. وأنت؟', NULL, 4),
  ('rl-tr-1-5', 'radio-tr-1', 'Ayşe', '👩', 'Ben de iyiyim. Memnun oldum!', 'I''m fine too. Nice to meet you!', 'أنا بخير أيضًا. تشرفت بمعرفتك!', NULL, 5)
ON DUPLICATE KEY UPDATE speaker=VALUES(speaker), speaker_avatar=VALUES(speaker_avatar), text=VALUES(text), translation=VALUES(translation), translation_ar=VALUES(translation_ar), transliteration=VALUES(transliteration), order_number=VALUES(order_number);

INSERT INTO radio_episodes (id, course_id, title, title_ar, description, description_ar, duration_seconds, difficulty, xp_reward, order_number, is_published) VALUES ('radio-tr-2', 'turkish-journey', 'At the Tea House', 'في بيت الشاي', 'Order tea and ask the price.', 'اطلب شايًا واسأل عن الثمن.', 40, 1, 25, 2, 1) ON DUPLICATE KEY UPDATE title=VALUES(title), title_ar=VALUES(title_ar), description=VALUES(description), description_ar=VALUES(description_ar), order_number=VALUES(order_number);
INSERT INTO radio_lines (id, episode_id, speaker, speaker_avatar, text, translation, translation_ar, transliteration, order_number) VALUES
  ('rl-tr-2-1', 'radio-tr-2', 'Waiter', '🧑‍🍳', 'Hoş geldiniz! Ne istersiniz?', 'Welcome! What would you like?', 'أهلًا بكم! ماذا تريدون؟', NULL, 1),
  ('rl-tr-2-2', 'radio-tr-2', 'Elif', '👩', 'Bir çay lütfen.', 'One tea, please.', 'شاي واحد من فضلك.', NULL, 2),
  ('rl-tr-2-3', 'radio-tr-2', 'Waiter', '🧑‍🍳', 'Şeker ister misiniz?', 'Would you like sugar?', 'هل تريدين سكرًا؟', NULL, 3),
  ('rl-tr-2-4', 'radio-tr-2', 'Elif', '👩', 'Hayır, teşekkürler. Ne kadar?', 'No, thank you. How much is it?', 'لا، شكرًا. كم الثمن؟', NULL, 4),
  ('rl-tr-2-5', 'radio-tr-2', 'Waiter', '🧑‍🍳', 'On lira.', 'Ten lira.', 'عشر ليرات.', NULL, 5)
ON DUPLICATE KEY UPDATE speaker=VALUES(speaker), speaker_avatar=VALUES(speaker_avatar), text=VALUES(text), translation=VALUES(translation), translation_ar=VALUES(translation_ar), transliteration=VALUES(transliteration), order_number=VALUES(order_number);

INSERT INTO radio_episodes (id, course_id, title, title_ar, description, description_ar, duration_seconds, difficulty, xp_reward, order_number, is_published) VALUES ('radio-ja-1', 'japanese-n5', 'Self-Introduction', 'التعريف بالنفس', 'Introduce yourself politely.', 'عرّف بنفسك بأدب.', 40, 1, 25, 1, 1) ON DUPLICATE KEY UPDATE title=VALUES(title), title_ar=VALUES(title_ar), description=VALUES(description), description_ar=VALUES(description_ar), order_number=VALUES(order_number);
INSERT INTO radio_lines (id, episode_id, speaker, speaker_avatar, text, translation, translation_ar, transliteration, order_number) VALUES
  ('rl-ja-1-1', 'radio-ja-1', 'Yuki', '👩', 'こんにちは。わたしはゆきです。', 'Hello. I am Yuki.', 'مرحبًا. أنا يوكي.', 'konnichiwa. watashi wa Yuki desu.', 1),
  ('rl-ja-1-2', 'radio-ja-1', 'Ken', '👨', 'こんにちは、ゆきさん。けんです。', 'Hello, Yuki. I am Ken.', 'مرحبًا يا يوكي. أنا كين.', 'konnichiwa, Yuki-san. Ken desu.', 2),
  ('rl-ja-1-3', 'radio-ja-1', 'Yuki', '👩', 'おげんきですか。', 'How are you?', 'كيف حالك؟', 'ogenki desu ka.', 3),
  ('rl-ja-1-4', 'radio-ja-1', 'Ken', '👨', 'げんきです。ありがとう。', 'I am fine. Thank you.', 'أنا بخير. شكرًا.', 'genki desu. arigatou.', 4),
  ('rl-ja-1-5', 'radio-ja-1', 'Yuki', '👩', 'よろしくおねがいします。', 'Nice to meet you.', 'سررت بمعرفتك.', 'yoroshiku onegaishimasu.', 5)
ON DUPLICATE KEY UPDATE speaker=VALUES(speaker), speaker_avatar=VALUES(speaker_avatar), text=VALUES(text), translation=VALUES(translation), translation_ar=VALUES(translation_ar), transliteration=VALUES(transliteration), order_number=VALUES(order_number);

INSERT INTO radio_episodes (id, course_id, title, title_ar, description, description_ar, duration_seconds, difficulty, xp_reward, order_number, is_published) VALUES ('radio-ja-2', 'japanese-n5', 'At the Restaurant', 'في المطعم', 'Order a drink and ask the price.', 'اطلب مشروبًا واسأل عن الثمن.', 40, 1, 25, 2, 1) ON DUPLICATE KEY UPDATE title=VALUES(title), title_ar=VALUES(title_ar), description=VALUES(description), description_ar=VALUES(description_ar), order_number=VALUES(order_number);
INSERT INTO radio_lines (id, episode_id, speaker, speaker_avatar, text, translation, translation_ar, transliteration, order_number) VALUES
  ('rl-ja-2-1', 'radio-ja-2', 'Waiter', '🧑‍🍳', 'いらっしゃいませ。ごちゅうもんは？', 'Welcome. What would you like to order?', 'أهلًا بك. ماذا تريد أن تطلب؟', 'irasshaimase. gochuumon wa?', 1),
  ('rl-ja-2-2', 'radio-ja-2', 'Mika', '👩', 'おちゃをください。', 'Tea, please.', 'شايًا من فضلك.', 'ocha o kudasai.', 2),
  ('rl-ja-2-3', 'radio-ja-2', 'Waiter', '🧑‍🍳', 'ほかにありますか。', 'Anything else?', 'هل تريد شيئًا آخر؟', 'hoka ni arimasu ka.', 3),
  ('rl-ja-2-4', 'radio-ja-2', 'Mika', '👩', 'いいえ、けっこうです。いくらですか。', 'No, that''s all. How much is it?', 'لا، يكفي. كم الثمن؟', 'iie, kekkou desu. ikura desu ka.', 4),
  ('rl-ja-2-5', 'radio-ja-2', 'Waiter', '🧑‍🍳', 'ひゃくごじゅうえんです。', 'It is 150 yen.', 'مئة وخمسون ينًا.', 'hyaku gojuu en desu.', 5)
ON DUPLICATE KEY UPDATE speaker=VALUES(speaker), speaker_avatar=VALUES(speaker_avatar), text=VALUES(text), translation=VALUES(translation), translation_ar=VALUES(translation_ar), transliteration=VALUES(transliteration), order_number=VALUES(order_number);

INSERT INTO radio_episodes (id, course_id, title, title_ar, description, description_ar, duration_seconds, difficulty, xp_reward, order_number, is_published) VALUES ('radio-ko-1', 'korean-topik1', 'Self-Introduction', 'التعريف بالنفس', 'Introduce yourself and say where you are from.', 'عرّف بنفسك وقل من أين أنت.', 40, 1, 25, 1, 1) ON DUPLICATE KEY UPDATE title=VALUES(title), title_ar=VALUES(title_ar), description=VALUES(description), description_ar=VALUES(description_ar), order_number=VALUES(order_number);
INSERT INTO radio_lines (id, episode_id, speaker, speaker_avatar, text, translation, translation_ar, transliteration, order_number) VALUES
  ('rl-ko-1-1', 'radio-ko-1', 'Minjun', '👨', '안녕하세요! 저는 민준이에요.', 'Hello! I''m Minjun.', 'مرحبًا! أنا مينجون.', 'annyeonghaseyo! jeoneun Minjun-ieyo.', 1),
  ('rl-ko-1-2', 'radio-ko-1', 'Soyeon', '👩', '안녕하세요, 민준 씨. 저는 소연이에요.', 'Hello, Minjun. I''m Soyeon.', 'مرحبًا مينجون. أنا سويون.', 'annyeonghaseyo, Minjun-ssi. jeoneun Soyeon-ieyo.', 2),
  ('rl-ko-1-3', 'radio-ko-1', 'Minjun', '👨', '만나서 반갑습니다.', 'Nice to meet you.', 'سررت بلقائك.', 'mannaseo bangapseumnida.', 3),
  ('rl-ko-1-4', 'radio-ko-1', 'Soyeon', '👩', '저도 반갑습니다. 어디에서 왔어요?', 'Nice to meet you too. Where are you from?', 'وأنا أيضًا سررت. من أين أنت؟', 'jeodo bangapseumnida. eodieseo wasseoyo?', 4),
  ('rl-ko-1-5', 'radio-ko-1', 'Minjun', '👨', '저는 서울에서 왔어요.', 'I''m from Seoul.', 'أنا من سيول.', 'jeoneun seoureseo wasseoyo.', 5)
ON DUPLICATE KEY UPDATE speaker=VALUES(speaker), speaker_avatar=VALUES(speaker_avatar), text=VALUES(text), translation=VALUES(translation), translation_ar=VALUES(translation_ar), transliteration=VALUES(transliteration), order_number=VALUES(order_number);

INSERT INTO radio_episodes (id, course_id, title, title_ar, description, description_ar, duration_seconds, difficulty, xp_reward, order_number, is_published) VALUES ('radio-ko-2', 'korean-topik1', 'At the Café', 'في المقهى', 'Order a coffee and ask the price.', 'اطلب قهوة واسأل عن الثمن.', 40, 1, 25, 2, 1) ON DUPLICATE KEY UPDATE title=VALUES(title), title_ar=VALUES(title_ar), description=VALUES(description), description_ar=VALUES(description_ar), order_number=VALUES(order_number);
INSERT INTO radio_lines (id, episode_id, speaker, speaker_avatar, text, translation, translation_ar, transliteration, order_number) VALUES
  ('rl-ko-2-1', 'radio-ko-2', 'Waiter', '🧑‍🍳', '어서 오세요. 무엇을 드릴까요?', 'Welcome. What can I get you?', 'أهلًا بك. ماذا أقدّم لك؟', 'eoseo oseyo. mueoseul deurilkkayo?', 1),
  ('rl-ko-2-2', 'radio-ko-2', 'Jiwoo', '👩', '커피 한 잔 주세요.', 'One coffee, please.', 'فنجان قهوة من فضلك.', 'keopi han jan juseyo.', 2),
  ('rl-ko-2-3', 'radio-ko-2', 'Waiter', '🧑‍🍳', '따뜻한 거요, 차가운 거요?', 'Hot or cold?', 'ساخنة أم باردة؟', 'ttatteutan geoyo, chagaun geoyo?', 3),
  ('rl-ko-2-4', 'radio-ko-2', 'Jiwoo', '👩', '따뜻한 거 주세요. 얼마예요?', 'Hot, please. How much is it?', 'ساخنة من فضلك. كم الثمن؟', 'ttatteutan geo juseyo. eolmayeyo?', 4),
  ('rl-ko-2-5', 'radio-ko-2', 'Waiter', '🧑‍🍳', '사천 원이에요.', 'It''s 4,000 won.', 'أربعة آلاف وون.', 'sacheon woniyeyo.', 5)
ON DUPLICATE KEY UPDATE speaker=VALUES(speaker), speaker_avatar=VALUES(speaker_avatar), text=VALUES(text), translation=VALUES(translation), translation_ar=VALUES(translation_ar), transliteration=VALUES(transliteration), order_number=VALUES(order_number);
