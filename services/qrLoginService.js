'use strict';
const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const QRCode = require('qrcode');
const db = require('../config/database');
const TwoFA = require('./user2faService');
const hash = value => crypto.createHash('sha256').update(String(value)).digest('hex');
function fail(message, status = 400) { const e = new Error(message); e.status = status; throw e; }
function matches(value, stored) {
  const actual = hash(value);
  return typeof stored === 'string' && stored.length === 64 &&
    crypto.timingSafeEqual(Buffer.from(actual, 'hex'), Buffer.from(stored, 'hex'));
}
function credentials(id, secret) {
  if (!/^[a-f0-9]{32}$/.test(String(id || '')) || !/^[A-Za-z0-9_-]{43}$/.test(String(secret || ''))) fail('Invalid or expired QR request');
}
function live(row) {
  if (!row || new Date(row.expires_at).getTime() <= Date.now() || ['consumed','rejected'].includes(row.status)) fail('Invalid or expired QR request',410);
}
class QrLoginService {
  static async settings() {
    const [[row]] = await db.query('SELECT qr_enabled FROM auth_login_settings WHERE id=1');
    return { enabled: row?.qr_enabled === 1 };
  }
  static async requireEnabled() { if (!(await this.settings()).enabled) fail('QR sign-in is disabled',403); }
  static async setEnabled(enabled) {
    await db.query('UPDATE auth_login_settings SET qr_enabled=? WHERE id=1',[enabled?1:0]);
    if (!enabled) {
      require('./socketSessions').kind('qr');
      await db.query("UPDATE auth_qr_challenges SET status='rejected' WHERE status IN ('pending','scanned','approved')");
      await db.query('UPDATE auth_web_sessions SET revoked_at=NOW(3) WHERE revoked_at IS NULL AND kind=\'qr\'');
    }
    return this.settings();
  }
  static async create(agent) {
    await this.requireEnabled();
    const id=crypto.randomBytes(16).toString('hex'), browserSecret=crypto.randomBytes(32).toString('base64url'), scanSecret=crypto.randomBytes(32).toString('base64url');
    const confirmationCode=String(crypto.randomInt(100000,1000000));
    const expiresAt=new Date(Date.now()+120000);
    const browserName=String(agent || 'Web browser').replace(/[\x00-\x1f<>]/g,'').slice(0,180);
    await db.query('INSERT INTO auth_qr_challenges (id,browser_hash,scan_hash,confirmation_code,browser_name,created_at,expires_at) VALUES (?,?,?,?,?,NOW(3),?)',[id,hash(browserSecret),hash(scanSecret),confirmationCode,browserName,expiresAt]);
    // Opportunistic cleanup retains only short-term challenge metadata, never credentials.
    await db.query('DELETE FROM auth_qr_challenges WHERE expires_at < DATE_SUB(NOW(),INTERVAL 1 DAY)');
    const payload='https://erydu.com/login#qr=v1.'+id+'.'+scanSecret;
    return {id,browserSecret,confirmationCode,expiresAt,qrDataUrl:await QRCode.toDataURL(payload,{width:256,margin:2,errorCorrectionLevel:'M'})};
  }
  static async scanRow(id,secret) {
    credentials(id,secret); await this.requireEnabled();
    const [[row]]=await db.query('SELECT * FROM auth_qr_challenges WHERE id=?',[id]);
    live(row);
    if (!matches(secret,row.scan_hash)) fail('Invalid or expired QR request',410);
    return row;
  }
  static async inspect(user,id,secret) {
    const row=await this.scanRow(id,secret);
    if (row.user_id && row.user_id !== user.userId) fail('This request belongs to another account',409);
    if (!['pending','scanned'].includes(row.status)) fail('Request already confirmed',409);
    const [r]=await db.query("UPDATE auth_qr_challenges SET user_id=?,status='scanned' WHERE id=? AND status IN ('pending','scanned') AND (user_id IS NULL OR user_id=?) AND expires_at>NOW(3)",[user.userId,id,user.userId]);
    if(!r.affectedRows) fail('Invalid or expired QR request',410);
    return {browserName:row.browser_name,confirmationCode:row.confirmation_code,expiresAt:row.expires_at,requires2FA:(await TwoFA.status(user.userId)).enabled};
  }
  static async decide(user,{id,scanSecret,confirmationCode,approve,code,useBackup}) {
    const row=await this.scanRow(id,scanSecret);
    if(row.user_id !== user.userId || row.status !== 'scanned' || confirmationCode !== row.confirmation_code) fail('Scan and confirm this request first',409);
    if(approve && (await TwoFA.status(user.userId)).enabled) {
      if(!code) fail('Two-factor code required');
      if(useBackup) await TwoFA.verifyBackup(user.userId,code); else await TwoFA.verify(user.userId,code);
    }
    const [r]=await db.query("UPDATE auth_qr_challenges SET status=?,approver_iat=?,approver_version=?,approved_at=NOW(3) WHERE id=? AND user_id=? AND status='scanned' AND expires_at>NOW(3)",[approve?'approved':'rejected',Number(user.iat)||0,Number(user.av)||0,id,user.userId]);
    if(!r.affectedRows) fail('Invalid or expired QR request',410);
    return {approved:!!approve};
  }
  static async poll(id,browserSecret) {
    credentials(id,browserSecret); await this.requireEnabled();
    const connection=await db.getConnection();
    try {
      await connection.beginTransaction();
      const [[row]]=await connection.query('SELECT * FROM auth_qr_challenges WHERE id=? FOR UPDATE',[id]);
      if(!row || !matches(browserSecret,row.browser_hash)) fail('Invalid or expired QR request',410);
      if(new Date(row.expires_at).getTime()<=Date.now()) fail('QR request expired',410);
      if(['rejected','consumed'].includes(row.status)) { await connection.commit(); return {status:row.status}; }
      if(row.status!=='approved') { await connection.commit(); return {status:row.status}; }
      const [[user]]=await connection.query('SELECT * FROM users WHERE id=? FOR UPDATE',[row.user_id]);
      if(!user || (Number(user.auth_version)||0)!==(Number(row.approver_version)||0) || (Number(user.tokens_valid_after)||0) > (Number(row.approver_iat)||0)) fail('The approving session expired',401);
      const [[settings]]=await connection.query('SELECT qr_enabled FROM auth_login_settings WHERE id=1 FOR UPDATE');
      if(settings?.qr_enabled!==1) fail('QR sign-in is disabled',403);
      const sid=crypto.randomBytes(16).toString('hex');
      const token=await require('./sessionTokens').issue({userId:user.id,username:user.username,role:user.role,sid,authMethod:'qr'},{expiresIn:process.env.JWT_EXPIRES_IN||'7d',version:Number(user.auth_version)||0});
      const expiresAt=new Date(Math.min(jwt.decode(token).exp*1000,Date.now()+7*86400000));
      await connection.query('INSERT INTO auth_web_sessions (id,user_id,browser_name,created_at,expires_at) VALUES (?,?,?,NOW(3),?)',[sid,user.id,row.browser_name,expiresAt]);
      await connection.query("UPDATE auth_qr_challenges SET status='consumed',consumed_at=NOW(3) WHERE id=?",[id]);
      await connection.commit();
      return {status:'approved',token,user:require('./userService').publicUser(user)};
    } catch(e) { await connection.rollback(); throw e; } finally { connection.release(); }
  }
  static async sessions(userId) {
    const [rows]=await db.query('SELECT id,browser_name,created_at,expires_at FROM auth_web_sessions WHERE user_id=? AND revoked_at IS NULL AND expires_at>NOW(3) ORDER BY created_at DESC',[userId]);
    return rows;
  }
  static async revoke(userId,id) {
    if(!/^[a-f0-9]{32}$/.test(String(id))) fail('Invalid session');
    const [changed]=await db.query('UPDATE auth_web_sessions SET revoked_at=NOW(3) WHERE id=? AND user_id=?',[id,userId]);
    if(changed?.affectedRows)require('./socketSessions').session(id);
    return {success:true};
  }
}
module.exports=QrLoginService;