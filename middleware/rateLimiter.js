/**
 * Rate limiting + abuse protection
 */
const rateLimit = require('express-rate-limit');
const slowDown = require('express-slow-down');

// Global API limiter — 300 requests / 15 min / IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 3000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});

// Auth limiter — strict on login/register — 10 / 15 min / IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  skipSuccessfulRequests: true,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' },
});

// Password reset — 3 / hour / IP
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  message: { error: 'Too many password reset attempts. Try again later.' },
});

// Slow down repeated requests — starts delaying after 100 in 15 min
const speedLimiter = slowDown({
  windowMs: 15 * 60 * 1000,
  delayAfter: 100,
  delayMs: () => 500,
});

// Write operations limiter (POST/PUT/DELETE) — 100 / 15 min
const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many write operations.' },
});

// Push notifications — 20 / hour (used by admin, prevents spam)
const pushLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: { error: 'Push rate limit reached. Try again in an hour.' },
});

module.exports = {
  globalLimiter,
  authLimiter,
  passwordResetLimiter,
  speedLimiter,
  writeLimiter,
  pushLimiter,
};
