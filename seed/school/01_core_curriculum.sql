-- Iraqi K-12 core structure — safe to re-run (uses ON DUPLICATE KEY)

SET NAMES utf8mb4;

-- ── 3 STAGES ──────────────────────────────────────────────
INSERT INTO school_stages (id, code, name_ar, name_en, name_ku, rank_order) VALUES
  ('stage-primary',   'primary',   'الابتدائية', 'Primary',    'سەرەتایی', 1),
  ('stage-middle',    'middle',    'المتوسطة',   'Middle',     'ناوەندی',  2),
  ('stage-secondary', 'secondary', 'الإعدادية',  'Secondary',  'ئامادەیی', 3)
ON DUPLICATE KEY UPDATE name_ar = VALUES(name_ar), rank_order = VALUES(rank_order);

-- ── 12 GRADES ─────────────────────────────────────────────
INSERT INTO school_grades (id, stage_id, code, name_ar, name_en, name_ku, rank_order, is_exam_year) VALUES
  ('grade-1',  'stage-primary',   'g1',  'الأول الابتدائي',   'Grade 1',   'پۆلی یەکەم', 1,  0),
  ('grade-2',  'stage-primary',   'g2',  'الثاني الابتدائي',  'Grade 2',   'پۆلی دووەم', 2,  0),
  ('grade-3',  'stage-primary',   'g3',  'الثالث الابتدائي',  'Grade 3',   'پۆلی سێیەم', 3,  0),
  ('grade-4',  'stage-primary',   'g4',  'الرابع الابتدائي',  'Grade 4',   'پۆلی چوارەم', 4, 0),
  ('grade-5',  'stage-primary',   'g5',  'الخامس الابتدائي',  'Grade 5',   'پۆلی پێنجەم', 5, 0),
  ('grade-6',  'stage-primary',   'g6',  'السادس الابتدائي',  'Grade 6',   'پۆلی شەشەم', 6,  1),
  ('grade-7',  'stage-middle',    'g7',  'الأول المتوسط',     'Grade 7',   'پۆلی حەوتەم', 7, 0),
  ('grade-8',  'stage-middle',    'g8',  'الثاني المتوسط',    'Grade 8',   'پۆلی هەشتەم', 8, 0),
  ('grade-9',  'stage-middle',    'g9',  'الثالث المتوسط',    'Grade 9',   'پۆلی نۆیەم', 9,  1),
  ('grade-10', 'stage-secondary', 'g10', 'الرابع الإعدادي',   'Grade 10',  'پۆلی دەیەم', 10, 0),
  ('grade-11', 'stage-secondary', 'g11', 'الخامس الإعدادي',   'Grade 11',  'پۆلی یازدەهەم', 11, 0),
  ('grade-12', 'stage-secondary', 'g12', 'السادس الإعدادي',   'Grade 12',  'پۆلی دوازدەهەم', 12, 1)
ON DUPLICATE KEY UPDATE name_ar = VALUES(name_ar), rank_order = VALUES(rank_order), is_exam_year = VALUES(is_exam_year);

-- ── BRANCHES (only grades 11–12) ──────────────────────────
INSERT INTO school_branches (id, grade_id, code, name_ar, name_en, name_ku) VALUES
  ('br-g11-sci', 'grade-11', 'scientific', 'الفرع العلمي',  'Scientific', 'زانستی'),
  ('br-g11-lit', 'grade-11', 'literary',   'الفرع الأدبي',  'Literary',   'ئەدەبی'),
  ('br-g12-sci', 'grade-12', 'scientific', 'الفرع العلمي',  'Scientific', 'زانستی'),
  ('br-g12-lit', 'grade-12', 'literary',   'الفرع الأدبي',  'Literary',   'ئەدەبی')
ON DUPLICATE KEY UPDATE name_ar = VALUES(name_ar);

-- ── SUBJECTS (core set) ───────────────────────────────────
INSERT INTO school_subjects (id, code, name_ar, name_en, name_ku, color) VALUES
  ('sub-math',      'math',      'الرياضيات',          'Mathematics',      'بیرکاری',          '#3B82F6'),
  ('sub-arabic',    'arabic',    'اللغة العربية',      'Arabic',           'عەرەبی',           '#10B981'),
  ('sub-english',   'english',   'اللغة الإنكليزية',   'English',          'ئینگلیزی',         '#8B5CF6'),
  ('sub-science',   'science',   'العلوم',             'Science',          'زانست',            '#F59E0B'),
  ('sub-islamic',   'islamic',   'التربية الإسلامية',  'Islamic Education','پەروەردەی ئیسلامی','#059669'),
  ('sub-social',    'social',    'الاجتماعيات',        'Social Studies',   'کۆمەڵایەتی',       '#EF4444'),
  ('sub-biology',   'biology',   'الأحياء',            'Biology',          'بایۆلۆجی',         '#22C55E'),
  ('sub-chemistry', 'chemistry', 'الكيمياء',           'Chemistry',        'کیمیا',            '#06B6D4'),
  ('sub-physics',   'physics',   'الفيزياء',           'Physics',          'فیزیا',            '#6366F1'),
  ('sub-cs',        'cs',        'علوم الحاسوب',       'Computer Science', 'زانستی کۆمپیوتەر', '#EC4899')
ON DUPLICATE KEY UPDATE name_ar = VALUES(name_ar), name_en = VALUES(name_en);
