# Beginner guidebook completion check

WP: WP-JA-N5-GB

## Authored

12 guidebooks; three rules and common mistakes per guide; two bilingual examples per rule (72 paired examples); 8–12 paired key phrases per guide; four English and Arabic tips including pronunciation, contrast and register. Examples reference existing current/earlier-unit vocabulary, with provenance separated from learner-facing fields. No new vocabulary, exercise IDs, answers, options or recordings. Run the offline assembler to produce guidebooks-review.json.

## Review and limitations

All guides remain NOT_REVIEWED and the course unpublished. Independent native, level, Arabic and client reviewers must approve separately. Written pronunciation cues are not recordings. No audio generation or spending. Server import/deployment and authenticated web/Flutter walkthrough not run: server devices offline.

The branch audit is a CLI, not an exported module. The prior unit-12 require-based audit assertion was incompatible and has been corrected to invoke the actual CLI. It reports 144 failures and zero warnings: 96 missing listening recordings plus 48 Japanese word-order segmentation flags; exact metadata tiles are independently checked. These are documented unresolved G1 gates; test success does not approve publication.

## Sources

Original authored explanations; existing course vocabulary supplies target examples. Japanese timing/spelling cues: https://www.jpf.go.jp/j/project/japanese/teach/tsushin/research/031.html and https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/gendaikana/honbun_dai1.html . Korean spelling/pronunciation: https://www.korean.go.kr/kornorms/m/m_regltn.do and https://www.korean.go.kr/front/page/pageView.do?mn_id=95&page_id=P000102 . No external textbook exercises or audio copied.

## Verification actually run

Full mocked API Jest suite: 33 suites, 223 tests passed. Five new guidebook tests cover bilingual reference identity, key-phrase bounds, unchanged course exercises/vocabulary, clean presentation objects and deterministic generation. The existing web normalizeGuidebook function was run offline on all twelve guides in both support locales; no object dumps or internal vocabulary IDs appear. Authenticated rendering, RTL layout and native client checks remain not verified.
