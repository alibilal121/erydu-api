const UserService = require('../services/userService');

exports.register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    if (!email.includes('@')) {
      return res.status(400).json({ error: 'Invalid email address' });
    }

    const result = await UserService.register(username, email, password);

    // Send welcome notification + email (non-blocking)
    setImmediate(async () => {
      const newUserId = result?.user?.id || result?.id;
      if (!newUserId) return;

      try {
        const { notify } = require('../services/notificationService');
        await notify(newUserId, {
          type: 'welcome',
          category: 'system',
          templateKey: 'welcome',
        });
      } catch (e) {
        console.error('notify welcome:', e.message);
      }

      try {
        await require('../services/emailVerificationService').sendFor(newUserId, email, username, { force: true });
      } catch (e) {
        console.error('verify email:', e.message);
      }

      try {
        const MailService = require('../services/mailService');
        await MailService.sendWelcome(email, username, newUserId);
      } catch (e) {
        console.error('welcome email:', e.message);
      }
    });

    res.status(201).json(result);
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: err.message });
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await UserService.findByEmail(email);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const bcrypt = require('bcryptjs');
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    // Check if 2FA is enabled for this user
    const User2FA = require('../services/user2faService');
    const status = await User2FA.status(user.id);

    if (status.enabled) {
      // Issue a short-lived "pending 2FA" token; the real token comes after verify
      const jwt = require('jsonwebtoken');
      const tempToken = jwt.sign(
        { userId: user.id, pending2FA: true },
        process.env.JWT_SECRET,
        { expiresIn: '10m' }
      );
      return res.status(202).json({
        requires2FA: true,
        tempToken,
        username: user.username,
      });
    }

    // No 2FA — issue the real token
    const result = await UserService.login(email, password);
    res.json(result);
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: err.message });
  }
};

// ── POST /users/login/verify-2fa — complete login with TOTP or backup code ──
exports.verify2FA = async (req, res, next) => {
  try {
    const { tempToken, code, useBackup } = req.body;
    if (!tempToken || !code) {
      return res.status(400).json({ error: 'tempToken and code are required' });
    }

    const jwt = require('jsonwebtoken');
    let decoded;
    try {
      decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ error: 'Session expired — log in again' });
    }
    if (!decoded.pending2FA) {
      return res.status(400).json({ error: 'Invalid session' });
    }

    const User2FA = require('../services/user2faService');
    if (useBackup) {
      await User2FA.verifyBackup(decoded.userId, code);
    } else {
      await User2FA.verify(decoded.userId, code);
    }

    // Lookup full user for the final token
    const user = await UserService.findById(decoded.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    try {
      const ActivityLog = require('../services/activityLogService');
      await ActivityLog.log(user.id, 'LOGIN_2FA', {});
    } catch {}

    res.json({
      token,
      user: UserService.publicUser(user),
    });
  } catch (err) {
    const status = err.status || 400;
    res.status(status).json({ error: err.message });
  }
};

exports.getProfile = async (req, res, next) => {
  try {
    const row = await UserService.findById(req.user.userId);
    if (!row) return res.status(404).json({ error: 'User not found' });
    res.json(UserService.publicUser(row));
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: err.message });
  }
};
