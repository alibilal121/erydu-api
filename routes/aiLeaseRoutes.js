/**
 * aiLeaseRoutes.js
 * ----------------
 * Lets the daybook-ai CLI tool:
 *   1. Ask the backend for the working AI provider + decrypted key
 *   2. Log usage back
 *
 * Auth: Bearer CLI_API_TOKEN (from .env)
 * These endpoints do NOT accept JWT — only the CLI token.
 */
const express = require('express');
const router = express.Router();
const db = require('../config/database');
const AIConfig = require('../services/aiConfig');

// Middleware: only the CLI can call this
function cliAuth(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.replace(/^Bearer\s+/i, '').trim();
  if (!token || token !== process.env.CLI_API_TOKEN) {
    return res.status(401).json({ error: 'Invalid CLI token' });
  }
  next();
}

// ── GET a working provider + key ──────────────────────────
// The CLI calls this on every message so it always uses
// the current default (no caching).
router.post('/lease', cliAuth, async (req, res) => {
  try {
    const requested = req.query.provider;
    let cfg = null;
    if (requested) {
      cfg = await AIConfig.getProvider(requested);
    }
    if (!cfg) cfg = await AIConfig.getFirstWorkingProvider();
    if (!cfg) {
      return res.status(400).json({
        error: 'no_provider',
        message: 'No AI provider configured. Add a key at realtime.erydu.com/admin/#/ai/settings',
      });
    }
    // Also send the fallback chain so the CLI can try the next one if a call fails
    const chain = await AIConfig.getFallbackChain();
    res.json({
      provider: cfg.provider,
      model: cfg.model,
      key: cfg.key,
      chain, // ['deepseek','gemini','claude']
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── GET info about which provider is default (no key) ─────
router.get('/status', cliAuth, async (req, res) => {
  try {
    const cfg = await AIConfig.getFirstWorkingProvider();
    if (!cfg) {
      return res.json({ configured: false });
    }
    res.json({
      configured: true,
      provider: cfg.provider,
      model: cfg.model,
      chain: await AIConfig.getFallbackChain(),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Log a CLI usage event ─────────────────────────────────
router.post('/log-usage', cliAuth, async (req, res) => {
  try {
    const {
      provider, model, action,
      prompt_tokens, completion_tokens, total_tokens,
      cost_usd, success, error_message,
    } = req.body;

    await db.query(
      `INSERT INTO ai_usage_log
       (user_id, source, provider, model, action,
        prompt_tokens, completion_tokens, total_tokens, cost_usd,
        success, error_message)
       VALUES (?, 'cli', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        null,
        provider || 'unknown',
        model || 'unknown',
        action || 'chat',
        prompt_tokens || 0,
        completion_tokens || 0,
        total_tokens || 0,
        cost_usd || 0,
        success === false ? 0 : 1,
        error_message || null,
      ]
    );
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
