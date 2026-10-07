// Idempotent content publication. See epidermis/publication.md for owner authorization.
const path = require('path');
const root = path.resolve(__dirname, '../docs/agents/lesson-style-kit/biology/epidermis');
process.argv[2] ||= path.join(root, 'lesson-g12-bio-1-2-05.json');
process.argv[3] ||= process.env.LESSON_BASELINE;
require(path.join(root, 'publish.cjs'));
