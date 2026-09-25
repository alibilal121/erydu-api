-- Chat, social, compare, feed translations — fills the 31 keys
-- that code calls t('...') on but don't exist in DB yet.
-- Safe to re-run (ON DUPLICATE KEY UPDATE).

INSERT INTO translations (lang_code, trans_key, trans_value, context) VALUES

-- ── chat.* ──
('en','chat.addFriendsFirst',   'Add friends first',              'chat'),
('ar','chat.addFriendsFirst',   'أضف أصدقاء أولاً',                'chat'),
('en','chat.addFriendsToStart', 'Add friends to start a chat',    'chat'),
('ar','chat.addFriendsToStart', 'أضف أصدقاء لبدء محادثة',          'chat'),
('en','chat.conversationInfo',  'Conversation info',              'chat'),
('ar','chat.conversationInfo',  'معلومات المحادثة',                'chat'),
('en','chat.create',            'Create',                          'chat'),
('ar','chat.create',            'إنشاء',                           'chat'),
('en','chat.creating',          'Creating…',                       'chat'),
('ar','chat.creating',          'جارٍ الإنشاء…',                   'chat'),
('en','chat.deleteMessage',     'Delete message',                  'chat'),
('ar','chat.deleteMessage',     'حذف الرسالة',                     'chat'),
('en','chat.failed',            'Failed',                          'chat'),
('ar','chat.failed',            'فشل',                             'chat'),
('en','chat.groupCreated',      'Group created',                   'chat'),
('ar','chat.groupCreated',      'تم إنشاء المجموعة',               'chat'),
('en','chat.groupNeedsName',    'Group needs a name',              'chat'),
('ar','chat.groupNeedsName',    'المجموعة تحتاج إلى اسم',          'chat'),
('en','chat.loadFailed',        'Failed to load',                  'chat'),
('ar','chat.loadFailed',        'فشل التحميل',                     'chat'),
('en','chat.loadFriendsFailed', 'Failed to load friends',          'chat'),
('ar','chat.loadFriendsFailed', 'فشل تحميل الأصدقاء',              'chat'),
('en','chat.loadGroupFailed',   'Failed to load group',            'chat'),
('ar','chat.loadGroupFailed',   'فشل تحميل المجموعة',              'chat'),
('en','chat.noFriends',         'No friends yet',                  'chat'),
('ar','chat.noFriends',         'لا أصدقاء بعد',                   'chat'),
('en','chat.noFriendsMatch',    'No friends match',                'chat'),
('ar','chat.noFriendsMatch',    'لا يوجد أصدقاء مطابقون',          'chat'),
('en','chat.noMatches',         'No matches',                      'chat'),
('ar','chat.noMatches',         'لا نتائج',                        'chat'),
('en','chat.notFound',          'Not found',                       'chat'),
('ar','chat.notFound',          'غير موجود',                       'chat'),
('en','chat.pickAtLeastOne',    'Pick at least one',               'chat'),
('ar','chat.pickAtLeastOne',    'اختر واحدًا على الأقل',           'chat'),
('en','chat.sayHello',          'Say hello',                       'chat'),
('ar','chat.sayHello',          'قل مرحبًا',                       'chat'),
('en','chat.sendFailed',        'Failed to send',                  'chat'),
('ar','chat.sendFailed',        'فشل الإرسال',                     'chat'),
('en','chat.title',             'Chat',                            'chat'),
('ar','chat.title',             'محادثة',                          'chat'),

-- ── compare.* ──
('en','compare.loadFailed',     'Failed to load',                  'compare'),
('ar','compare.loadFailed',     'فشل التحميل',                     'compare'),
('en','compare.noTies',         'No ties',                         'compare'),
('ar','compare.noTies',         'لا تعادل',                        'compare'),

-- ── feed.* ──
('en','feed.justNow',           'just now',                        'feed'),
('ar','feed.justNow',           'الآن',                            'feed'),

-- ── social.* ──
('en','social.addAndManage',    'Add and manage friends',          'social'),
('ar','social.addAndManage',    'أضف وأدر الأصدقاء',               'social'),
('en','social.failed',          'Failed',                          'social'),
('ar','social.failed',          'فشل',                             'social'),
('en','social.friendAdded',     'Friend added',                    'social'),
('ar','social.friendAdded',     'تمت إضافة الصديق',                'social'),
('en','social.noIncoming',      'No incoming requests',            'social'),
('ar','social.noIncoming',      'لا طلبات واردة',                  'social'),
('en','social.noPending',       'No pending requests',             'social'),
('ar','social.noPending',       'لا طلبات معلقة',                  'social'),
('en','social.pending',         'Pending',                         'social'),
('ar','social.pending',         'قيد الانتظار',                    'social'),
('en','social.requestSent',     'Request sent',                    'social'),
('ar','social.requestSent',     'تم إرسال الطلب',                  'social'),
('en','social.searching',       'Searching…',                      'social'),
('ar','social.searching',       'جارٍ البحث…',                     'social')

ON DUPLICATE KEY UPDATE trans_value = VALUES(trans_value);
