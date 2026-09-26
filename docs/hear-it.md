# Hear it — real-speech clip library

Learners search a word or phrase and watch real people say it. The video jumps to the moment the word is said and stops at the end of the sentence. Admins build the library in the admin panel, and lessons can use any clip as an exercise.

## Branches

| Repo | Branch | Built on |
|---|---|---|
| erydu-api | `feat/hear-it` | `feat/hsk1-pilot` |
| daybook-admin | `feat/hear-it` | `main` |
| daybook-web | `feat/hear-it` | `feat/nav-cleanup` |
| daybook-app | `feat/hear-it` | `feat/nav-cleanup` |

Merge order: the HSK1 and nav branches first, then these.

## Admin guide

1. **Learning → Hear it clips → Add video.**
   - Paste a YouTube link **or** upload an MP4/WebM (max 50 MB, stored in `/media/video`).
   - Pick the language and the **usage rights**.
   - Tick the confirmation box. Only add videos you own, have permission for, or that are Creative Commons.
2. **Import subtitles.**
   - Choose an `.srt` or `.vtt` file. *Replace* swaps all lines; *Add* appends them. *Shift* moves every line by N seconds.
   - Subtitles must be files you made or were given. The system never copies subtitles from YouTube automatically.
3. **Fix lines:**
   - ▶ plays a line.
   - "start" / "end" set its time to where the video is now.
   - "Add line at …" adds one at the playhead.
   - You can add a translation and pinyin/transliteration to each line.
   - Then click **Save lines**.
4. **Publish.** Only published videos appear to learners. Unpublish any time.
5. **Lessons (Studio):**
   - Add a **Video clip** exercise → **Choose a clip** (search, preview, Use).
   - Click "Ask *What did they say?*" or "Ask *What does it mean?*". Answer options are filled from other lines of the same video; edit them freely.
   - The lesson keeps its own copy of the clip, so editing or deleting the library later never breaks a lesson.
6. **Vocabulary manager:** a 🎬 badge shows how many published clips contain each word. Use it to spot words that still need clips.

Tip: for Chinese, one short sentence per line gives the best results.

## For learners

- **Learning → Hear it**, the "Hear it" button in Word review and on Vocabulary cards, and "Hear it" chips shown after answering exercises that list `metadata.words` (all HSK1 exercises do).
- **Controls:** Replay, 0.75× speed, previous/next, translation and pinyin toggles (remembered), "More context" (the lines before and after).
- **Web keyboard shortcuts:** Space/R replay, ←/→ previous/next, S slow.

## How search works (all languages)

`services/clips/text.js`:
- **Chinese, Japanese, Thai, Lao, Khmer and Myanmar** match as a substring. There are no spaces, and word splitters disagree on word boundaries.
- **Every other language** matches whole words, using `Intl.Segmenter`.
- **Folded before comparing:** accents (é=e), Arabic harakat, tatweel and alef/ya variants, Hebrew points, full-width characters, and Turkish İ/ı.
- The matched part is highlighted in the original text, keeping its accents and harakat.
- Results show short lines first, at most 3 per video before the rest (so one long video can't flood them), paged 20 at a time.

## API

| Endpoint | Who | Purpose |
|---|---|---|
| `GET /api/clips/search?q=&lang=&limit=&offset=` | public, 60/min/IP | Published lines with highlight ranges |
| `GET /api/clips/segments/:id?context=2` | public | One line plus surrounding lines |
| `GET /api/clips/languages` | public | Languages that have published clips |
| `/api/admin/clips/videos` (GET, POST), `/videos/:id` (GET, PUT, DELETE) | admin | Manage videos |
| `POST /api/admin/clips/videos/:id/subtitles` | admin | Import SRT/VTT |
| `PUT /api/admin/clips/videos/:id/segments` | admin | Save edited lines |
| `GET /api/admin/clips/search`, `POST /api/admin/clips/coverage` | admin | Picker (drafts included), word counts |

**Lesson exercise format:** `type: 'clip'`, multiple-choice `options` / `correct_answer`, and `metadata.clip = { segment_id, start_ms, end_ms, text, translation, romanization, lang, video: { source, youtube_id, media_url, title } }`.

## Deploy

```bash
# API
mysql -u <user> -p <db> < migrations/013_hear_it_clips.sql   # adds 2 tables, nothing else
node scripts/add-i18n-platform-refactor.js                    # dry run: lists missing labels
node scripts/add-i18n-platform-refactor.js --apply
# restart the API, then build/deploy admin + web as usual; release the Flutter app
```

## Verified

- **API:** 41 Jest tests (subtitle parser; search in Chinese, Japanese, Thai, Arabic, English, Spanish and Turkish; service), plus a full HTTP run on MariaDB 10.11: create → import → edit → publish → search → context → delete cascade.
- **Admin in a real browser against that API:** add video, import SRT, edit, publish, search tester; the Studio Video clip exercise saved with its clip snapshot.
- **Web in a real browser against that API:** search, highlight, playback stops at the end of the line (±0.1 s), next/previous and arrow keys, phone layout, the lesson clip exercise (text hidden until answered), Hear it chips and sheet, and the `match` alias.
- **Flutter:** `flutter analyze` shows no new issues. Widget tests cover search, highlight/caption, next clip, the translation toggle, more context and the empty state. The Flutter web build compiles.
- **Not verified here:** real YouTube playback (blocked in this environment) and running on a physical phone.
