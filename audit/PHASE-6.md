# Phase 6: Design system (proposal, waiting for approval)

## Inventory (short)
| | Web | Flutter | Admin |
|---|---|---|---|
| Neutrals / primary | "pine" CSS vars (light + dark) | **same hex values** (tokens.dart, light + dark) | Tailwind zinc greys, no brand colour, no dark |
| Semantic (success/warning/danger/info/accent) | none as tokens; Tailwind emerald/rose/amber used directly | tokens exist | none |
| Hardcoded hex | `#00a884` ×51 (chat green), `#10b981` ×22, `#8696a0` ×22 … | few | few |
| Font | Nunito (Latin) + Rubik (Arabic) | Rubik | system default |
| Spacing / radius | Tailwind defaults | 4-pt scale; radius 8/12/14/18/24 | Tailwind defaults |

## Proposal: ONE token set = the existing pine set (already shared by web + app)
| Token | Light | Dark |
|---|---|---|
| bg / paper | #F1F4F0 | #0C1311 |
| surface | #FFFFFF | #141C19 |
| surface-alt / raised | #F4F7F3 | #1C2622 |
| border / line | #DDE4DF | #22302B |
| text / ink | #10201C | #E8EFEA |
| text-muted / slate | #5F7069 | #91A39B |
| text-faint / mute | #7A8B84 | #71857D |
| primary / pine | #2B6E63 | #52C2A8 |
| accent (streak/XP) | #F97316 | #FB923C |
| success | #16A34A | same |
| warning | #F59E0B | same |
| danger | #E11D48 | same |
| info | #0EA5E9 | same |
- **Font:** Rubik for Arabic and UI everywhere; Nunito stays as the Latin display font on web. Admin gets Rubik.
- **Spacing:** 4-pt scale. **Radius:** 8 / 12 / 14 / 18 / 24 / pill (from Flutter).

## Apply (small, low-risk; if approved)
1. Web: add the 5 semantic tokens (CSS vars + Tailwind names). No mass replacement of the hardcoded colours: replacing the 51 chat greens etc. is a separate, larger job; I'd only do it if you ask.
2. Admin: point its existing names (ink/slate/line/surface/paper) at the pine values, add primary + semantic tokens, load Rubik. Light only; admin has no dark mode today.
3. Flutter: no change needed (it already is this set).
4. Verify: web and admin build, a screenshot of 1 admin page and 1 web page only if something looks off.

## Applied (approved as-is)
| Repo | PR | Change |
|---|---|---|
| daybook-web | #5 | +5 semantic tokens (CSS vars light/dark + Tailwind names); nothing else changed |
| daybook-admin | #3 | zinc → pine values for ink/slate/line/surface/paper; +mute/raised/pine/semantic; Rubik font. Also fixes admin code that already used bg-pine/text-mute/bg-raised, which had no colour defined |
| daybook-app | — | already this set |
Verified: both builds pass. Not done: replacing hardcoded hex colours (only on request).
