jest.mock('../config/database', () => ({ query: jest.fn() }));
jest.mock('../services/economy/economyService', () => ({ awardXP: jest.fn() }));
jest.mock('../services/economy/rewardsConfig', () => ({ get: jest.fn() }));

const db = require('../config/database');
const Economy = require('../services/economy/economyService');
const RewardsConfig = require('../services/economy/rewardsConfig');
const Review = require('../services/vocabReviewService');

beforeEach(() => jest.resetAllMocks());

test('vocab ids are collected from exercise metadata (string or object)', () => {
  const ids = Review._vocabIdsFromRows([
    { metadata: JSON.stringify({ vocab_ids: ['a', 'b'] }) },
    { metadata: { vocab_ids: ['b', 'c'] } },
    { metadata: null },
    { metadata: 'not json' },
  ]);
  expect(ids.sort()).toEqual(['a', 'b', 'c']);
});

test('correct answer reschedules and pays review XP', async () => {
  db.query
    .mockResolvedValueOnce([[{ id: 9, interval_days: 1, ease_factor: 2.5, repetitions: 0, course_id: 'chinese-basics' }]])
    .mockResolvedValueOnce([{ affectedRows: 1 }]);
  RewardsConfig.get.mockResolvedValue(2);
  const out = await Review.answer(5, 'hsk1-w-ni', true);
  expect(out).toMatchObject({ correct: true, xp: 2, interval_days: 3 });
  expect(Economy.awardXP).toHaveBeenCalledWith(5, 2, 'learning.review.correct', expect.objectContaining({ ref_id: 'hsk1-w-ni' }));
});

test('wrong answer records a lapse and pays nothing', async () => {
  db.query
    .mockResolvedValueOnce([[{ id: 9, interval_days: 10, ease_factor: 2.5, repetitions: 4, course_id: 'c' }]])
    .mockResolvedValueOnce([{ affectedRows: 1 }]);
  const out = await Review.answer(5, 'w', false);
  expect(out).toMatchObject({ correct: false, xp: 0, interval_days: 1 });
  expect(db.query.mock.calls[1][1][4]).toBe(1); // lapses + 1
  expect(Economy.awardXP).not.toHaveBeenCalled();
});

test('answer for a word not in the queue returns null', async () => {
  db.query.mockResolvedValueOnce([[]]);
  await expect(Review.answer(5, 'missing', true)).resolves.toBeNull();
});
