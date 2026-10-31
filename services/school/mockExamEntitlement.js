const subscriptions = require('../subscriptionService');
async function assertPro(userId, role) {
  // role comes from auth's fresh database lookup, never request input.
  if (['admin', 'developer', 'teacher'].includes(role)) return;
  if (await subscriptions.isPro(userId)) return;
  throw Object.assign(new Error('الامتحانات التجريبية متاحة لمشتركي برو فقط'), { status: 403, code: 'PRO_REQUIRED' });
}
module.exports = { assertPro };
