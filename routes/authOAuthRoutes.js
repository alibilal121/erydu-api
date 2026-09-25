/**
 * authOAuthRoutes.js
 * ------------------
 * User-facing OAuth endpoints.
 * Mounted at /api/auth
 */

const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');

const Google = require('../services/googleOAuthService');
const Apple = require('../services/appleOAuthService');
const Recaptcha = require('../services/recaptchaService');
const NotificationService = require('../services/notificationService');
const MailService = require('../services/mailService');
const UserService = require('../services/userService');

const oauthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { error: 'Too many attempts. Try again in a few minutes.' },
});

// ── Google: verify ID token ──────────────────────
router.post('/google', oauthLimiter, async (req, res) => {
  try {
    const { idToken } = req.body || {};
    if (!idToken) return res.status(400).json({ error: 'idToken required' });

    const payload = await Google.verifyIdToken(idToken);
    const user = await Google.upsertUser(payload);
    const token = Google.issueToken(user);

    // Welcome notification + email for brand-new signups
    setImmediate(async () => {
      try {
        const isNew = (Date.now() - new Date(user.created_at).getTime()) < 15000;
        if (isNew) {
          await NotificationService.notify(user.id, {
            type: 'welcome', category: 'system', templateKey: 'welcome',
          });
          await MailService.sendWelcome(user.email, user.username, user.id);
        }
      } catch (e) { console.error('google welcome:', e.message); }
    });

    res.json({
      token,
      user: UserService.publicUser(user),
      provider: 'google',
      isNew: (Date.now() - new Date(user.created_at).getTime()) < 15000,
    });
  } catch (e) {
    console.error('google sign-in:', e.message);
    res.status(400).json({ error: e.message });
  }
});

// ── Apple: verify identity token ─────────────────
router.post('/apple', oauthLimiter, async (req, res) => {
  try {
    const { identityToken, firstName, lastName } = req.body || {};
    if (!identityToken) return res.status(400).json({ error: 'identityToken required' });

    const payload = await Apple.verifyIdentityToken(identityToken);
    const user = await Apple.upsertUser(payload, firstName, lastName);
    const token = Apple.issueToken(user);

    setImmediate(async () => {
      try {
        const isNew = (Date.now() - new Date(user.created_at).getTime()) < 15000;
        if (isNew && user.email) {
          await NotificationService.notify(user.id, {
            type: 'welcome', category: 'system', templateKey: 'welcome',
          });
          await MailService.sendWelcome(user.email, user.username, user.id);
        }
      } catch (e) { console.error('apple welcome:', e.message); }
    });

    res.json({
      token,
      user: UserService.publicUser(user),
      provider: 'apple',
      isNew: (Date.now() - new Date(user.created_at).getTime()) < 15000,
    });
  } catch (e) {
    console.error('apple sign-in:', e.message);
    res.status(400).json({ error: e.message });
  }
});

// ── Public: which providers are enabled? ─────────
router.get('/providers', async (req, res) => {
  try {
    const [g, a, r] = await Promise.all([
      Google.get(), Apple.get(), Recaptcha.get(),
    ]);
    res.json({
      google: { enabled: g.enabled && !!g.clientId },
      apple: { enabled: a.enabled && !!a.serviceId },
      recaptcha: { enabled: r.enabled, siteKey: r.siteKey },
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});


// ── Public client IDs (non-secret, needed by browser) ──
router.get('/google/client-id', async (req, res) => {
  try {
    const s = await Google.get();
    res.json({ clientId: s.clientId || null, enabled: s.enabled && !!s.clientId });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/apple/client-id', async (req, res) => {
  try {
    const s = await Apple.get();
    res.json({
      clientId: s.serviceId || null,
      redirectUri: s.redirectUri || null,
      enabled: s.enabled && !!s.serviceId,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
