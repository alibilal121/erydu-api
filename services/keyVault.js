/**
 * keyVault.js
 * ------------
 * Encrypts/decrypts API keys using AES-256-GCM.
 * The secret is derived from KEY_ENCRYPTION_SECRET in .env.
 */

const crypto = require('crypto');

const ALGO = 'aes-256-gcm';

function getKey() {
  const secret = process.env.KEY_ENCRYPTION_SECRET;
  if (!secret) throw new Error('KEY_ENCRYPTION_SECRET missing in .env');
  // Derive 32-byte key from arbitrary-length secret
  return crypto.createHash('sha256').update(secret).digest();
}

/**
 * Encrypt plaintext → "iv:tag:ciphertext" (all base64)
 */
function encrypt(plaintext) {
  if (!plaintext) return null;
  const key = getKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(String(plaintext), 'utf8'),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return [
    iv.toString('base64'),
    tag.toString('base64'),
    encrypted.toString('base64'),
  ].join(':');
}

/**
 * Decrypt "iv:tag:ciphertext" → plaintext
 * Returns null on failure.
 */
function decrypt(payload) {
  if (!payload) return null;
  try {
    const [ivB64, tagB64, dataB64] = String(payload).split(':');
    if (!ivB64 || !tagB64 || !dataB64) return null;
    const key = getKey();
    const iv = Buffer.from(ivB64, 'base64');
    const tag = Buffer.from(tagB64, 'base64');
    const data = Buffer.from(dataB64, 'base64');
    const decipher = crypto.createDecipheriv(ALGO, key, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
    return decrypted.toString('utf8');
  } catch {
    return null;
  }
}

/**
 * Mask a key for display: "sk-abc...xyz"
 */
function mask(plaintext) {
  if (!plaintext) return null;
  const s = String(plaintext);
  if (s.length <= 8) return '•••';
  return `${s.slice(0, 4)}…${s.slice(-4)}`;
}

module.exports = { encrypt, decrypt, mask };
