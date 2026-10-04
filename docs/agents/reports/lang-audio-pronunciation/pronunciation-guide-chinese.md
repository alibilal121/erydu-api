# Chinese pronunciation guide — lang-audio-pronunciation

Status: pronunciation-reference proposal. This guide defines what the written pronunciation should represent and what a reviewer should check. It does **not** claim that any repository audio has been heard or verified.

## 1. Format

- Use **Simplified Chinese characters** as the source text.
- Store pronunciation as **Hanyu Pinyin with tone marks** when the platform has a pronunciation field, matching the existing HSK1 data convention. **from code**
- Keep word-level Pinyin together unless a space is needed for clarity between lexical words, e.g. `méi guānxi`. **from code**
- Mark the four Mandarin lexical tones with tone marks: **1st** macron (ā), **2nd** acute (á), **3rd** caron (ǎ), **4th** grave (à).
- A syllable without a tone mark is a **neutral tone** where appropriate, e.g. `ma`, `de`, `zi` in unstressed particles/suffixes. Do not invent a fifth numbered tone when the intended reading is neutral.
- Do not replace tone marks with tone numbers unless a consuming UI explicitly requires numbered tones.
- The existing HSK1 seed uses `lang: zh-CN` for speaking metadata and stores Pinyin such as `nǐ`, `hǎo`, `bù kèqi`, and `Hànyǔ`. **from code**

### Tone-sandhi review rules

Written dictionary-style Pinyin is the reference pronunciation notation; the audio reviewer should additionally check natural Mandarin sandhi:

1. **Third tone + third tone:** the first syllable is normally realized with a rising second-tone-like contour in connected speech, while the written Pinyin may remain third tone (e.g. `nǐ hǎo` is commonly realized approximately [ní hǎo]). Do not rewrite the canonical spelling solely because of sandhi.
2. **不 (bù):** before a fourth-tone syllable, it is normally pronounced with a second-tone value (e.g. `bú shì`). The repository's HSK1 data writes `bù` in isolation and `bú kèqi` in `不客气`, so both isolated and contextual forms must be handled deliberately. **from code**
3. **一 (yī):** its tone changes in connected speech according to the following syllable. Review the contextual audio rather than assuming the isolated first tone will be used everywhere.
4. Neutral-tone syllables should remain short and unstressed rather than receiving an artificial full lexical tone.

These are pronunciation-review expectations, not claims about the current generated audio. **not heard**

## 2. Audio review checklist

For every Chinese word or sentence with an audio reference:

- [ ] The spoken text exactly matches the intended Simplified Chinese text.
- [ ] Locale is Mandarin Chinese / `zh-CN` where the product expects that locale.
- [ ] Each lexical syllable has the intended initial/final and lexical tone.
- [ ] Third-tone sandhi is natural in connected speech without changing the written reference Pinyin.
- [ ] `不` has the correct contextual realization.
- [ ] `一` has the correct contextual realization.
- [ ] Neutral-tone particles/suffixes are unstressed where appropriate.
- [ ] No English-style stress pattern is imposed on every syllable.
- [ ] Speech rate is comfortable for the target course level; slow learner audio should remain natural rather than unnaturally segmented.
- [ ] Pauses follow phrase boundaries and do not split a lexical word unnaturally.
- [ ] No clipping, missing syllables, repeated syllables, obvious artefacts, or abrupt start/end.
- [ ] Audio format, duration, and bitrate match the product's approved delivery standard.
- [ ] Provider, exact voice/model, generation date, licence, commercial-use permission, and storage/redistribution permission are recorded.
- [ ] If any rights item is unknown, write **rights not verified**.
- [ ] If the agent cannot listen to the file, write **not heard** and **not verified** rather than approving it.

## 3. Common TTS mistakes to check for

These are **review targets**, not observed defects in a particular file:

- Misreading a character with a context-dependent pronunciation.
- Flattening all tones toward a single pitch pattern.
- Producing a full third-tone contour on every third-tone syllable even in normal connected speech.
- Failing to apply contextual tone changes for `不` and `一`.
- Giving neutral-tone syllables too much duration or pitch prominence.
- Making every syllable equally stressed, producing a robotic rhythm.
- Over-separating Chinese words because the source text has spaces used only as learning tokens.
- Mispronouncing proper names, place names, or compounds because character-by-character reading was used.
- Reading punctuation as a long pause when the intended phrase boundary is shorter.
- Applying an incorrect Mandarin locale/voice to Chinese text.
- Producing a pronunciation that matches the Pinyin string but not the Chinese source text because of a text-to-audio mismatch.
- Changing speed or pitch enough to obscure tone contrasts.
- Using a voice/version whose pronunciation differs from a previously approved sample without recording the change.

## 4. Twenty HSK1 examples

The expected notes below follow the repository's existing HSK1 Pinyin data. **from code**

| # | Word | Expected Pinyin | Pronunciation note |
|---:|---|---|---|
| 1 | 你 | nǐ | 3rd tone; in `nǐ hǎo`, check natural 3rd-tone sandhi |
| 2 | 好 | hǎo | 3rd tone; avoid an exaggerated full dipping contour in fluent speech |
| 3 | 谢谢 | xièxie | first syllable 4th tone; second syllable neutral |
| 4 | 不客气 | bú kèqi | `不` is written `bú` here before 4th-tone `kè`; `qi` is neutral |
| 5 | 对不起 | duìbuqǐ | `duì` 4th, `bu` neutral, `qǐ` 3rd |
| 6 | 没关系 | méi guānxi | `méi` 2nd, `guān` 1st, `xi` neutral |
| 7 | 我 | wǒ | 3rd tone; check context rather than forcing a long isolated dip |
| 8 | 什么 | shénme | `shén` 2nd; `me` neutral |
| 9 | 名字 | míngzi | `míng` 2nd; `zi` neutral |
| 10 | 老师 | lǎoshī | 3rd + 1st; check connected-speech realization of `lǎo` |
| 11 | 学生 | xuésheng | 2nd + neutral |
| 12 | 汉语 | Hànyǔ | 4th + 3rd; preserve the lexical contrast |
| 13 | 北京 | Běijīng | 3rd + 1st; avoid an artificial isolated full third-tone contour |
| 14 | 一 | yī | isolated/citation form is 1st tone; check contextual sandhi in phrases |
| 15 | 中国 | Zhōngguó | 1st + 2nd; maintain both tone contours clearly |
| 16 | 苹果 | píngguǒ | 2nd + 3rd; check natural third-tone realization |
| 17 | 水 | shuǐ | 3rd tone; distinguish `sh` from `x`/other initials |
| 18 | 火车站 | huǒchēzhàn | 3rd + 1st + 4th; preserve all three tone targets |
| 19 | 看见 | kànjiàn | 4th + 4th; both syllables should retain clear falling contours |
| 20 | 学校 | xuéxiào | 2nd + 4th; distinguish `x` from English-like /sh/ and keep final 4th tone |

## 5. Verification status

The repository establishes a Chinese HSK1 Pinyin convention and contains direct TTS URLs using the StreamElements `Zhiyu` voice. **from code**

This guide does **not** establish that the current TTS output has correct tones, stress/prosody, speed, text alignment, or legal rights. This agent cannot listen to audio or access the server. Those items remain **not heard**, **not verified**, and **rights not verified** until an appropriate human/audio-rights review is performed.

Next reviewer action: listen to representative word, phrase, sentence, and speaking-reference samples across all HSK1 units; compare them with the written Chinese and Pinyin; then record provider/voice/licence/storage rights evidence before any audio is approved.
