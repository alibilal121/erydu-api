# First-time learner onboarding friction report

Date: 2026-10-02
Agent: lang-onboarding
Issue: TASK lang-onboarding: walk through first-time learner onboarding and list friction (#114)

## Scope and verification

Read-only inspection of the current repository code on the default branches for:
- `erydu-api`: `routes/languageRoutes.js`, `routes/enrollRoutes.js`, `routes/courseTreeRoutes.js`, plus the agent governance documents.
- `daybook-web`: `src/App.jsx`, `src/pages/auth/Register.jsx`, `src/pages/onboarding/LanguagePicker.jsx`.
- `daybook-app`: `lib/screens/onboarding/onboarding_flow.dart`, `app_intro_screen.dart`, and `daily_goal_screen.dart`.

Live server, live database, production analytics, and a real-device/browser walkthrough were not verified. Tap counts below are code-path estimates, not observed user measurements.

## Learner path

### Web

1. Public registration is available at `/register`.
   - Learner enters username, email, and password.
   - The form calls the auth registration flow and then navigates to `/`.
   - Verified in `daybook-web/src/pages/auth/Register.jsx`.
2. The application route gate checks `needsOnboarding`.
   - If true, a signed-in learner is redirected to `/welcome`.
   - Verified in `daybook-web/src/App.jsx`.
3. `/welcome` renders `LanguagePicker`.
   - Learner sees available languages, selects one, and taps “Start learning”.
   - The picker sets the learning language, requests `/learning/courses`, finds the first course matching the selected language, stores its course id, and navigates directly to `/learn/:courseId`.
   - If the course request or match fails, it falls back to `/learn`.
   - Verified in `daybook-web/src/pages/onboarding/LanguagePicker.jsx`.
4. The course page can lead to the lesson route.
   - The API's learn-path logic identifies the first incomplete lesson as `activeLessonId`.
   - Verified in `erydu-api/routes/enrollRoutes.js`.

Estimated minimum web interaction count after successful registration: **2 learner actions after account creation** (select language, start learning) before the first course page is opened. Reaching the first lesson requires an additional learner action unless the course page itself presents an immediate lesson CTA. That final UI behavior was not verified.

### App

1. First-run flow opens `OnboardingFlow`.
2. The app intro is a five-slide feature tour.
   - The learner may swipe through the slides or use Next; Skip exits immediately.
   - The last slide advances to daily-goal setup.
   - Verified in `daybook-app/lib/screens/onboarding/app_intro_screen.dart`.
3. Daily goal is configured before the onboarding flow completes.
   - The selected goal is persisted only at the end of the goal screen.
   - Verified in `daybook-app/lib/screens/onboarding/daily_goal_screen.dart` and the flow comments.
4. The exact language-selection screen and the transition from this onboarding flow to first lesson were not located in the inspected app files, so the app's complete tap count to first lesson is **not verified**.

The app therefore has a clearly verified **intro + daily-goal gate before the learner reaches the normal post-onboarding experience**, which is a larger first-run burden than the web language-selection path.

## Eight improvements ranked by impact

### 1. Put language choice before or inside the shortest first-lesson path
**Impact: highest.**
The web picker already jumps from language selection to the first matching course. Preserve that direct path and make the first lesson the primary CTA from the course page. Avoid routing new learners through unrelated home surfaces.

**Owner:** owner-web + owner-app
**Done when:** a new learner can select a language and reach the first lesson with one clearly dominant next action, with parity across web and app.

### 2. Make “first lesson” the explicit onboarding success target
The current web picker says “Start learning” but navigates to a course page, while the requirement is reaching a first lesson quickly. The API already computes `activeLessonId`; expose or consume that state so the UI can make the first incomplete lesson the obvious destination.

**Owner:** owner-api (contract issue if needed), owner-web, owner-app
**Done when:** the first post-language destination is deterministic and visibly points to the first incomplete lesson.

### 3. Remove the mandatory app feature tour from the critical path
The app intro is five slides and is positioned before daily-goal setup. It is useful orientation, but it delays configuration and learning. Keep it skippable and consider defaulting to the shortest path for first-time learners.

**Owner:** owner-app
**Done when:** a new learner can skip the tour without losing required setup and can proceed directly to language/learning setup.

### 4. Defer daily-goal setup until after first learning success
The app currently persists onboarding completion at the end of the daily-goal step. A goal is useful, but it should not compete with the first-lesson activation moment.

**Owner:** owner-app
**Done when:** a learner can reach and complete a first lesson before being required to configure a daily goal, while the goal remains available afterward.

### 5. Eliminate silent course-list failure during language selection
`LanguagePicker` catches course-loading failures and falls back to `/learn` without surfacing why the direct path failed. This can turn a successful language choice into a confusing empty/indirect experience.

**Owner:** owner-web
**Done when:** a failed course lookup shows a clear retry/error state or a verified course-list fallback with the selected language preserved.

### 6. Make language metadata the single source of truth
The API exposes active languages with code, native name, flag, direction, and default status. The web picker also contains a separate hard-coded flag map and hard-coded fallback languages. This creates drift risk for new-language onboarding.

**Owner:** owner-api + owner-web
**Done when:** the picker renders language name/native name/flag/direction from the API data and has no hard-coded production fallback list.

### 7. Add instrumentation for the actual activation funnel
The repository review cannot verify real tap counts or drop-off. Add non-sensitive funnel events around registration completion, language selection, course-open, and first-lesson start/completion.

**Owner:** owner-web, owner-app, owner-api/analytics owner
**Done when:** the owner can measure the funnel without collecting secrets or real user content.

### 8. Test the same first-run journey on web and app
The current code structures differ materially: web gates on language selection after sign-in, while app onboarding explicitly inserts a feature tour and daily goal. That makes cross-platform behavior easy to drift.

**Owner:** owner-web + owner-app + review-qa
**Done when:** an automated or documented manual test covers registration/sign-in, language choice, first course, first lesson, and onboarding completion on both platforms.

## Constraints and non-verification

- No live server or database access was used.
- No real user account was used.
- No production analytics were queried.
- No browser, emulator, or physical-device tap-through was run.
- Therefore the tap counts are **code-path estimates**, not measured UX telemetry.
- No product code, course data, or settings were changed.
