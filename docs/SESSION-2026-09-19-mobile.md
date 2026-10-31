# Session Log — 2026-09-19 (Flutter parity pass)

**Scope:** React↔Flutter parity. Profile, school block-based lesson, reward screen,
subject page, WebView for custom-layout lessons. Backend endpoint audit.

**Backups:** every patched Flutter file has a `.bak` sibling.

---

## 1. Backend endpoint audit — corrections

Four wrong paths in the original Flutter plan vs. real routes:

| Plan said | Real path |
|---|---|
| GET /api/home/summary | GET /api/home-summary/ |
| POST /api/push/register-token | POST /api/learning/push/register |
| GET /api/practice/radio/episodes | GET /api/radio/episodes |
| GET /api/roleplay/scenarios | GET /api/practice/roleplay/scenarios |

i18n confirmed at **3,062 Arabic keys**. Catch-all returns **404**.

## 2. Design tokens — dark palette completed

Missing from the plan: darkSlate #91A39B, darkMute #71857D, darkLine #22302B,
darkSky #6DB6EA, darkAmber #F0B760, darkViolet #A48FFF.

## 3. Flutter — Profile screen (React parity)

`lib/screens/profile/profile_screen.dart` — rewrite: cover gradient + dashed emerald
border + camera button, colored stat icons, 672px max-width, hairline dividers.

## 4. Flutter — School block-based lesson flow

Models: `SchoolBlock`, extended `SchoolLessonDetail` with `blocks`. Extended
`SchoolLesson` and `SchoolUnit` with progress fields. API: `saveBlockAnswer` /
`getBlockAnswers`. Rewrote `lesson_screen.dart` with block renderer registry,
retry mode, review panel, FinishBar.

## 5. Flutter — Reward screen (React parity)

Score line, XP/gems cards, quests, new location, 3-step indicator, next-lesson,
retry-wrong, review, map/subjects buttons. All callbacks nullable.

## 6. Flutter — Subject page (React parity)

Hero card, continue card, filter pills with counts, accordion units with progress,
lesson tiles with `مخصص` badge. Taps route to native or WebView.

## 7. WebView lesson screen

`lib/features/school/screens/lesson_webview_screen.dart` — new. Loads React lesson
in WebView, injects JWT to localStorage (same pattern as Adventure). Custom-layout
lessons open here for 100% parity; others stay native. Not available on Flutter Web.

## 8. Files changed

Flutter: `profile_screen.dart`, `school_models.dart`, `school_api.dart`,
`school_provider.dart`, `lesson_screen.dart`, `lesson_reward_screen.dart`,
`subject_home_screen.dart`, `lesson_webview_screen.dart`,
`book_reader_screen.dart`, `app.dart`.

API: none. Web: none.

## 9. Known limitations

- WebView lesson not testable on Chrome (webview_flutter limitation).
- Reward screen `onSeeMap` / `onBackToSubjects` not wired from `lesson_screen.dart`.
- Subject page doesn't auto-refresh after returning from a lesson.

## 10. Pending decisions

Tab structure, IAP model, Settings screen parity, School home page parity.

End of session log.
