/**
 * middleware/recaptcha.js
 * -----------------------
 * Verifies reCAPTCHA v3 token from req.body.recaptchaToken.
 * Skips silently if disabled in settings.
 * Configurable via { protect: 'register' | 'login' } option.
 */

const RecaptchaService = require('../services/recaptchaService');

module.exports = function (opts = {}) {
  return async function recaptchaMiddleware(req, res, next) {
    try {
      const s = await RecaptchaService.get();
      if (!s.enabled) return next();

      // Per-route toggle
      if (opts.protect === 'register' && !s.protectRegister) return next();
      if (opts.protect === 'login' && !s.protectLogin) return next();

      const token = req.body?.recaptchaToken;
      const ip = req.ip || req.connection?.remoteAddress;
      const result = await RecaptchaService.verify(token, ip);

      if (!result.ok) {
        return res.status(400).json({
          error: 'Captcha check failed',
          code: result.error,
          score: result.score,
        });
      }
      next();
    } catch (e) {
      console.error('recaptcha middleware:', e.message);
      // Fail open — never lock users out because captcha service is down
      next();
    }
  };
};
