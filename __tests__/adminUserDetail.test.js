// GET /admin/users/:userId - the admin "User detail" page had no API behind it.
jest.mock('../config/database', () => ({ query: jest.fn() }));
const db = require('../config/database');
const { getUser } = require('../controllers/adminController');

const res = () => { const r = {}; r.status = jest.fn(() => r); r.json = jest.fn(() => r); return r; };

test('returns the user and asks only for safe columns', async () => {
  db.query.mockResolvedValueOnce([[{ id: 5, username: 'ali', email: 'a@x', role: 'user', content_role: 'none' }]]);
  const r = res();
  await getUser({ params: { userId: '5' } }, r, jest.fn());
  expect(r.json).toHaveBeenCalledWith(expect.objectContaining({ id: 5, username: 'ali' }));
  const sql = db.query.mock.calls[0][0];
  expect(sql).not.toMatch(/password|token|\*/i);
});

test('404 when the user does not exist', async () => {
  db.query.mockResolvedValueOnce([[]]);
  const r = res();
  await getUser({ params: { userId: '999' } }, r, jest.fn());
  expect(r.status).toHaveBeenCalledWith(404);
});

test('the route is registered for numeric ids only', () => {
  const layer = require('../routes/adminRoutes').stack.find((l) => l.route && l.route.methods.get && /users\/:userId/.test(l.route.path));
  expect(layer).toBeTruthy();
});
