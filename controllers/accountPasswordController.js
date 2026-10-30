const db = require('../config/database');
module.exports = async (req, res) => {
  try {
    const { current_password, new_password } = req.body || {};
    if (!current_password || !new_password) {
      return res.status(400).json({ error: 'Current and new password are required' });
    }
    require('../services/passwordPolicy').validateNewPassword(new_password);
    if (current_password === new_password) {
      return res.status(400).json({ error: 'The new password must be different', code: 'SAME_PASSWORD' });
    }
    const [[u]] = await db.query('SELECT id, username, email, role, password_hash FROM users WHERE id = ?', [req.user.userId]);
    if (!u || !u.password_hash) return res.status(400).json({ error: 'This account has no password (social sign-in). Use "Forgot password" to set one.', code: 'NO_PASSWORD' });
    const bcrypt = require('bcryptjs');
    if (!(await bcrypt.compare(String(current_password), u.password_hash))) {
      return res.status(401).json({ error: 'The current password is wrong', code: 'WRONG_PASSWORD' });
    }
    await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [await bcrypt.hash(String(new_password), 10), u.id]);
    await require('../services/tokenGuard').revokeAll(u.id);
    const token = await require('../services/sessionTokens').issue({ userId: u.id, username: u.username, role: u.role }, 
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
    require('../services/mailService').sendPasswordChanged(u.email, u.username, u.id).catch(() => {});
    res.json({ success: true, token });
  } catch (e) { res.status(e.status || 500).json({ error: e.message, ...(e.code ? { code: e.code } : {}) }); }
};
