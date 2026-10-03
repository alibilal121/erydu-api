# Arabic translation check — 2026-10-03

Task: #112 — check Arabic translations of learner-facing messages.

## Scope and verification

Verified from repository source on `main`:
- `seed/adventure/01_adventure_i18n.sql`
- `seed/adventure/02_adventure_more_i18n.sql`
- `docs/agents/reports/alibilal121/spanish-1-course-draft.md`
- `migrations/2026-10-03-spanish-a1-arabic-titles.sql`
- `services/notificationService.js`
- `migrations/000_baseline_schema.sql`

The notification runtime reads `notification_templates.title_en/title_ar/body_en/body_ar`, but no notification-template seed file was found in the repository tree. Live database rows are not queried and therefore notification-template Arabic coverage is **not verified**.

The 30 reviewed strings below are repository-visible learner-facing strings: 20 adventure/quest UI strings and 10 Spanish A1 lesson titles. No Chinese-meaning-in-Arabic problem was found in these 30 strings.

## 30 strings

| # | Key / field | English | Current Arabic | Verdict | Suggested Arabic |
|---|---|---|---|---|---|
| 1 | `adv.newLocation` | New Location Unlocked | موقع جديد مفتوح | FIX | تم فتح موقع جديد |
| 2 | `adv.tapToContinue` | Tap to continue | اضغط للمتابعة | OK | اضغط للمتابعة |
| 3 | `adv.opening` | Opening the Atlas | جارٍ فتح الأطلس | OK | جارٍ فتح الأطلس |
| 4 | `adv.atlasSilent` | The Atlas is Silent | الأطلس صامت | OK | الأطلس صامت |
| 5 | `adv.chooseSpirit` | Choose Your Spirit | اختر روحك | OK | اختر روحك |
| 6 | `adv.chooseFocus` | Choose your Focus | اختر تركيزك | OK | اختر تركيزك |
| 7 | `adv.gemOrbits` | A gem orbits the rider. Choose one. | جوهرة تدور حول الرّاكب. اختر واحدة. | FIX | جوهرة تدور حول الراكب. اختر واحدة. |
| 8 | `adv.enterAtlas` | Enter the Atlas | ادخل الأطلس | OK | ادخل الأطلس |
| 9 | `adv.pickGem` | Choose a gem to continue | اختر جوهرة للمتابعة | OK | اختر جوهرة للمتابعة |
| 10 | `adv.passport` | Passport | الجواز | FIX | جواز السفر |
| 11 | `adv.quests` | Quests | المهام | OK | المهام |
| 12 | `adv.bag` | Bag | الحقيبة | OK | الحقيبة |
| 13 | `adv.customize` | Customize | تخصيص | OK | تخصيص |
| 14 | `adv.changeBook` | Change Book | تغيير الكتاب | OK | تغيير الكتاب |
| 15 | `adv.questLog` | Quest Log | سجل المهام | OK | سجل المهام |
| 16 | `adv.readyToClaim` | Ready to Claim | جاهزة للاستلام | OK | جاهزة للاستلام |
| 17 | `adv.active` | Active | نشطة | OK | نشطة |
| 18 | `adv.completed` | Completed | مكتملة | OK | مكتملة |
| 19 | `adv.noQuests` | No quests yet | لا توجد مهام بعد | OK | لا توجد مهام بعد |
| 20 | `adv.unlockOrder` | Unlock order | ترتيب الفتح | FIX | ترتيب فتح المواقع |
| 21 | `spa-a1-u01-l01.title` | Saludos básicos | التحيات الأساسية | OK | التحيات الأساسية |
| 22 | `spa-a1-u01-l02.title` | Presentarse | التعريف بالنفس | OK | التعريف بالنفس |
| 23 | `spa-a1-u01-l03.title` | Tú y usted | المخاطبة غير الرسمية والرسمية: tú وusted | FIX | المخاطبة بـ tú و usted |
| 24 | `spa-a1-u01-l04.title` | Repaso de saludos | مراجعة التحيات | OK | مراجعة التحيات |
| 25 | `spa-a1-u02-l01.title` | Edad | العمر | OK | العمر |
| 26 | `spa-a1-u02-l02.title` | Teléfono | رقم الهاتف | OK | رقم الهاتف |
| 27 | `spa-a1-u02-l03.title` | País y ciudad | البلد والمدينة | OK | البلد والمدينة |
| 28 | `spa-a1-u02-l04.title` | Correo electrónico | البريد الإلكتروني | OK | البريد الإلكتروني |
| 29 | `spa-a1-u03-l01.title` | Mi familia | عائلتي | OK | عائلتي |
| 30 | `spa-a1-u03-l02.title` | Hermanos y hermanas | الإخوة والأخوات | OK | الإخوة والأخوات |

## Findings

### Clear fixes
1. `adv.newLocation`: "موقع جديد مفتوح" is understandable but unnatural for a game unlock state. "تم فتح موقع جديد" is natural and preserves the meaning.
2. `adv.gemOrbits`: the Arabic uses unnecessary shadda in "الرّاكب". The normalized UI form should be "الراكب".
3. `adv.passport`: "الجواز" is colloquial/ambiguous in this UI context. "جواز السفر" is clearer and natural.
4. `adv.unlockOrder`: "ترتيب الفتح" is literal and vague. "ترتيب فتح المواقع" makes the object explicit without changing the meaning.
5. `spa-a1-u01-l03.title`: the current Arabic is accurate but unnecessarily verbose. "المخاطبة بـ tú و usted" is more natural and compact while retaining the Spanish forms.

### Missing Arabic keys
- In the reviewed adventure i18n seed files, every English key reviewed has an Arabic counterpart.
- Notification-template coverage is **not verified** because `notification_templates` is populated/read at runtime and no static notification-template seed was found in the repository tree.
- A live database query was not performed.

### Placeholder check
- The reviewed adventure strings with placeholders in the available seed files preserve placeholders:
  - `adv.pressSpace`: `{key}`
  - `adv.questsActive`: `{n}`
  - `adv.questsReady`: `{n}`
  - `adv.itemsCount`: `{n}`
  - `adv.itemsTotal`: `{n}`
  - `adv.discoveredOf`: `{n}` and `{total}`
- No placeholder mismatch was found in those reviewed pairs.

### Live verification
Live server and live database are **not verified**. No production data was queried or changed.

## Recommended next step

A language-accuracy reviewer should review the five proposed fixes above. Notification-template Arabic coverage should be checked from repository seed/migration data if a static source is added; otherwise it requires an authorized non-production data read rather than assuming the live database state.
