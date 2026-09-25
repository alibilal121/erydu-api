-- Populate translations for the 29 seeded curriculum entities.
-- Safe to re-run.

-- Stages
INSERT INTO translations (lang_code, trans_key, trans_value, context) VALUES
  ('en','school.stage.primary.name','Primary',        'school.stage'),
  ('ar','school.stage.primary.name','الابتدائية',      'school.stage'),
  ('ku','school.stage.primary.name','سەرەتایی',        'school.stage'),
  ('en','school.stage.middle.name','Middle',          'school.stage'),
  ('ar','school.stage.middle.name','المتوسطة',        'school.stage'),
  ('ku','school.stage.middle.name','ناوەندی',          'school.stage'),
  ('en','school.stage.secondary.name','Secondary',    'school.stage'),
  ('ar','school.stage.secondary.name','الإعدادية',     'school.stage'),
  ('ku','school.stage.secondary.name','ئامادەیی',      'school.stage')
ON DUPLICATE KEY UPDATE trans_value = VALUES(trans_value);

-- Grades
INSERT INTO translations (lang_code, trans_key, trans_value, context) VALUES
  ('en','school.grade.g1.name','Grade 1',            'school.grade'),
  ('ar','school.grade.g1.name','الأول الابتدائي',     'school.grade'),
  ('ku','school.grade.g1.name','پۆلی یەکەم',          'school.grade'),
  ('en','school.grade.g2.name','Grade 2',            'school.grade'),
  ('ar','school.grade.g2.name','الثاني الابتدائي',    'school.grade'),
  ('ku','school.grade.g2.name','پۆلی دووەم',          'school.grade'),
  ('en','school.grade.g3.name','Grade 3',            'school.grade'),
  ('ar','school.grade.g3.name','الثالث الابتدائي',    'school.grade'),
  ('ku','school.grade.g3.name','پۆلی سێیەم',          'school.grade'),
  ('en','school.grade.g4.name','Grade 4',            'school.grade'),
  ('ar','school.grade.g4.name','الرابع الابتدائي',    'school.grade'),
  ('ku','school.grade.g4.name','پۆلی چوارەم',         'school.grade'),
  ('en','school.grade.g5.name','Grade 5',            'school.grade'),
  ('ar','school.grade.g5.name','الخامس الابتدائي',    'school.grade'),
  ('ku','school.grade.g5.name','پۆلی پێنجەم',         'school.grade'),
  ('en','school.grade.g6.name','Grade 6',            'school.grade'),
  ('ar','school.grade.g6.name','السادس الابتدائي',    'school.grade'),
  ('ku','school.grade.g6.name','پۆلی شەشەم',          'school.grade'),
  ('en','school.grade.g7.name','Grade 7',            'school.grade'),
  ('ar','school.grade.g7.name','الأول المتوسط',       'school.grade'),
  ('ku','school.grade.g7.name','پۆلی حەوتەم',         'school.grade'),
  ('en','school.grade.g8.name','Grade 8',            'school.grade'),
  ('ar','school.grade.g8.name','الثاني المتوسط',      'school.grade'),
  ('ku','school.grade.g8.name','پۆلی هەشتەم',         'school.grade'),
  ('en','school.grade.g9.name','Grade 9',            'school.grade'),
  ('ar','school.grade.g9.name','الثالث المتوسط',      'school.grade'),
  ('ku','school.grade.g9.name','پۆلی نۆیەم',          'school.grade'),
  ('en','school.grade.g10.name','Grade 10',          'school.grade'),
  ('ar','school.grade.g10.name','الرابع الإعدادي',    'school.grade'),
  ('ku','school.grade.g10.name','پۆلی دەیەم',         'school.grade'),
  ('en','school.grade.g11.name','Grade 11',          'school.grade'),
  ('ar','school.grade.g11.name','الخامس الإعدادي',    'school.grade'),
  ('ku','school.grade.g11.name','پۆلی یازدەهەم',      'school.grade'),
  ('en','school.grade.g12.name','Grade 12',          'school.grade'),
  ('ar','school.grade.g12.name','السادس الإعدادي',    'school.grade'),
  ('ku','school.grade.g12.name','پۆلی دوازدەهەم',     'school.grade')
ON DUPLICATE KEY UPDATE trans_value = VALUES(trans_value);

-- Branches
INSERT INTO translations (lang_code, trans_key, trans_value, context) VALUES
  ('en','school.branch.scientific.name','Scientific','school.branch'),
  ('ar','school.branch.scientific.name','الفرع العلمي','school.branch'),
  ('ku','school.branch.scientific.name','زانستی',      'school.branch'),
  ('en','school.branch.literary.name','Literary',    'school.branch'),
  ('ar','school.branch.literary.name','الفرع الأدبي','school.branch'),
  ('ku','school.branch.literary.name','ئەدەبی',      'school.branch')
ON DUPLICATE KEY UPDATE trans_value = VALUES(trans_value);

-- Subjects
INSERT INTO translations (lang_code, trans_key, trans_value, context) VALUES
  ('en','school.subject.math.name','Mathematics',       'school.subject'),
  ('ar','school.subject.math.name','الرياضيات',          'school.subject'),
  ('ku','school.subject.math.name','بیرکاری',            'school.subject'),
  ('en','school.subject.arabic.name','Arabic',           'school.subject'),
  ('ar','school.subject.arabic.name','اللغة العربية',    'school.subject'),
  ('ku','school.subject.arabic.name','عەرەبی',            'school.subject'),
  ('en','school.subject.english.name','English',         'school.subject'),
  ('ar','school.subject.english.name','اللغة الإنكليزية','school.subject'),
  ('ku','school.subject.english.name','ئینگلیزی',         'school.subject'),
  ('en','school.subject.science.name','Science',         'school.subject'),
  ('ar','school.subject.science.name','العلوم',          'school.subject'),
  ('ku','school.subject.science.name','زانست',            'school.subject'),
  ('en','school.subject.islamic.name','Islamic Education','school.subject'),
  ('ar','school.subject.islamic.name','التربية الإسلامية','school.subject'),
  ('ku','school.subject.islamic.name','پەروەردەی ئیسلامی','school.subject'),
  ('en','school.subject.social.name','Social Studies',   'school.subject'),
  ('ar','school.subject.social.name','الاجتماعيات',      'school.subject'),
  ('ku','school.subject.social.name','کۆمەڵایەتی',        'school.subject'),
  ('en','school.subject.biology.name','Biology',         'school.subject'),
  ('ar','school.subject.biology.name','الأحياء',          'school.subject'),
  ('ku','school.subject.biology.name','بایۆلۆجی',        'school.subject'),
  ('en','school.subject.chemistry.name','Chemistry',     'school.subject'),
  ('ar','school.subject.chemistry.name','الكيمياء',      'school.subject'),
  ('ku','school.subject.chemistry.name','کیمیا',          'school.subject'),
  ('en','school.subject.physics.name','Physics',         'school.subject'),
  ('ar','school.subject.physics.name','الفيزياء',        'school.subject'),
  ('ku','school.subject.physics.name','فیزیا',            'school.subject'),
  ('en','school.subject.cs.name','Computer Science',     'school.subject'),
  ('ar','school.subject.cs.name','علوم الحاسوب',         'school.subject'),
  ('ku','school.subject.cs.name','زانستی کۆمپیوتەر',      'school.subject')
ON DUPLICATE KEY UPDATE trans_value = VALUES(trans_value);

-- Existing term / unit / lesson
INSERT INTO translations (lang_code, trans_key, trans_value, context) VALUES
  ('en','school.term.term-g9-math-1.name','Term 1',         'school.term'),
  ('ar','school.term.term-g9-math-1.name','الفصل الأول',     'school.term'),
  ('ku','school.term.term-g9-math-1.name','وەرزی یەکەم',      'school.term'),
  ('en','school.unit.unit-g9-math-1-1.title','Linear Equations','school.unit'),
  ('ar','school.unit.unit-g9-math-1-1.title','المعادلات الخطية','school.unit'),
  ('ku','school.unit.unit-g9-math-1-1.title','هاوکێشە هێڵییەکان','school.unit'),
  ('en','school.lesson.lesson-g9-math-1-1-1.title','Solving a one-variable equation','school.lesson'),
  ('ar','school.lesson.lesson-g9-math-1-1-1.title','حل معادلة بمتغير واحد','school.lesson'),
  ('ku','school.lesson.lesson-g9-math-1-1-1.title','شیکاری هاوکێشەی یەک گۆڕەکی','school.lesson')
ON DUPLICATE KEY UPDATE trans_value = VALUES(trans_value);
