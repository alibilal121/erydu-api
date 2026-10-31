/**
 * aiConfig.js
 * ------------
 * Reads AI provider config from DB (ai_settings), falls back to .env.
 * Decrypts keys on demand.
 */

const db = require('../config/database');
const vault = require('./keyVault');

class AIConfig {
  static async getSettings() {
    const [rows] = await db.query('SELECT * FROM ai_settings WHERE id = 1');
    return rows[0] || {};
  }

  /**
   * Get the decrypted key for a provider.
   * Priority: DB (encrypted) → .env fallback.
   * Returns null if not configured.
   */
  static async getKey(provider) {
    const settings = await AIConfig.getSettings();
    const encField = `${provider}_key_encrypted`;
    const envVar = `${provider.toUpperCase()}_API_KEY`;

    // 1. Try DB
    const dbKey = vault.decrypt(settings[encField]);
    if (dbKey) return { key: dbKey, source: 'db' };

    // 2. Fallback to .env
    if (process.env[envVar]) {
      return { key: process.env[envVar], source: 'env' };
    }

    return null;
  }

  /**
   * Get full config for a provider: { provider, key, model, source }
   */
  static async getProvider(provider) {
    const settings = await AIConfig.getSettings();
    const keyInfo = await AIConfig.getKey(provider);
    if (!keyInfo) return null;
    return {
      provider,
      key: keyInfo.key,
      keySource: keyInfo.source,
      model: settings[`${provider}_model`] || 'default',
    };
  }

  /**
   * Returns the ordered list of providers to try.
   */
  static async getFallbackChain() {
    const settings = await AIConfig.getSettings();
    let order = settings.fallback_order;
    if (typeof order === 'string') {
      try { order = JSON.parse(order); } catch { order = null; }
    }
    if (!Array.isArray(order) || order.length === 0) {
      order = ['deepseek', 'gemini', 'claude'];
    }
    return order;
  }

  /**
   * Returns the FIRST provider in the fallback chain that has a key.
   */
  static async getFirstWorkingProvider() {
    const chain = await AIConfig.getFallbackChain();
    for (const provider of chain) {
      const cfg = await AIConfig.getProvider(provider);
      if (cfg) return cfg;
    }
    return null;
  }

  /**
   * Safe view (no keys) for admin UI.
   */
  static async getSafeSettings() {
    const settings = await AIConfig.getSettings();
    const safe = { ...settings };
    for (const p of ['deepseek', 'gemini', 'claude']) {
      const enc = settings[`${p}_key_encrypted`];
      const plain = vault.decrypt(enc);
      delete safe[`${p}_key_encrypted`];
      safe[`${p}_key_configured`] = !!plain || !!process.env[`${p.toUpperCase()}_API_KEY`];
      safe[`${p}_key_masked`] = plain ? vault.mask(plain) :
        (process.env[`${p.toUpperCase()}_API_KEY`]
          ? vault.mask(process.env[`${p.toUpperCase()}_API_KEY`]) : null);
      safe[`${p}_key_source`] = plain ? 'db' :
        (process.env[`${p.toUpperCase()}_API_KEY`] ? 'env' : null);
    }
    return safe;
  }
}

module.exports = AIConfig;
