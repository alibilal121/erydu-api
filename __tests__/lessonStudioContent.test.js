jest.mock('../config/database', () => ({ query: jest.fn() }));
const db = require('../config/database');
const { Lessons } = require('../services/school/curriculumService');

const live = JSON.stringify({ version: 1, blocks: [{ id: 'b1', type: 'paragraph', content: [{ text: 'x' }] }] });

test('published lesson with no draft opens the editor with the live content', async () => {
  db.query.mockResolvedValueOnce([[{ id: 'l1', status: 'published', content_json: null, content_json_published: live }]]);
  const r = await Lessons.getContent('l1');
  expect(r.content.blocks).toHaveLength(1);
  expect(r.computed_status).toBe('published');
});

test('a real draft is never replaced by the live content', async () => {
  db.query.mockResolvedValueOnce([[{ id: 'l1', status: 'published', content_json: JSON.stringify({ version: 1, blocks: [] }), content_json_published: live }]]);
  const r = await Lessons.getContent('l1');
  expect(r.content.blocks).toHaveLength(0);
  expect(r.computed_status).toBe('modified');
});

test('draft lesson with no content stays empty', async () => {
  db.query.mockResolvedValueOnce([[{ id: 'l2', status: 'draft', content_json: null, content_json_published: null }]]);
  const r = await Lessons.getContent('l2');
  expect(r.content.blocks).toHaveLength(0);
});
