# Spanish pronunciation guide

Agent: lang-audio-pronunciation

Scope: pronunciation review for Spanish course text and audio. This is a documentation/reporting guide only. Audio was not heard in this run; playback quality is therefore **not verified**.

## Pronunciation format

- Keep Spanish spelling exactly as the learner-facing text requires, including written accents and the letter ñ. *(from drafts / code where applicable)*
- Use the written accent to mark stress when Spanish orthography requires it; do not remove accents merely because a TTS engine may infer stress. *(from drafts; audio behavior not verified)*
- For words without a written accent, apply normal Spanish stress rules: words ending in a vowel, **n**, or **s** normally stress the penultimate syllable; other endings normally stress the final syllable. *(not verified against a specific platform voice)*
- If a word has an accent mark, that marked vowel carries the lexical stress. *(not verified against a specific platform voice)*
- Treat **ñ** as a distinct Spanish consonant, not as n + y. *(not verified in generated audio)*
- Preserve punctuation because pauses and sentence boundaries can affect spoken output. *(not verified in audio)*
- Do not add IPA unless the platform's learner-facing pronunciation format already uses it. *(from task requirements; platform IPA usage not verified)*

## Audio review checklist

For each Spanish audio item:

1. Confirm the source text exactly matches the intended Spanish text, including **á, é, í, ó, ú, ü, ñ** where required. *(from drafts / not verified against live content)*
2. Confirm lexical stress agrees with the written accent or normal Spanish stress rules. *(audio not heard)*
3. Check that question and exclamation punctuation produces a natural phrase boundary and intonation. *(audio not heard)*
4. Check **r/rr** distinction and avoid treating every r as the same sound. *(audio not heard)*
5. Check **b/v** is not pronounced as an English-style b/v contrast. *(audio not heard)*
6. Check **c/z** according to the course's intended Spanish variety; do not silently mix Spain and Latin-American conventions. *(target variety not verified)*
7. Check **ll/y** according to the course's intended variety. *(target variety not verified)*
8. Check **j/g** before e/i and other context-sensitive spellings. *(audio not heard)*
9. Check **h** is silent where standard Spanish spelling requires it. *(audio not heard)*
10. Check connected speech does not erase word identity or learner-useful boundaries. *(audio not heard)*
11. Check speaking/listening prompts use the same pronunciation convention as vocabulary and lesson text. *(from repository structure; audio not verified)*
12. Record provider, voice/model, licence, commercial-use permission, and permission to store and redistribute the audio. If any item is unknown, write **rights not verified**. *(required policy; no rights were verified in this run)*

## Common TTS mistakes to look for

These are review targets, not claims about a particular engine's observed output:

- Wrong stress when an accent mark is omitted, malformed, or lost during preprocessing.
- English-like treatment of **j**, **v**, **b**, or **r**.
- Incorrect handling of **ñ**, **rr**, or the silent **h**.
- Mixed regional treatment of **c/z** and **ll/y**.
- Incorrect pauses around punctuation or sentence boundaries.
- Misreading abbreviations, numbers, names, URLs, or embedded non-Spanish text.
- Excessive speed that hides syllable boundaries in beginner material.
- Unnatural emphasis caused by markup, capitalization, or surrounding metadata.
- Pronunciation drift when the same vocabulary item appears in different exercise types.
- Any provider/model change that alters pronunciation without a corresponding course-level review.

**Status:** these are proposed QA checks; no TTS output was listened to in this run, so none is marked as observed.

## 20 example words and expected pronunciation notes

| # | Word | Expected pronunciation note |
|---:|---|---|
| 1 | casa | Stress **ca-**; no written accent needed under normal rules. |
| 2 | mamá | Stress on final **má** because of the written accent. |
| 3 | papá | Stress on final **pá** because of the written accent. |
| 4 | teléfono | Stress on **lé**; written accent is required. |
| 5 | música | Stress on **mú**; written accent is required. |
| 6 | español | Stress on final **ñol**; no written accent under normal rules. |
| 7 | niño | Preserve **ñ**; stress on **ni** under normal rules. |
| 8 | mañana | Preserve **ñ**; stress on **ña** under normal rules. |
| 9 | corazón | Stress on final **zón** because of the written accent. |
| 10 | canción | Stress on final **ción** because of the written accent. |
| 11 | árbol | Stress on **ár** because of the written accent. |
| 12 | fácil | Stress on **fá** because of the written accent. |
| 13 | rápido | Stress on **rá** because of the written accent. |
| 14 | también | Stress on final **bién** because of the written accent. |
| 15 | qué | Preserve the written accent in the interrogative/exclamatory form. |
| 16 | porque | Normally no written accent in the conjunction **porque**; distinguish from related forms by context. |
| 17 | pingüino | Preserve **ü** to show that the u is pronounced in **güi**. |
| 18 | perro | Distinguish **rr** from single **r** in pronunciation review. |
| 19 | pero | Distinguish single **r** from **rr** in pronunciation review. |
| 20 | gente | Check the Spanish **g** before **e**; do not use an English hard-g sound. |

## Rights and verification status

- Audio playback: **not heard**.
- Provider/voice/model for any particular deployed Spanish audio: **not verified**.
- Licence and commercial-use permission: **rights not verified**.
- Permission to store and redistribute generated audio: **rights not verified**.
- Regional pronunciation target: **not verified**.

Next review should compare each deployed Spanish audio source against this checklist and record the exact provider, voice/model, licence, commercial-use permission, and storage/redistribution permission before approving any audio.
