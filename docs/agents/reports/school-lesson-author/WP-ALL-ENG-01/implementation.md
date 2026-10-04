# Target-title contract implementation

WP-ALL-ENG-01, item 4. Interface labels remain English base or Arabic; target-language titles are independent nullable name_target/title_target values. Other interface languages currently fall back to English by the approved architecture; additional translations are not supplied by this WP.

Schema migration uses information_schema + prepared DDL on MySQL/MariaDB; nullable columns remain on rollback (owner exception). Data migration guards each of the exact 12 unit/48 lesson Spanish source titles, stores that title as target, then replaces the base with the English title from item 2. Forward and reverse UPDATEs tested in SQLite memory: 60/0/60/0 for apply/reapply/rollback/rerollback. Schema migration on MySQL: NOT RUN. Course name_target is exposed but not seeded; course name conversion is outside the authorized 60-title data pack.

API helper tests and HTTP route tests verify Arabic selection, target preservation, source immutability and fallback. Full npm test: 21 suites passed, 1 failed; 177 tests passed, 3 failed in unchanged exerciseBulkSave.test.js. These same 3 failures were independently observed on unchanged main during the earlier localization work. New learningTitleTarget tests passed. node --check on helper and learning route passed. Full-suite failures block merge and live API action under the owner's checks-pass rule.

Web shows course/unit/lesson target subtitles only when different, isolates their direction and reloads course data on UI-language changes with a stale-response guard. Production build passed (see PR evidence). Flutter code adds target-title parsing and optional subtitles; analyze/test NOT RUN because the local SDK cannot write its cache and standalone Dart aborts in cpuinfo_macos.cc. App remains a draft PR, no build/release.

Live migration/deploy: NOT RUN. OWNER NEEDED: original live authorization was for the night ending 07:00 Baghdad; now elapsed. Web server baseline also includes unrelated lesson/audio changes before this WP (night log #154 item 3). Native/physical-device layout and independent engineering reviews NOT VERIFIED. No self-review.

