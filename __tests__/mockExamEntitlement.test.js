jest.mock('../services/subscriptionService', () => ({ isPro: jest.fn() }));
const subscriptions = require('../services/subscriptionService');
const { assertPro } = require('../services/school/mockExamEntitlement');
beforeEach(() => jest.clearAllMocks());
test('free students cannot access mock exams', async () => {
  subscriptions.isPro.mockResolvedValue(false);
  await expect(assertPro(17, 'user')).rejects.toMatchObject({status:403,code:'PRO_REQUIRED'});
});
test('active Pro students can access mock exams', async () => {
  subscriptions.isPro.mockResolvedValue(true);
  await expect(assertPro(17, 'user')).resolves.toBeUndefined();
  expect(subscriptions.isPro).toHaveBeenCalledWith(17);
});
test.each(['admin','developer','teacher'])('authenticated %s can manage and preview exams', async role => {
  await expect(assertPro(17, role)).resolves.toBeUndefined();
  expect(subscriptions.isPro).not.toHaveBeenCalled();
});
test('subscription failures fail closed', async () => {
  subscriptions.isPro.mockRejectedValue(new Error('database unavailable'));
  await expect(assertPro(17, 'user')).rejects.toThrow('database unavailable');
});
