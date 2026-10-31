# Adventure Game Track

Phaser 3 HTML5 game. Isolated from school + language tracks.

## Folder map
- `adventureUserRoutes.js`  — `/adventure/*` (student)
- `adventureAdminRoutes.js` — `/admin/adventure/*`
- `avatarRoutes.js`         — character + cosmetics
- `locationRoutes.js`       — maps + hotspots
- `inventoryRoutes.js`      — items
- `questRoutes.js`          — quest chain

## Data model
See `migrations/006_adventure_game.sql` — 11 tables, all prefixed `adventure_` / `avatar_` / `user_avatar*`.

## Engine
Phaser 3 + TypeScript. Bundle built from `daybook-web/src/game/`, deployed to `/adventure/` on the server.

## Surfaces (one codebase)
- Web — `<GameRoot />` component mounts Phaser canvas via `useRef`
- Flutter — `webview_flutter` loads the same bundle; JS bridge syncs progress
- Admin — same canvas in a `<canvas>` preview iframe

## Isolation
- No `ALTER` on existing tables
- No FK except `users.id`
- Rollback = `DROP TABLE adventure_*, avatar_*, user_avatars, user_adventure_*`

## Build order
1. Phaser mount in React (blank canvas)
2. First scene (static location, moving sprite)
3. Avatar picker + layered sprites
4. Location entry (hotspot → scene)
5. Backend progress sync
6. Lesson-complete bridge
7. Admin CRUD
8. Flutter WebView
9. Quests + inventory
10. Publish + CDN
