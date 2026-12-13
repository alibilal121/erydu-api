// Owner-authorized native chapter-2 continuation. Supply lesson JSON and an inspected
// private baseline. The shared publisher validates, backs up, locks, checks and reads back.
if (!process.argv[2] || !process.argv[3]) {
  console.error('Usage: node migrations/20261008_publish_biology_native_ch2.cjs lesson.json inspected-baseline.json');
  process.exit(1);
}
require('../docs/agents/lesson-style-kit/biology/native-kit/publish.cjs');
