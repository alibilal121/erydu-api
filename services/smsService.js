/**
 * smsService.js
 * -------------
 * Send SMS via Twilio (or future providers). Logs to sms_log.
 */

const db = require('../config/database');

let cachedClient = null;
let cachedKey = null;

async function getTwilio() {
  const s = await getSettings();
  if (!s.enabled || !s.accountSid || !s.authToken) return null;
  const key = s.accountSid + '|' + s.authToken;
  if (cachedClient && cachedKey === key) return cachedClient;
  try {
    const twilio = require('twilio');
    cachedClient = twilio(s.accountSid, s.authToken);
    cachedKey = key;
    return cachedClient;
  } catch (e) {
    console.error('twilio load failed:', e.message);
    return null;
  }
}

async function getSettings() {
  const [rows] = await db.query('SELECT * FROM sms_settings WHERE id = 1');
  const r = rows[0] || {};
  return {
    enabled: !!r.enabled,
    provider: r.provider || 'twilio',
    accountSid: r.account_sid || '',
    authToken: r.auth_token || '',
    fromNumber: r.from_number || '',
    otpEnabled: !!r.otp_enabled,
    verifyOnSignup: !!r.verify_on_signup,
    otpTtlMinutes: Number(r.otp_ttl_minutes) || 10,
    otpLength: Number(r.otp_length) || 6,
  };
}

async function logSms(phone, purpose, result) {
  try {
    await db.query(
      'INSERT INTO sms_log (phone, purpose, status, error, message_sid) VALUES (?, ?, ?, ?, ?)',
      [phone, purpose, result.sent ? 'sent' : (result.skipped ? 'skipped' : 'failed'),
       result.error || null, result.sid || null]
    );
  } catch (e) { console.error('sms_log insert failed:', e.message); }
}

class SmsService {
  static async get() {
    return await getSettings();
  }

  static async getSafe() {
    const s = await getSettings();
    return {
      ...s,
      authToken: s.authToken ? '••••••••' : '',
      authTokenSet: !!s.authToken,
    };
  }

  static async update(patch, updatedBy) {
    const fields = [];
    const params = [];
    const map = {
      enabled: 'enabled',
      provider: 'provider',
      accountSid: 'account_sid',
      fromNumber: 'from_number',
      otpEnabled: 'otp_enabled',
      verifyOnSignup: 'verify_on_signup',
      otpTtlMinutes: 'otp_ttl_minutes',
      otpLength: 'otp_length',
    };
    for (const [key, col] of Object.entries(map)) {
      if (patch[key] !== undefined) {
        fields.push(col + ' = ?');
        const v = patch[key];
        params.push(typeof v === 'boolean' ? (v ? 1 : 0) : v);
      }
    }
    if (patch.authToken !== undefined && patch.authToken !== '' && patch.authToken !== '••••••••') {
      fields.push('auth_token = ?');
      params.push(patch.authToken);
    }
    if (fields.length === 0) return true;
    fields.push('updated_by = ?');
    params.push(updatedBy || null);
    await db.query('UPDATE sms_settings SET ' + fields.join(', ') + ' WHERE id = 1', params);
    return true;
  }

  /** Normalize a phone to E.164-ish (keeps leading +). */
  static normalize(phone) {
    let p = String(phone || '').replace(/[٠-٩]/g, c => String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g, c => String(c.charCodeAt(0)-1776)).replace(/[\s\-()]/g, '');
    if (!p.startsWith('+')) {
      if (p.startsWith('00')) p = '+' + p.slice(2);
      else if (p.startsWith('0')) p = '+964' + p.slice(1);  // default Iraq
      else p = '+' + p;
    }
    return p;
  }

  /** Send a raw SMS. */
  static async send(phone, body, purpose = 'generic') {
    const s = await getSettings();
    if (!s.enabled) {
      await logSms(phone, purpose, { skipped: true, error: 'SMS disabled' });
      return { skipped: true, reason: 'disabled' };
    }
    const client = await getTwilio();
    if (!client) {
      await logSms(phone, purpose, { skipped: true, error: 'No Twilio config' });
      return { skipped: true, reason: 'no_client' };
    }
    try {
      const m = await client.messages.create({
        from: s.fromNumber,
        to: phone,
        body,
      });
      await logSms(phone, purpose, { sent: true, sid: m.sid });
      return { sent: true, sid: m.sid };
    } catch (e) {
      await logSms(phone, purpose, { sent: false, error: e.message });
      return { sent: false, error: e.message };
    }
  }

  /** Send test SMS to a number. */
  static async test(phone) {
    const normalized = this.normalize(phone);
    return this.send(normalized, 'Erydu SMS test - if you got this, your Twilio config works.', 'test');
  }

  /** OTPs are account-bound, cryptographically random, hashed and single-use. */
  static otpHash(phone,code,purpose,userId) {
    return require('node:crypto').createHmac('sha256',process.env.JWT_SECRET).update([phone,code,purpose,userId].join('|')).digest('hex');
  }
  static async sendOtp(phone,purpose='verify',userId) {
    if(!Number.isInteger(Number(userId)) || Number(userId)<=0 || purpose!=='verify') throw new Error('Authenticated verification required');
    const s=await getSettings();
    if(!s.enabled || !s.otpEnabled || !s.accountSid || !s.authToken || !s.fromNumber) return {skipped:true,reason:'disabled'};
    const normalized=this.normalize(phone);
    const [[{recent}]]=await db.query("SELECT COUNT(*) AS recent FROM sms_otps WHERE (phone=? OR user_id=?) AND created_at>DATE_SUB(NOW(),INTERVAL 5 MINUTE)",[normalized,userId]);
    if(recent>=3)return {skipped:true,reason:'rate_limited'};
    const length=Math.min(8,Math.max(6,Number(s.otpLength)||6));
    const code=String(require('node:crypto').randomInt(0,10**length)).padStart(length,'0');
    const expiresAt=new Date(Date.now()+Math.min(15,Math.max(1,s.otpTtlMinutes))*60000);
    const [insert]=await db.query('INSERT INTO sms_otps (phone,code,code_hash,purpose,user_id,expires_at) VALUES (?,?,?,?,?,?)',[normalized,'',this.otpHash(normalized,code,purpose,userId),purpose,userId,expiresAt]);
    const r=await this.send(normalized,'Erydu verification code: '+code+'. Do not share it with anyone.',purpose);
    if(!r.sent)await db.query('UPDATE sms_otps SET used=1 WHERE id=?',[insert.insertId]);
    return {...r,phone:normalized,expiresAt};
  }
  static async verifyOtp(phone,code,purpose='verify',userId) {
    if(!Number.isInteger(Number(userId)) || Number(userId)<=0 || purpose!=='verify')return {ok:false};
    const normalized=this.normalize(phone), connection=await db.getConnection();
    try {
      await connection.beginTransaction();
      const [[row]]=await connection.query("SELECT id,attempts,code_hash FROM sms_otps WHERE phone=? AND purpose=? AND user_id=? AND used=0 AND expires_at>NOW() ORDER BY id DESC LIMIT 1 FOR UPDATE",[normalized,purpose,userId]);
      if(!row || row.attempts>=5 || !row.code_hash) {await connection.commit();return {ok:false};}
      const candidate=this.otpHash(normalized,String(code).trim(),purpose,userId);
      if(!require('node:crypto').timingSafeEqual(Buffer.from(candidate,'hex'),Buffer.from(row.code_hash,'hex'))) {
        await connection.query('UPDATE sms_otps SET attempts=attempts+1 WHERE id=?',[row.id]);await connection.commit();return {ok:false};
      }
      await connection.query('UPDATE sms_otps SET used=1 WHERE id=?',[row.id]);await connection.commit();return {ok:true,phone:normalized};
    }catch(e){await connection.rollback();throw e;}finally{connection.release();}
  }

}

module.exports = SmsService;
