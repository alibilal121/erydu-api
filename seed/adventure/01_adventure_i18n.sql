-- Adventure module translations. Safe to re-run.
INSERT INTO translations (lang_code, trans_key, trans_value, context) VALUES

-- World / map chrome
('en','adv.sound',            'Sound',                     'adv'),
('ar','adv.sound',            'الصوت',                     'adv'),
('en','adv.enter',            'ENTER',                     'adv'),
('ar','adv.enter',            'ادخل',                      'adv'),
('en','adv.details',          'Details',                   'adv'),
('ar','adv.details',          'التفاصيل',                  'adv'),
('en','adv.pressSpace',       'Press {key} to enter',      'adv'),
('ar','adv.pressSpace',       'اضغط {key} للدخول',         'adv'),
('en','adv.pressSpaceKey',    'SPACE',                     'adv'),
('ar','adv.pressSpaceKey',    'مسافة',                     'adv'),
('en','adv.choose',           'Choose',                    'adv'),
('ar','adv.choose',           'اختر',                      'adv'),

-- Cinematics / overlays
('en','adv.newLocation',      'New Location Unlocked',     'adv'),
('ar','adv.newLocation',      'موقع جديد مفتوح',           'adv'),
('en','adv.tapToContinue',    'Tap to continue',           'adv'),
('ar','adv.tapToContinue',    'اضغط للمتابعة',             'adv'),
('en','adv.opening',          'Opening the Atlas',         'adv'),
('ar','adv.opening',          'جارٍ فتح الأطلس',            'adv'),
('en','adv.atlasSilent',      'The Atlas is Silent',       'adv'),
('ar','adv.atlasSilent',      'الأطلس صامت',               'adv'),
('en','adv.chooseSpirit',     'Choose Your Spirit',        'adv'),
('ar','adv.chooseSpirit',     'اختر روحك',                 'adv'),

-- ChooseStage
('en','adv.chooseFocus',      'Choose your Focus',         'adv'),
('ar','adv.chooseFocus',      'اختر تركيزك',               'adv'),
('en','adv.gemOrbits',        'A gem orbits the rider. Choose one.', 'adv'),
('ar','adv.gemOrbits',        'جوهرة تدور حول الرّاكب. اختر واحدة.', 'adv'),
('en','adv.enterAtlas',       'Enter the Atlas',           'adv'),
('ar','adv.enterAtlas',       'ادخل الأطلس',               'adv'),
('en','adv.pickGem',          'Choose a gem to continue',  'adv'),
('ar','adv.pickGem',          'اختر جوهرة للمتابعة',       'adv'),

-- Medallions (map side rail)
('en','adv.passport',         'Passport',                  'adv'),
('ar','adv.passport',         'الجواز',                    'adv'),
('en','adv.quests',           'Quests',                    'adv'),
('ar','adv.quests',           'المهام',                    'adv'),
('en','adv.bag',              'Bag',                       'adv'),
('ar','adv.bag',              'الحقيبة',                   'adv'),
('en','adv.customize',        'Customize',                 'adv'),
('ar','adv.customize',        'تخصيص',                     'adv'),
('en','adv.changeBook',       'Change Book',               'adv'),
('ar','adv.changeBook',       'تغيير الكتاب',              'adv'),

-- HUD stats
('en','adv.xp',               'XP',                        'adv'),
('ar','adv.xp',               'الخبرة',                    'adv'),
('en','adv.gems',             'Gems',                      'adv'),
('ar','adv.gems',             'الجواهر',                   'adv'),
('en','adv.steps',            'Steps',                     'adv'),
('ar','adv.steps',            'الخطوات',                   'adv'),
('en','adv.atlas',            'Atlas',                     'adv'),
('ar','adv.atlas',            'الأطلس',                    'adv'),

-- Quest log
('en','adv.questLog',         'Quest Log',                 'adv'),
('ar','adv.questLog',         'سجل المهام',                'adv'),
('en','adv.readyToClaim',     'Ready to Claim',            'adv'),
('ar','adv.readyToClaim',     'جاهزة للاستلام',            'adv'),
('en','adv.active',           'Active',                    'adv'),
('ar','adv.active',           'نشطة',                      'adv'),
('en','adv.completed',        'Completed',                 'adv'),
('ar','adv.completed',        'مكتملة',                    'adv'),
('en','adv.noQuests',         'No quests yet',             'adv'),
('ar','adv.noQuests',         'لا توجد مهام بعد',          'adv'),
('en','adv.claim',            'Claim',                     'adv'),
('ar','adv.claim',            'استلم',                     'adv'),
('en','adv.claimed',          'Claimed',                   'adv'),
('ar','adv.claimed',          'تم الاستلام',               'adv'),
('en','adv.progress',         'Progress',                  'adv'),
('ar','adv.progress',         'التقدم',                    'adv'),

-- Inventory / bag
('en','adv.satchel',          'Satchel',                   'adv'),
('ar','adv.satchel',          'الحقيبة',                   'adv'),
('en','adv.satchelEmpty',     'Your satchel is empty',     'adv'),
('ar','adv.satchelEmpty',     'حقيبتك فارغة',              'adv'),

-- Location detail
('en','adv.location',         'Location',                  'adv'),
('ar','adv.location',         'الموقع',                    'adv'),
('en','adv.hotspots',         'Hotspots',                  'adv'),
('ar','adv.hotspots',         'النقاط المهمة',             'adv'),
('en','adv.discover',         'Things to discover',        'adv'),
('ar','adv.discover',         'أشياء لتكتشفها',            'adv'),
('en','adv.xpReward',         'XP reward',                 'adv'),
('ar','adv.xpReward',         'مكافأة الخبرة',             'adv'),
('en','adv.gemReward',        'Gems reward',               'adv'),
('ar','adv.gemReward',        'مكافأة الجواهر',            'adv'),
('en','adv.unlockOrder',      'Unlock order',              'adv'),
('ar','adv.unlockOrder',      'ترتيب الفتح',               'adv'),
('en','adv.didYouKnow',       'Did you know?',             'adv'),
('ar','adv.didYouKnow',       'هل تعلم؟',                  'adv'),

-- Avatar customize
('en','adv.character',        'Character',                 'adv'),
('ar','adv.character',        'الشخصية',                   'adv'),
('en','adv.editName',         'Edit name',                 'adv'),
('ar','adv.editName',         'تعديل الاسم',               'adv'),

('en','adv.cancel',         'Cancel',                     'adv'),
('ar','adv.cancel',         'رجوع',                       'adv'),

-- Home screen hint
('en','adv.walkHint',         'WASD to walk · SPACE to enter', 'adv'),
('ar','adv.walkHint',         'WASD للتحرك · مسافة للدخول',    'adv')

ON DUPLICATE KEY UPDATE trans_value = VALUES(trans_value);
