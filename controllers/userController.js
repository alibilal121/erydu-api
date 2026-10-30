const UserService = require('../services/userService');

exports.register = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const email=typeof req.body.email==='string'?req.body.email.trim().toLowerCase():'';

    if (typeof username!=='string' || !email || typeof password!=='string' || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }
    require('../services/passwordPolicy').validateNewPassword(password);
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
    const duplicate = err.code === 'ER_DUP_ENTRY';
    const status = duplicate ? 409 : (err.status || 500);
    if (duplicate) return res.status(409).json({error: 'Username or email already registered', code: 'ACCOUNT_ALREADY_EXISTS'});
    res.status(status).json({ error: status>=500?'Could not complete authentication. Try again.':err.message });
  }
};

exports.login = async (req, res, next) => {
  try {
    const password=req.body.password;
    const email=typeof req.body.email==='string'?req.body.email.trim().toLowerCase():'';
    if (!email || typeof password!=='string' || !password) {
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
      return res.status(202).json(await require('../services/sessionTokens').challenge(user));
    }

    // No 2FA — issue the real token
    const result = await UserService.login(email, password);
    res.json(result);
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: status>=500?'Could not complete authentication. Try again.':err.message });
  }
};

// ── POST /users/login/verify-2fa — complete login with TOTP or backup code ──
exports.verify2FA = async (req, res, next) => {
  try {
    const { tempToken, code, useBackup } = req.body;
    if (!tempToken || !code) {
      return res.status(400).json({ error: 'tempToken and code are required' });
    }

    const verified = await require('../services/sessionTokens').consume(tempToken, async userId => {
      const User2FA=require('../services/user2faService');
      if(useBackup) await User2FA.verifyBackup(userId,code); else await User2FA.verify(userId,code);
    });
    const decoded={userId:verified.userId};
    // Lookup full user for the final token
    const user = await UserService.findById(decoded.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const token = await require('../services/sessionTokens').issue(
      { userId: user.id, username: user.username, role: user.role },
      
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d', version:verified.version }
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
    res.status(status).json({ error: status>=500?'Could not complete authentication. Try again.':err.message });
  }
};

exports.getProfile = async (req, res, next) => {
  try {
    const row = await UserService.findById(req.user.userId);
    if (!row) return res.status(404).json({ error: 'User not found' });
    res.json(UserService.publicUser(row));
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: status>=500?'Could not complete authentication. Try again.':err.message });
  }
};
