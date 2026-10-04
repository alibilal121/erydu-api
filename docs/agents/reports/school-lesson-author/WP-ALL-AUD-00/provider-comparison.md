# Audio provider comparison — WP-ALL-AUD-00

Research date 2026-10-03. Research only: **zero provider API calls, zero audio generated, zero purchases**. Choice, model/voices and spending limit belong to the owner. Listed prices are observed public USD rates; region, model, tax, promotion and account contract can change them.

## Commercial-use evidence

| Provider | Short exact quote and primary source | Meaning / limit |
|---|---|---|
| Google Cloud | “Generated Output is Customer Data.” [Service-specific terms §20(a)](https://cloud.google.com/terms/service-terms) | General generative-output clause, **not verified as the controlling licence for every classic TTS model**. TTS FAQ fetch failed with Internal Error at both cloud.google.com and docs.cloud.google.com. Explicit classic-TTS commercial audio redistribution wording NOT VERIFIED; owner must confirm chosen product/voice terms before release. |
| Azure Speech | “For Customers of the paid tier TTS Service only” … “including for commercial purposes.” [Microsoft Azure MCA product terms, TTS output-use rights](https://www.microsoft.com/licensing/terms/productoffering/MicrosoftAzure/MCA) | Explicit paid-tier right for prebuilt neural audio, conditional on input rights and agreement. Do not treat F0 as permission to release commercial course audio. Custom/cloned voices have separate requirements. |
| ElevenLabs | “All paid plans include a commercial license, provided you're not using Beta Services.” [Official licensing help](https://help.elevenlabs.io/hc/en-us/articles/13313564601361-Can-I-publish-the-content-I-generate-on-the-platform) | Free content is noncommercial, attribution required; paid content must comply with input rights/terms/policy. Beta is excluded. Verify chosen model's production status and each library voice's terms; no cloned voice chosen here. |

This is a source check, not a legal opinion or purchase approval. A free quota and a commercial licence are distinct.

## Price per million input characters

| Product / model | Observed USD / million | Free allowance / qualification | Evidence |
|---|---:|---|---|
| Google Standard / WaveNet | $4 | 4M characters per month, billing enabled | [Current pricing table](https://cloud.google.com/text-to-speech/pricing), lines 46–53 |
| Google Neural2 | $16 | 1M per month | Same pricing table |
| Google Chirp 3 HD | $30 | 1M per month | Same pricing table, lines 38–42 |
| Google Studio | $160 | 1M per month | Same pricing table |
| Azure prebuilt neural | **NOT VERIFIED** | F0 neural 0.5M per month; commercial release right above specifies paid tier | [Official pricing](https://azure.microsoft.com/en-us/pricing/details/speech/), lines 1407–1416 / 1505: paid rates displayed as $- placeholders |
| Eleven API v3 / v2 Multilingual | **$80 derived** from $0.08 / 1K | Observed API free allowance 10,000 characters for these models; free not commercial | [Fresh-open API pricing](https://elevenlabs.io/pricing/api), lines 75–123 / 543–609 |
| Eleven API Flash / Turbo; v3 Conversational | **$40 derived** from $0.04 / 1K | API page shows 20,000 free characters for these models; free not commercial | Same API page, lines 96–145 / 572–639 |
| Eleven API v4 Turbo | $40 regular; **$11 promotional derived** from $0.011 / 1K through Oct 12 | Promotion/model status/contract must be confirmed before selection | Same API page, lines 52–72 |

Eleven Creative subscription credits are a different billing presentation from the API character rate; do not divide a subscription into a guaranteed unit rate. A search-index copy showed older $0.10/$0.05 API rates, while freshly opened page showed $0.08/$0.04: this report uses the freshly read page. Billing eligibility, minimum top-up, voice multipliers and account-specific charges are NOT VERIFIED. Google counts spaces and SSML markup except mark; use provider billing rules rather than UTF-8 byte length. [Google pricing](https://cloud.google.com/text-to-speech/pricing).

## Language / voice evidence

| Provider | Verified documented examples | Remaining selection |
|---|---|---|
| Google | ar-XA-Standard-A/B; cmn-CN-Standard-A/B; ja-JP-Wavenet-B/C; es-ES-Wavenet-E; tr-TR-Standard-A/B; ko-KR-Neural2-A/C | [Official voice catalogue](https://docs.cloud.google.com/text-to-speech/docs/list-voices-and-types). These are availability examples, not quality recommendations. Two suitable voices per language and deployment region must be chosen and auditioned. |
| Azure | ar-SA-ZariyahNeural / HamedNeural; es-ES-ElviraNeural; ja-JP-NanamiNeural; zh-CN-YunfengNeural | [Official language/voice table](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts). More dialects/models are listed; no app availability call was made. |
| ElevenLabs | Multilingual v2 lists en, es, zh, ar, tr, fr, de, ja, ko among 29 languages; Flash v2.5 covers those plus others | [Official model docs](https://elevenlabs.io/docs/overview/models). No voice ID selected; native accent and production rights must be checked. New-model marketing language count is not evidence of correct es-ES pronunciation. |

Exact Google/Azure voice IDs for English, French and German were not individually enumerated in this run; mark their chosen-voice shortlist NOT VERIFIED rather than inventing IDs. A locale label does not certify dialect, pedagogy or pronunciation.

## Pronunciation tests, not promises

- Arabic: submit fully vowelled MSA and an unvowelled comparison after approval. Check short vowels, shadda, long vowels, hamza, final endings, gender/address, numbers and whether the voice preserves meaning. Catalogue support is verified; **short-vowel accuracy NOT VERIFIED for all providers**.
- Mandarin: check four tones, neutral tones, third-tone sandhi, 一 / 不 changes, dates/counting and phrasing. Use simplified characters and intended zh-CN locale; **tone accuracy NOT VERIFIED**.
- Japanese: compare 橋 / 箸 in context, mora length, gemination, question intonation and compounds. **Pitch-accent accuracy NOT VERIFIED**; a natural voice does not certify the learner's target accent.
- Spanish: inspect Spain register and vosotros, ñ, written stress, consonants and polite questions. French liaison, German umlauts/ß, Turkish dotted/dotless i and Korean batchim also need native listeners.
- Google documents pinyin for Chinese and yomigana for Japanese in phoneme controls; support is voice/model-dependent. [SSML docs](https://docs.cloud.google.com/text-to-speech/docs/ssml), lines 559–567. Azure documents locale-dependent phoneme/custom-lexicon controls. [Pronunciation docs](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-synthesis-markup-pronunciation). These controls were not exercised and do not establish Arabic-vowel or Japanese-accent quality.

## Approved-later sample plan

Nine languages × ten original candidate sentences below = 90 texts. After owner provider/budget approval and native text review: two licensed voices, normal and slow versions, same text per provider. This gives 360 files per provider, 1,080 across three providers. Slow speech must remain natural; do not assume every model supports the same SSML controls. The sample texts are audition material, not additions to live courses.

Native reviewers score meaning/pronunciation (pass/fail), naturalness/pace (1–5), dialect/register and clipping. A meaning-changing vowel, tone, accent or word error fails that voice/text even if average quality is high. Retain exact input, locale, model/voice ID, settings, date, commercial-term snapshot, billed units/cost, file hash and reviewer in an audio manifest. Architecture output target: MP3/OGG mono, ≤128 kbps, normalized loudness, no clipping, ≤1s leading silence.

Proposed cost formula: billed input units × per-million rate / 1,000,000, then add regeneration, storage/egress/tax as applicable. Count every repeated voice/speed generation; do not count only the 90 unique texts. Exact billed units and total cost **NOT VERIFIED / NOT RUN**; no budget cap invented.


### es-ES

1. Hola, buenos días.
2. Me llamo Ana. ¿Cómo te llamas?
3. ¿Cómo está usted?
4. Vosotros tenéis una reserva.
5. El niño quiere un café.
6. Estoy en casa, pero soy de Madrid.
7. ¿Cuánto cuesta esta camiseta?
8. El tren sale a las ocho.
9. Quiero pollo con arroz, por favor.
10. ¿Puede repetir la pregunta?

### zh-CN

1. 你好。
2. 我很好，你呢？
3. 妈妈买米。
4. 我要一个苹果。
5. 他不是老师。
6. 我有两本书。
7. 今天是星期三。
8. 银行在哪儿？
9. 请给我一杯水。
10. 我们明天去学校。

### en-GB

1. Hello, nice to meet you.
2. My name is Anna.
3. Could you repeat that, please?
4. I live in a small city.
5. The train leaves at eight thirty.
6. I would like a glass of water.
7. There are three books on the table.
8. I read it yesterday, and I will read it again.
9. Is this your coat?
10. Please write your name and address.

### ar

1. مَرْحَبًا، كَيْفَ حَالُكَ؟
2. اِسْمِي عَلِيٌّ.
3. هَذِهِ مَدْرَسَةٌ جَدِيدَةٌ.
4. عَلِمَ الطَّالِبُ الجَوَابَ.
5. عَلَّمَ المُدَرِّسُ الطَّالِبَ.
6. أُرِيدُ كُوبًا مِنَ المَاءِ.
7. أَيْنَ مَحَطَّةُ القِطَارِ؟
8. عِنْدِي كِتَابَانِ.
9. يَخْرُجُ القِطَارُ السَّاعَةَ 8.
10. هَلْ يُمْكِنُكَ تَكْرَارُ السُّؤَالِ؟

### tr-TR

1. Merhaba, nasılsınız?
2. Benim adım Ayşe.
3. İstanbul'da yaşıyorum.
4. Ilık su istiyorum.
5. Bugün hava çok güzel.
6. Şu küçük çantanın fiyatı ne kadar?
7. Saat sekizde tren kalkıyor.
8. Bir çay, lütfen.
9. Okula otobüsle gidiyorum.
10. Soruyu tekrar eder misiniz?

### fr-FR

1. Bonjour, comment allez-vous ?
2. Je m'appelle Marie.
3. J'habite à Paris.
4. Je voudrais un verre d'eau.
5. Les amis arrivent demain.
6. Il y a trois livres sur la table.
7. Où est la gare ?
8. Le train part à huit heures.
9. Combien coûte cette chemise ?
10. Pouvez-vous répéter la question ?

### de-DE

1. Guten Morgen, wie geht es Ihnen?
2. Ich heiße Anna.
3. Ich wohne in Berlin.
4. Ich möchte ein Glas Wasser.
5. Die Straße ist sehr groß.
6. Wo ist der Bahnhof?
7. Der Zug fährt um acht Uhr.
8. Wie viel kostet dieses Hemd?
9. Ich habe zwei Bücher.
10. Können Sie die Frage wiederholen?

### ja-JP

1. こんにちは。
2. 私の名前はあきです。
3. 東京に住んでいます。
4. 水をください。
5. 橋を渡ります。
6. 箸を使います。
7. 駅はどこですか。
8. 電車は八時に出ます。
9. 本が三冊あります。
10. もう一度言ってください。

### ko-KR

1. 안녕하세요.
2. 제 이름은 민수입니다.
3. 서울에 살아요.
4. 물 한 잔 주세요.
5. 학교에 가요.
6. 책이 세 권 있어요.
7. 기차역이 어디예요?
8. 기차는 여덟 시에 출발해요.
9. 이 옷은 얼마예요?
10. 다시 말해 주세요.

## Verified / not verified

VERIFIED: primary pricing/terms/catalogue pages read, price-unit arithmetic, nine sets of ten authored audition candidates. NOT VERIFIED: classic Google TTS commercial redistribution grant, Azure paid numeric rate, account pricing/voice terms, native text accuracy, dialect/vowels/tones/pitch accent, any generated output. NOT RUN: provider calls, listening tests, builds, migrations, merge or deploy. Owner must choose provider, licensed model/voices and budget; lang-accuracy-reviewer / school-arabic-localizer must review text and later samples.
