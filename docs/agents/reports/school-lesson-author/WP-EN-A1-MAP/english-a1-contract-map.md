# Existing English A1 contract map — WP-EN-A1-MAP

Report only, no content rewrite or live action. Public read timestamp: 2026-10-03T12:12:05.133998+00:00.

## Evidence and verdict

Fresh anonymous GETs with x-lang en/ar read the course, 10 units and 90 lessons (9 per unit, including checkpoint). All 10 unit and 90 lesson titles differ between en and ar; all 90 Arabic lesson descriptions contain Arabic. Course name changes from English Essentials to أساسيات الإنجليزية. These are observed responses, not native-language review or proof that every stored Arabic field is complete.

Keep the working 10/90 course and stable IDs. Map its scope to the proposed 12-theme contract for review; do not silently compress 90 lessons into 48. British English en-GB is the recorded variety in [EN.md](https://github.com/alibilal121/erydu-api/blob/main/docs/agents/languages/lang/EN.md). Existing title “Colors” is a spelling-variety inconsistency to review, not changed here.

Inputs read: EN.md, architecture, language upgrade plan, complete untruncated API main Git tree and file map, main helpers/i18nContent.js and routes/learningRoutes.js, existing public snapshot plus fresh English/Arabic API reads. EN.md says an earlier English seed/curriculum document exists, but no matching English/eng-a1 path was identified in API main's tree; the exact input path/branch is missing. **Those seed/curriculum inputs and full exercise content are NOT VERIFIED.** This report therefore maps titles/objectives, not certified grammar/exercise coverage. No guessed path or fabricated exercise evidence.

Public evidence endpoints: [course](https://realtime.erydu.com/api/learning/courses/english-essentials), [units](https://realtime.erydu.com/api/learning/courses/english-essentials/units), and /api/learning/units/<listed-unit-id>/lessons. x-lang ar was sent explicitly for Arabic. Responses are point-in-time evidence, not a future guarantee.

## Gaps against the contract

| Area | HAVE | MISSING / NOT VERIFIED | Decision / action |
|---|---|---|---|
| Size and progress IDs | 10 units / 90 lessons; existing eng-a1-uNN-lN and -cp IDs | Approved size exception / retention plan not independently verified | Keep size and IDs; owner decide A/B retain legacy size or commission separate migration |
| English / Arabic / target titles | English and Arabic public titles for 10 units and 90 lessons | No name_target/title_target fields returned; DB column state NOT VERIFIED now | English target text can equal English base; ENG-01 #170 must land before filling target storage |
| Arabic descriptions | All 90 returned lesson descriptions contain Arabic | Native accuracy/completeness beyond public text NOT VERIFIED | G4 Arabic review; retain existing strings until reviewed |
| Exercise Arabic support | metadata column exists in platform code; ENG-02 #171 proposes metadata.ar reading | English-course metadata.ar coverage NOT VERIFIED; authenticated exercise routes were not queried | Read approved aggregate/export later; write a separate content WP if needed |
| Vocabulary | Public unit vocab_count exists | Exact English-course entries/translation_ar/vocab_ids coverage NOT VERIFIED | ENG-02 storage/read support then evidence-based vocabulary linking; never fabricate IDs |
| Guidebooks | Platform guidebook route/UI exists | English-course guidebook rows/Arabic notes/phrase coverage NOT VERIFIED | ENG-02 and original/native-reviewed content if needed |
| Locale | EN.md records en-GB | Live exercise metadata.lang and recognizer locale distribution NOT VERIFIED | Audit actual exercise export; prioritize speaking/listening; do not change locale silently |
| SRS | Generic vocab review service and scheduler exist on main | Enrollment/completion-to-review links for this course NOT VERIFIED | Metadata references and end-to-end course test needed; service existence is not coverage |
| Lesson recipe | 8 teaching lessons + checkpoint labels per unit | 3 teaching + checkpoint recipe and 10–12 exercise mix cannot be certified without exercises | Preserve legacy size; mapper compare actual activity/grammar to contract |
| Level alignment | A1 ID prefix and Beginner label; lesson objectives available | Full EVP / CEFR mapping not provided | Some past-tense lessons need level review; titles alone do not prove wrong level |
| UI languages | Main helper supports en and ar, others fall back to en | Other interface languages need separate localization contract/data | Do not claim every interface language is supported; original owner request extends beyond current two-language implementation |

Database aggregate read was attempted through Desktop Commander in a READ ONLY transaction; it **did not execute**. Exact tool error: “No Desktop Commander device is currently online.” Therefore no SQL rows/metadata counts or guidebook facts were inferred. No credentials were read or printed by that failed remote call.

## 90-lesson title/objective map (proposal, not relocation)

Numbers refer to the EN.md / architecture A1 themes: 1 greetings, 2 personal information, 3 family, 4 daily life, 5 home, 6 food, 7 city/directions, 8 shopping, 9 leisure/plans, 10 health, 11 travel/situations, 12 integrated review. Assignments below derive from the observed titles/objectives. Mixed checkpoints span multiple themes. LEVEL REVIEW marks past narratives that overlap the proposal's later-level grammar and need actual exercise review.

| Existing lesson ID | English base / expected target title | Observed Arabic title | Proposed theme / concern |
|---|---|---|---|
| eng-a1-u01-l1 | Hello and Goodbye | مرحباً ومع السلامة | 1 |
| eng-a1-u01-l2 | What Is Your Name? | ما اسمك؟ | 1 |
| eng-a1-u01-l3 | Nice to Meet You | تشرفت بمعرفتك | 1 |
| eng-a1-u01-l4 | Where Are You From? | من أين أنت؟ | 2 |
| eng-a1-u01-l5 | Countries and Nationalities | البلدان والجنسيات | 2 |
| eng-a1-u01-l6 | Numbers 0 to 10 | الأرقام من 0 إلى 10 | 2 |
| eng-a1-u01-l7 | Numbers 11 to 100 | الأرقام من 11 إلى 100 | 2 |
| eng-a1-u01-l8 | How Old Are You? | كم عمرك؟ | 2 |
| eng-a1-u01-cp | Introductions — Checkpoint | التعارف — مراجعة | 1,2 |
| eng-a1-u02-l1 | My Family | عائلتي | 3 |
| eng-a1-u02-l2 | A and An | أداتا التنكير a و an | 2 |
| eng-a1-u02-l3 | One and Many | المفرد والجمع | 3 |
| eng-a1-u02-l4 | What Are They Like? | كيف هم؟ | 3 |
| eng-a1-u02-l5 | I Have a Dog | عندي كلب | 3 |
| eng-a1-u02-l6 | We, They, It | نحن وهم وهو | 3 |
| eng-a1-u02-l7 | What Is This? | ما هذا؟ | 5 |
| eng-a1-u02-l8 | Talking About Family | الحديث عن العائلة | 3 |
| eng-a1-u02-cp | People and Family — Checkpoint | الأشخاص والعائلة — مراجعة | 2,3,5 |
| eng-a1-u03-l1 | My Day | يومي | 4 |
| eng-a1-u03-l2 | He Works, She Goes | هو يعمل وهي تذهب | 4 |
| eng-a1-u03-l3 | What Time Is It? | كم الساعة؟ | 4 |
| eng-a1-u03-l4 | Days of the Week | أيام الأسبوع | 4 |
| eng-a1-u03-l5 | At, On and In | في الوقت: at و on و in | 4 |
| eng-a1-u03-l6 | Questions with Do and Does | الأسئلة مع do و does | 4 |
| eng-a1-u03-l7 | I Do Not, He Does Not | النفي: لا أفعل، لا يفعل | 4 |
| eng-a1-u03-l8 | Things I Can Do | أشياء أستطيع فعلها | 9 |
| eng-a1-u03-cp | Everyday Life — Checkpoint | الحياة اليومية — مراجعة | 4,9 |
| eng-a1-u04-l1 | My Home | بيتي | 5 |
| eng-a1-u04-l2 | Rooms | الغرف | 5 |
| eng-a1-u04-l3 | Furniture | الأثاث | 5 |
| eng-a1-u04-l4 | There Is, There Are | يوجد | 5 |
| eng-a1-u04-l5 | Where Is It? | أين هو؟ | 5 |
| eng-a1-u04-l6 | Things in My Room | أشياء في غرفتي | 5 |
| eng-a1-u04-l7 | At Home Now | في البيت الآن | 5 |
| eng-a1-u04-l8 | Home Problems | مشاكل في البيت | 5,10 |
| eng-a1-u04-cp | Home — Checkpoint | البيت — مراجعة | 5,10 |
| eng-a1-u05-l1 | Food | الطعام | 6 |
| eng-a1-u05-l2 | Fruit and Vegetables | الفواكه والخضروات | 6 |
| eng-a1-u05-l3 | Drinks | المشروبات | 6 |
| eng-a1-u05-l4 | Meals | الوجبات | 6 |
| eng-a1-u05-l5 | Likes and Dislikes | ما أحب وما لا أحب | 6 |
| eng-a1-u05-l6 | Ordering Food | طلب الطعام | 6 |
| eng-a1-u05-l7 | On the Table | على المائدة | 6 |
| eng-a1-u05-l8 | At a Restaurant | في المطعم | 6 |
| eng-a1-u05-cp | Food and Drinks — Checkpoint | الطعام والمشروبات — مراجعة | 6 |
| eng-a1-u06-l1 | Clothes | الملابس | 8 |
| eng-a1-u06-l2 | Colors | الألوان | 8 |
| eng-a1-u06-l3 | Sizes | المقاسات | 8 |
| eng-a1-u06-l4 | Prices | الأسعار | 8 |
| eng-a1-u06-l5 | Buying Something | شراء شيء | 8 |
| eng-a1-u06-l6 | Comparing | المقارنة | 8 |
| eng-a1-u06-l7 | Returning Something | إرجاع شيء | 8 |
| eng-a1-u06-l8 | In the Shop | في المحل | 8 |
| eng-a1-u06-cp | Shopping — Checkpoint | التسوق — مراجعة | 8 |
| eng-a1-u07-l1 | Places in Town | أماكن في المدينة | 7 |
| eng-a1-u07-l2 | Around Town | في أرجاء البلدة | 7 |
| eng-a1-u07-l3 | Directions | الاتجاهات | 7 |
| eng-a1-u07-l4 | Asking the Way | السؤال عن الطريق | 7 |
| eng-a1-u07-l5 | Transport | المواصلات | 11 |
| eng-a1-u07-l6 | Taking a Taxi | ركوب سيارة أجرة | 11 |
| eng-a1-u07-l7 | Getting Help | طلب المساعدة | 12 |
| eng-a1-u07-l8 | Visiting a City | زيارة مدينة | 11 |
| eng-a1-u07-cp | Places and Directions — Checkpoint | الأماكن والاتجاهات — مراجعة | 7,11,12 |
| eng-a1-u08-l1 | Jobs | الوظائف | 2 |
| eng-a1-u08-l2 | What Is Your Job? | ما وظيفتك؟ | 2 |
| eng-a1-u08-l3 | At School | في المدرسة | 4 |
| eng-a1-u08-l4 | University | الجامعة | 4 |
| eng-a1-u08-l5 | School Subjects | المواد الدراسية | 4 |
| eng-a1-u08-l6 | Schedules | الجداول | 4 |
| eng-a1-u08-l7 | Asking for Help | طلب المساعدة | 12 |
| eng-a1-u08-l8 | My Plans | خططي | 9 |
| eng-a1-u08-cp | Work and Study — Checkpoint | العمل والدراسة — مراجعة | 2,4,9,12 |
| eng-a1-u09-l1 | Phone Calls | المكالمات الهاتفية | 2 |
| eng-a1-u09-l2 | Messages | الرسائل | 12 |
| eng-a1-u09-l3 | Spelling | التهجئة | 2 |
| eng-a1-u09-l4 | Invitations | الدعوات | 9 |
| eng-a1-u09-l5 | Yes, No, Maybe | نعم أو لا أو ربما | 9 |
| eng-a1-u09-l6 | Making Plans | وضع الخطط | 9 |
| eng-a1-u09-l7 | Polite English | الإنجليزية المهذبة | 11 |
| eng-a1-u09-l8 | Keeping in Touch | البقاء على تواصل | 12 |
| eng-a1-u09-cp | Communication — Checkpoint | التواصل — مراجعة | 2,9,11,12 |
| eng-a1-u10-l1 | Yesterday | أمس | LEVEL REVIEW |
| eng-a1-u10-l2 | Yesterday I Worked | أمس عملتُ | LEVEL REVIEW |
| eng-a1-u10-l3 | I Went, I Ate, I Bought | ذهبتُ وأكلتُ واشتريتُ | LEVEL REVIEW |
| eng-a1-u10-l4 | Going To | سوف | 9 |
| eng-a1-u10-l5 | Weather and Seasons | الطقس والفصول | 11 |
| eng-a1-u10-l6 | Health | الصحة | 10 |
| eng-a1-u10-l7 | Because, But, So | لأن، لكن، لذلك | 12 |
| eng-a1-u10-l8 | Looking Back | نظرة إلى الوراء | LEVEL REVIEW |
| eng-a1-u10-cp | Everyday Conversations — Checkpoint | محادثات الحياة اليومية — مراجعة | 9,10,11,12 + LEVEL REVIEW |

## Review priorities and owner decisions

1. A/B: retain 10/90 with a documented legacy exception, or commission a separate approved size migration?
2. A/B: keep existing past-narrative lessons in A1 pending content review, or ask mapper to propose later-level reuse? No lesson moves authorized here.
3. Yes/no: provide the exact English seed/curriculum path and branch so all 90 lessons can be matched to exercise evidence?
4. Yes/no: approve a separate grading-safe Arabic option-bank contract after ENG-02? Arabic instructions alone do not translate choices.

Needs lang-level-mapper, lang-accuracy-reviewer, school-arabic-localizer, owner-web and owner-app review. Author does not self-review.

VERIFIED: fresh public 10/90 shape and English/Arabic titles/descriptions, absence of target fields in those responses, main en/ar fallback code, recorded en-GB decision and all 90 title/objective mapping rows.
NOT VERIFIED: missing seed/curriculum input, actual grammar/exercise correctness/CEFR/EVP coverage, live metadata/vocabulary/guidebook/SRS/locale counts, native Arabic quality, browser/mobile playback or layout, DB target schema state.
NOT RUN: SQL aggregate (remote offline), authenticated exercise reads, full course audit, tests/builds, migrations, merge or deploy.
