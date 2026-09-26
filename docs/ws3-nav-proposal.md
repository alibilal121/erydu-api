# WS3 — Consumer Navigation Cleanup: Audit + Proposal

**Status:** Approved (full proposal) and built on `feat/nav-cleanup` in daybook-web and daybook-app. Changes from this draft:
- Group titles still only expand and collapse, so each group keeps its landing page as an item with its own label and icon ("All practice", "Community") instead of a clickable title.
- Exam history is reachable from the Mock exams page rather than as a tab.
- Also fixed: on the web, `/lesson/` is now fullscreen. At phone width the tab bar was covering the lesson's Check button.
**Sources of truth:**
- React: `daybook-web/src/components/dashboard/navModel.js` (`NAV_SECTIONS`, `MOBILE_TABS`), used by `Sidebar.jsx`, `MobileDrawer.jsx` and `MobileNav.jsx`.
- Flutter: `daybook-app/lib/screens/dashboard/dashboard_screen.dart` (`_navGroups`, `_standaloneLinks`, `_mobileTabs`, `_legalLinks`).

Audited at `daybook-web` `0c04b76` and `daybook-app` `72d4b20`.

---

## 1. Current structure (identical on both apps)

**Sidebar:** Home · **Learn** (Overview, Vocabulary, Stories, Achievements) · **School** (Courses, Review, Mastery, Mock exams, Exam history) · **Practice** (Overview, Mistakes, Match, Roleplay, Speaking, Radio, Side quests) · **Play** (Adventure, Quests, Inventory, Passport, Leaderboard, Shop) · **Life** (Body, Ledger, Work, Widgets) · **People** (Social, Friends, Feed) · Chat · Profile · Settings

That's 6 groups, 29 group items and 4 standalone links.

**Mobile tabs:** Home · Learn · School · Chat · You

## 2. Findings

**Parity is good.** Structure, routes and icons match 1:1. The only drift:
- Flutter's Learn/Practice "Overview" items use the **admin** i18n key `admin.nav.overview`, where React uses `page.learn` / `page.practice`.
- Flutter has no Home link in the sidebar groups (it relies on the logo/mobile tab).
- A stale backup file, `Sidebar.jsx.pre-hoverribbon`, is committed in daybook-web.

**Redundant or confusable destinations:**
1. **Three separate "review" places:** Learn → Vocabulary, School → **Review** (school SRS queue), Practice → **Mistakes**. WS2 adds language SRS review, which would make four.
2. **"Quests" vs "Side quests":** Play → Quests (`/adventure/quests`) and Practice → Side quests (`/practice/quests`) are different features with nearly the same name. The daily-quest board (`/gamification/quests`) is a third "quests" and isn't in the nav at all.
3. **Economy pages scattered:** Achievements sits under Learn, Leaderboard and Shop under Play. After WS1 all three are shared across language, school and adventure.
4. **"Overview" items repeat their group:** Learn → Overview = `/learn`, Practice → Overview = `/practice`, School → Courses = `/school`, People → Social = `/social`. Each is a second click target for the group's own landing page.
5. **Learn vs School as two top-level groups and two mobile tabs:** WS1 found they already share one wallet, and the proposal gives them one completion pipeline. Two tabs spend 40% of the mobile bar on "learning".

**Icons too similar at a glance:**
- The group icon is reused by its first item: BookOpen×2, GraduationCap×2, Puzzle×2, Compass×2, Users×2.
- LayoutGrid is used for both the Life group and Widgets.
- MessagesSquare (Roleplay) vs MessageCircle (Chat).
- Repeat (Review) vs Shuffle (Match).
- Swords (Quests) vs Flag (Side quests).
- Sparkles (Achievements) vs Trophy (Leaderboard).

## 3. Proposed structure (same on both apps)

**Sidebar**
- **Home**
- **Learning**
  - Languages `/learn` (BookOpen)
  - School `/school` (GraduationCap)
  - Review `/review` (RotateCcw). This is a new hub that combines language SRS, school SRS and Mistakes, with tabs.
  - Vocabulary (Languages)
  - Stories (BookMarked)
  - Mock exams (ClipboardList). Exam history moves inside as a tab.
  - Mastery (Target)
- **Practice**: Speaking (Mic), Roleplay (Drama), Match (Shuffle), Radio (Radio), Challenges `/practice/quests` (Flag). "Side quests" is renamed "Challenges". The Overview item goes; clicking the group title still opens `/practice`.
- **Play**: Adventure (Compass), Adventure quests (Swords), Inventory (Backpack), Passport (Stamp)
- **Progress** (new group): Daily quests `/gamification/quests` (ListChecks), Achievements (Medal), Leaderboard (Trophy), Shop (Gem)
- **Life**: Body, Ledger, Work, Widgets (LayoutDashboard; the group itself keeps LayoutGrid)
- **People**: Friends, Feed. "Social" is dropped as an item, and clicking the group title opens `/social`.
- Chat · Profile · Settings (unchanged)

**Mobile tabs:** Home · **Learning** (`/learn`, covers `/school`, `/review`, `/practice`) · **Review** (with a due-count badge) · Chat · You.

That's 6 groups and 26 items, with no duplicated icons and no two items named "quests" without a qualifier.

**Old routes keep working:**
- `/school/review` and `/practice/mistakes` redirect to `/review?tab=…`.
- `/school/exam-history` redirects to `/school/mock-exams?tab=history`.
- No route is removed, so bookmarks and notifications keep working.

## 4. Decisions needed
1. Merge Learn + School into one **Learning** group and one mobile tab? (Recommended)
2. A unified **Review** hub, and a Review mobile tab in place of School? (Recommended; it depends on WS2's review queue, otherwise it's Mistakes + school review only)
3. A new **Progress** group, plus surfacing the daily-quest board (it only makes sense once WS1 revives quest progress)?
4. Rename "Side quests" to "Challenges"? Any preferred wording, including the Arabic labels?

Implementation (after sign-off): `feat/nav-cleanup` in daybook-web (`navModel.js`, i18n keys, redirects in `App.jsx`, plus the new Review hub page) and daybook-app (`dashboard_screen.dart`, route aliases in `app.dart`, i18n JSONs). The stale `Sidebar.jsx.pre-hoverribbon` is deleted.
