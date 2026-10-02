# Spanish A1 Arabic titles and descriptions

WP-ES-A1-REP-03; 2026-10-03. **Arabic: needs native review (G4).**
Unit names follow ARCHITECTURE §12 and lang/ES §4 exactly. Lesson translations are authored here; Spanish target text is retained unchanged in this table for ENG-01.
Source: `docs/agents/reports/alibilal121/spanish-1-course-draft.md` on main; 12 units, 48 lessons. Live read-only preflight confirmed matching IDs/titles/descriptions, all 120 unit/lesson Arabic fields NULL. Course description_ar, level_ar and language_ar are already populated and must remain unchanged.
The migration fills only NULL/empty fields; expected first application: 12 units, 48 lessons, 0 course fields. Re-run: 0 changes. Rollback resets only values equal to this seed, based on the observed NULL preflight; existing course fields are not reset. Check preflight again immediately before apply; if any field differs, stop and reconcile rollback.
Checks: `python3 work/night/make_titles.py` validates all 60 IDs and source strings and runs the exact UPDATE statements in SQLite memory: apply 60, reapply 0, rollback 60, rerollback 0; original populated course text preserved. MySQL integration at report creation: NOT RUN; live execution/backup/verification recorded separately in NIGHT RUN LOG #154. API npm test: NOT RUN for this data-only SQL pack (owner exception). No guidebook or exercise text changes in this WP.

| ID | Spanish title | English title | Current English description | Arabic title | Arabic description |
|---|---|---|---|---|---|
| spa-a1-u01 | Hola y mucho gusto | Hello and Nice to Meet You | Greetings, introductions, courtesy, and choosing tú or usted. | مرحبًا وتشرفنا | التحيات والتعارف والمجاملة واختيار tú أو usted عند المخاطبة. |
| spa-a1-u01-l01 | Saludos básicos | Basic greetings | Hello. Good morning. | التحيات الأساسية | مرحباً. صباح الخير. |
| spa-a1-u01-l02 | Presentarse | Introducing yourself | My name is Ana. What is your name? | التعريف بالنفس | اسمي آنا. ما اسمك؟ |
| spa-a1-u01-l03 | Tú y usted | Informal and formal address: tú and usted | How are you? (formal) | المخاطبة غير الرسمية والرسمية: tú وusted | كيف حالك؟ (صيغة رسمية) |
| spa-a1-u01-l04 | Repaso de saludos | Greetings review | Nice to meet you. See you later. | مراجعة التحيات | سعدت بلقائك. أراك لاحقاً. |
| spa-a1-u02 | Información personal | Personal Information | Give your age, phone number, email, country, city, and language. | المعلومات الشخصية | التعبير عن العمر ورقم الهاتف والبريد الإلكتروني والبلد والمدينة واللغة. |
| spa-a1-u02-l01 | Edad | Age | I am twenty years old. | العمر | عمري عشرون عاماً. |
| spa-a1-u02-l02 | Teléfono | Phone numbers | My phone number is 555 123 456. | رقم الهاتف | رقم هاتفي هو 555 123 456. |
| spa-a1-u02-l03 | País y ciudad | Country and city | I am from Mexico and I live in Madrid. | البلد والمدينة | أنا من المكسيك وأعيش في مدريد. |
| spa-a1-u02-l04 | Correo electrónico | Email addresses | My email is ana@example.com. | البريد الإلكتروني | بريدي الإلكتروني هو ana@example.com. |
| spa-a1-u03 | Familia y personas | Family and People | Talk about family, friends, relationships, and simple descriptions. | العائلة والأشخاص | الحديث عن العائلة والأصدقاء والعلاقات ووصف الأشخاص وصفاً بسيطاً. |
| spa-a1-u03-l01 | Mi familia | My family | My family is big. | عائلتي | عائلتي كبيرة. |
| spa-a1-u03-l02 | Hermanos | Brothers and sisters | I have a brother and a sister. | الإخوة والأخوات | لدي أخ وأخت. |
| spa-a1-u03-l03 | Describir personas | Describing people | My friend is tall and kind. | وصف الأشخاص | صديقي طويل ولطيف. |
| spa-a1-u03-l04 | Repaso familiar | Family review | My mother and father live in the city. | مراجعة العائلة | تعيش أمي وأبي في المدينة. |
| spa-a1-u04 | La vida diaria | Daily Life | Describe routines, days, times of day, and everyday actions. | الحياة اليومية | وصف الروتين والأيام وأوقات اليوم والأنشطة اليومية. |
| spa-a1-u04-l01 | Por la mañana | In the morning | I wake up at seven. | في الصباح | أستيقظ في السابعة. |
| spa-a1-u04-l02 | Trabajo y estudio | Work and study | I work in the morning and study in the afternoon. | العمل والدراسة | أعمل في الصباح وأدرس بعد الظهر. |
| spa-a1-u04-l03 | Frecuencia | Frequency | I always have breakfast at home. | التكرار | أتناول الإفطار دائماً في المنزل. |
| spa-a1-u04-l04 | Rutina completa | A complete routine | Today I work and tomorrow I study. | روتين يومي متكامل | أعمل اليوم وأدرس غداً. |
| spa-a1-u05 | Mi casa | My Home | Name rooms and furniture and describe where things are. | بيتي | تسمية الغرف والأثاث ووصف أماكن الأشياء. |
| spa-a1-u05-l01 | Habitaciones | Rooms | There is a kitchen and a bathroom. | الغرف | يوجد مطبخ وحمّام. |
| spa-a1-u05-l02 | La mesa | The table | The table is in the kitchen. | الطاولة | الطاولة في المطبخ. |
| spa-a1-u05-l03 | Aquí y allí | Here and there | The bed is here and the chair is there. | هنا وهناك | السرير هنا والكرسي هناك. |
| spa-a1-u05-l04 | Mi casa | My home | I live in an apartment with two rooms. | منزلي | أعيش في شقة من غرفتين. |
| spa-a1-u06 | Comida y café | Food and Café | Order food and drinks and talk about likes and simple meals. | الطعام والمقهى | طلب الطعام والمشروبات والحديث عن التفضيلات والوجبات البسيطة. |
| spa-a1-u06-l01 | Pedir una bebida | Ordering a drink | I want a coffee, please. | طلب مشروب | أريد قهوة من فضلك. |
| spa-a1-u06-l02 | Hablar de gustos | Talking about preferences | I like fruit. | الحديث عن التفضيلات | أحب الفاكهة. |
| spa-a1-u06-l03 | Una comida sencilla | A simple meal | I want chicken with rice. | وجبة بسيطة | أريد دجاجاً مع الأرز. |
| spa-a1-u06-l04 | En el café | At the café | The bill, please. | في المقهى | الحساب من فضلك. |
| spa-a1-u07 | La ciudad y las direcciones | The City and Directions | Find places in town and ask for or give simple directions. | المدينة والاتجاهات | معرفة أماكن المدينة والسؤال عن الاتجاهات وإعطاء إرشادات بسيطة. |
| spa-a1-u07-l01 | Preguntar dónde | Asking where | Where is the station? | السؤال عن المكان | أين المحطة؟ |
| spa-a1-u07-l02 | A la derecha | On the right | The pharmacy is on the right. | إلى اليمين | الصيدلية على اليمين. |
| spa-a1-u07-l03 | Cerca y lejos | Near and far | The supermarket is nearby. | قريب وبعيد | المتجر الكبير قريب. |
| spa-a1-u07-l04 | Moverse por la ciudad | Getting around the city | I go to the bank after work. | التنقّل في المدينة | أذهب إلى البنك بعد العمل. |
| spa-a1-u08 | Compras y ropa | Shopping and Clothes | Buy clothes, ask the price, choose colors and sizes. | التسوق والملابس | شراء الملابس والسؤال عن الأسعار واختيار الألوان والمقاسات. |
| spa-a1-u08-l01 | Elegir una prenda | Choosing clothes | I want this red T-shirt. | اختيار الملابس | أريد هذا القميص الأحمر. |
| spa-a1-u08-l02 | Preguntar el precio | Asking the price | How much does this dress cost? | السؤال عن السعر | كم ثمن هذا الفستان؟ |
| spa-a1-u08-l03 | La talla | Sizes | A large size, please. | المقاس | مقاس كبير من فضلك. |
| spa-a1-u08-l04 | Colores y precio | Colors and prices | The shoes are blue, but they are expensive. | الألوان والأسعار | الحذاء أزرق لكنه غالي الثمن. |
| spa-a1-u09 | Tiempo libre y planes | Free Time and Plans | Talk about hobbies, invitations, abilities, and simple plans. | وقت الفراغ والخطط | الحديث عن الهوايات والدعوات والقدرات والخطط البسيطة. |
| spa-a1-u09-l01 | Aficiones | Hobbies | I like reading and listening to music. | الهوايات | أحب القراءة والاستماع إلى الموسيقى. |
| spa-a1-u09-l02 | Invitar a alguien | Inviting someone | Do you want to watch a movie? | دعوة شخص | هل تريد مشاهدة فيلم؟ |
| spa-a1-u09-l03 | Habilidad | Abilities | I can dance a little. | القدرات | أستطيع الرقص قليلاً. |
| spa-a1-u09-l04 | Plan | Plans | This weekend I am going to travel. | الخطط | سأسافر في نهاية هذا الأسبوع. |
| spa-a1-u10 | Salud y necesidades | Health and Needs | Describe simple symptoms, ask for help, and speak at a pharmacy. | الصحة والاحتياجات | وصف الأعراض البسيطة وطلب المساعدة والتحدّث في الصيدلية. |
| spa-a1-u10-l01 | Síntomas | Symptoms | My head hurts. | الأعراض | رأسي يؤلمني. |
| spa-a1-u10-l02 | Pedir ayuda | Asking for help | I need help, please. | طلب المساعدة | أحتاج إلى مساعدة من فضلك. |
| spa-a1-u10-l03 | En la farmacia | At the pharmacy | I need a pharmacy. | في الصيدلية | أحتاج إلى صيدلية. |
| spa-a1-u10-l04 | Hablar con el médico | Talking to the doctor | I am ill today. Can you help me? | التحدّث مع الطبيب | أنا مريض اليوم. هل يمكنك مساعدتي؟ |
| spa-a1-u11 | Viajes y situaciones reales | Travel and Real Situations | Handle a hotel, station, airport, ticket, and basic travel problem. | السفر والمواقف الحقيقية | التعامل مع الفندق والمحطة والمطار والتذاكر ومشكلات السفر البسيطة. |
| spa-a1-u11-l01 | En el hotel | At the hotel | I have a reservation. | في الفندق | لدي حجز. |
| spa-a1-u11-l02 | En la estación | At the station | I want a ticket to Madrid. | في المحطة | أريد تذكرة إلى مدريد. |
| spa-a1-u11-l03 | Encontrar la salida | Finding the exit | Where is the exit? | العثور على المخرج | أين المخرج؟ |
| spa-a1-u11-l04 | Viajar mañana | Traveling tomorrow | The train leaves tomorrow at eight. | السفر غداً | يغادر القطار غداً في الثامنة. |
| spa-a1-u12 | Repaso A1 y situaciones reales | A1 Review and Real-Life Tasks | Integrate the A1 language needed for introductions, routines, food, town, health, and travel. | مراجعة A1 والمهام الحياتية | تطبيق لغة المستوى A1 في التعارف والروتين والطعام والمدينة والصحة والسفر. |
| spa-a1-u12-l01 | Presentación A1 | A1 introductions | Hello, my name is Ana and I am from Mexico. | التعارف في A1 | مرحباً، اسمي آنا وأنا من المكسيك. |
| spa-a1-u12-l02 | Vida diaria A1 | A1 daily life | I work in the morning, but I study in the afternoon. | الحياة اليومية في A1 | أعمل في الصباح لكنني أدرس بعد الظهر. |
| spa-a1-u12-l03 | Necesidades A1 | A1 needs | I want a coffee because I am cold. | الاحتياجات في A1 | أريد قهوة لأنني أشعر بالبرد. |
| spa-a1-u12-l04 | Situación final | The final situation | I have a question. Can you repeat, please? | الموقف الختامي | لدي سؤال. هل يمكنك التكرار من فضلك؟ |
