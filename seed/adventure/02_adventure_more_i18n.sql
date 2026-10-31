-- Additional adventure keys for the t() sweep.
-- Safe to re-run.
INSERT INTO translations (lang_code, trans_key, trans_value, context) VALUES
  ('en','adv.openBook',         'Open this book',                    'adv'),
  ('ar','adv.openBook',         'افتح هذا الكتاب',                   'adv'),
  ('en','adv.locationNotFound', 'Location not found',                'adv'),
  ('ar','adv.locationNotFound', 'لم يتم العثور على الموقع',           'adv'),
  ('en','adv.noLocations',      'No locations yet',                  'adv'),
  ('ar','adv.noLocations',      'لا توجد مواقع',                     'adv'),
  ('en','adv.questsActive',     '{n} active',                        'adv'),
  ('ar','adv.questsActive',     '{n} نشطة',                          'adv'),
  ('en','adv.questsReady',      '{n} ready',                         'adv'),
  ('ar','adv.questsReady',      '{n} جاهزة',                         'adv'),
  ('en','adv.itemsCount',       '{n} items',                         'adv'),
  ('ar','adv.itemsCount',       '{n} قطعة',                          'adv'),
  ('en','adv.itemsTotal',       '{n} total',                         'adv'),
  ('ar','adv.itemsTotal',       '{n} إجمالاً',                       'adv'),
  ('en','adv.discoveredOf',     '{n} / {total} discovered',          'adv'),
  ('ar','adv.discoveredOf',     '{n} / {total} مفتوح',               'adv')
ON DUPLICATE KEY UPDATE trans_value = VALUES(trans_value);
