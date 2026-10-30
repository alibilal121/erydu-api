const jwt = require('jsonwebtoken');
const ChatService = require('../services/chatService');
const { notify } = require('../services/notificationService');
const db = require('../config/database');

// In-memory presence: userId -> Set of socketIds
const onlineUsers = new Map();
// userId -> pending "gone offline" Timeout. Mobile networks and browser
// tab lifecycle drop a socket constantly for reasons that aren't really
// "went offline" -- a brief network blip, switching wifi/cellular, the
// app backgrounding for a second. Broadcasting offline/online on every
// blip is what "comes and goes" looks like. Debounce it: don't tell
// anyone a user went offline until they've stayed disconnected for a
// few seconds: a reconnect within that window cancels the pending
// broadcast and nobody downstream ever sees a flicker.
const offlineTimers = new Map();
const OFFLINE_GRACE_MS = 8000;

// Per-user fixed-window rate limits for the two socket events that write
// to the database and fan out to other users -- unlike REST routes,
// socket events never pass through Express's rate-limit middleware, so
// without this a compromised/malicious client could flood messages or
// reactions at whatever rate the network allows.
const rateLimitState = new Map(); // `${event}:${userId}` -> { count, windowStart }
function withinRateLimit(event, userId, max, windowMs) {
  const key = `${event}:${userId}`;
  const now = Date.now();
  const entry = rateLimitState.get(key);
  if (!entry || now - entry.windowStart > windowMs) {
    rateLimitState.set(key, { count: 1, windowStart: now });
    return true;
  }
  if (entry.count >= max) return false;
  entry.count += 1;
  return true;
}

const fs = require('fs');
function presenceDbg(msg) {
  try { fs.appendFileSync('/tmp/presence_debug_capture.log', new Date().toISOString() + ' ' + msg + '\n'); } catch (_) {}
}

module.exports = function attachChatSocket(io) {
  require('../services/socketSessions').setIo(io);
  // Auth middleware — verify JWT on connect
  io.use(async (socket, next) => {
    try {
      const supplied=socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace('Bearer ', '');
      const token = supplied && !supplied.startsWith('cookie-session:') ? supplied : require('../middleware/browserSession').socketToken(socket);
      if (!token) return next(new Error('No token'));
      // No fallback secret: jwt.verify throws on an undefined secret, so a
      // missing env var fails closed. tokenGuard also rejects pending-2FA
      // and revoked tokens.
      const user = await require('../services/tokenGuard').userFromToken(token);
      socket.sessionToken=token;
      socket.staffVerified=!!(user && ['admin','developer'].includes(user.role) && user.authMethod!=='qr' && user.browserScope!=='web' && Number(user.twofa_verified_at)>Math.floor(Date.now()/1000)-12*3600 && (await require('../services/admin2faService').status(user.userId)).enabled);
      socket.userId = user && user.userId;
      socket.userRole = user && user.role;
      if (!socket.userId) return next(new Error('Auth failed'));
      next();
    } catch (err) {
      next(new Error('Auth failed'));
    }
  });

  // A socket becomes "active" on connect (default: just opened the app)
  // and whenever the client reports its lifecycle/visibility state as
  // foreground (see chat:active below). It becomes "inactive" on an
  // explicit background report or a real disconnect -- both go through
  // the same debounced offline path, so a background report and a network
  // drop behave identically from everyone else's point of view.
  async function markActive(socket) {
    const userId = socket.userId;

    const wasOnline = onlineUsers.has(userId) && onlineUsers.get(userId).size > 0;
    const hadPendingOffline = offlineTimers.has(userId);
    presenceDbg(`ACTIVE user=${userId} socket=${socket.id} wasOnline=${wasOnline} hadPendingOffline=${hadPendingOffline}`);
    if (hadPendingOffline) {
      clearTimeout(offlineTimers.get(userId));
      offlineTimers.delete(userId);
    }
    if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set());
    onlineUsers.get(userId).add(socket.id);
    if (!wasOnline) {
      try {
        if (await ChatService.canShowOnlineStatus(userId)) {
          socket.broadcast.emit('chat:presence', { userId, online: true });
        }
      } catch (e) {
        presenceDbg(`markActive broadcast error: ${e.message}`);
      }
    }
  }

  function markInactive(socket) {
    const userId = socket.userId;
    const set = onlineUsers.get(userId);
    presenceDbg(`INACTIVE user=${userId} socket=${socket.id} wasTracked=${!!(set && set.has(socket.id))}`);
    if (!set || !set.has(socket.id)) return;
    set.delete(socket.id);
    if (set.size === 0) {
      presenceDbg(`SCHEDULING offline timer for user=${userId} in ${OFFLINE_GRACE_MS}ms`);
      const timer = setTimeout(async () => {
        offlineTimers.delete(userId);
        const stillEmpty = !onlineUsers.has(userId) || onlineUsers.get(userId).size === 0;
        presenceDbg(`TIMER FIRED for user=${userId} stillEmpty=${stillEmpty}`);
        if (!stillEmpty) return;
        onlineUsers.delete(userId);
        try {
          const canShow = await ChatService.canShowOnlineStatus(userId);
          presenceDbg(`BROADCASTING offline for user=${userId} canShow=${canShow}`);
          if (canShow) io.emit('chat:presence', { userId, online: false });
        } catch (e) {
          presenceDbg(`offline broadcast ERROR for user=${userId}: ${e.message}`);
        }
      }, OFFLINE_GRACE_MS);
      offlineTimers.set(userId, timer);
    }
  }

  io.on('connection', (socket) => {
    socket.use(async (_packet,next)=>{
      const user=await require('../services/tokenGuard').userFromToken(socket.sessionToken);
      if(!user){socket.disconnect(true);return next(new Error('Session expired'));}
      next();
    });

    const userId = socket.userId;
    const claims=jwt.decode(socket.sessionToken);
    if(claims?.sid)socket.join('session:'+claims.sid);
    socket.join('auth-kind:'+(claims?.authMethod||'native'));
    const expiryTimer=setTimeout(()=>socket.disconnect(true),Math.max(1,Math.min((claims?.exp||0)*1000-Date.now(),2147483647)));
    socket.once('disconnect',()=>clearTimeout(expiryTimer));
    console.log(`🔌 Chat: user ${userId} connected (socket ${socket.id})`);

    // Update last_seen on connect
    db.query('UPDATE users SET last_seen = NOW() WHERE id = ?', [userId]).catch(() => {});

    // Auto-join rooms for every conversation this user is in
    (async () => {
      try {
        const convs = await ChatService.listMyConversations(userId);
        for (const c of convs) {
          socket.join(`conv:${c.id}`);
        }

        // Presence starts active by default (matches "just opened the
        // app") -- both clients immediately follow up with a chat:active
        // report reflecting their real current foreground/background
        // state, so this only matters for the brief window before that
        // arrives.
        await markActive(socket);

        // Tell the newly-connected socket who's *already* online. Without
        // this, a client only learns about presence from broadcasts that
        // happen after its own socket connects -- if someone else came
        // online earlier (or this client is simply reconnecting, e.g. a
        // page refresh), that broadcast already happened and is gone, so
        // the client would wrongly show them offline until the next time
        // that user's own connection state happens to change.
        const currentlyOnlineIds = [];
        for (const otherId of onlineUsers.keys()) {
          if (otherId === userId) continue;
          if (await ChatService.canShowOnlineStatus(otherId)) currentlyOnlineIds.push(otherId);
        }
        socket.emit('chat:presence:sync', { onlineUserIds: currentlyOnlineIds });
      } catch (e) {
        console.error('Auto-join error:', e.message);
      }
    })();

    // ── Foreground/background signal from the client (app lifecycle on
    // Flutter, document visibility on the React web app) ──
    socket.on('chat:active', (raw) => {
      if (raw && raw.active) markActive(socket); else markInactive(socket);
    });

    // ── Join a specific conversation ──
    socket.on('chat:join', async (raw, cb) => {
      const conversationId = Number(raw?.conversationId);
      try {
        const isPart = await ChatService.isParticipant(conversationId, userId);
        if (!isPart) return cb?.({ error: 'Not a participant' });
        socket.join(`conv:${conversationId}`);
        cb?.({ ok: true });
      } catch (e) {
        cb?.({ error: e.message });
      }
    });

    // ── Send message ──
    socket.on('chat:message', async (payload, cb) => {
      try {
        if (!withinRateLimit('chat:message', userId, 20, 10000)) {
          return cb?.({ error: 'Sending too fast -- please slow down.' });
        }
        const {
          conversationId, body = '', replyToId = null,
          attachmentUrl = null, attachmentType = null, metadata = null,
        } = payload || {};
        const hasAttachment = !!attachmentUrl && !!attachmentType;
        const hasMetadata = !!metadata && typeof metadata === 'object';
        if (!conversationId || (!body?.trim() && !hasAttachment && !hasMetadata)) {
          return cb?.({ error: 'conversationId and (body or attachment) required' });
        }
        const msg = await ChatService.sendMessage(conversationId, userId, {
          body, replyToId, attachmentUrl, attachmentType, metadata,
        });
        // Emit to everyone in the room (including sender)
        io.to(`conv:${conversationId}`).emit('chat:message', msg);

        // Also notify participants who aren't in the room via personal channel
        const pids = await ChatService.getParticipantIds(conversationId);
        for (const pid of pids) {
          if (pid !== userId) {
            io.to(`user:${pid}`).emit('chat:notification', {
              conversationId,
              message: msg,
            });
          }
        }

        cb?.({ ok: true, message: msg });
      } catch (e) {
        cb?.({ error: e.message });
      }
    });

    // ── Typing indicator ──
    socket.on('chat:typing', async (raw) => {
      const conversationId = Number(raw?.conversationId);
      const isTyping = raw?.isTyping;
      try {
        const isPart = await ChatService.isParticipant(conversationId, userId);
        if (!isPart) return;
        socket.to(`conv:${conversationId}`).emit('chat:typing', {
          conversationId, userId, isTyping: !!isTyping,
        });
      } catch (_) {}
    });

    // ── Mark read ──
    socket.on('chat:read', async (raw, cb) => {
      const conversationId = Number(raw?.conversationId);
      const messageId = Number(raw?.messageId);
      try {
        await ChatService.markRead(conversationId, userId, messageId);
        socket.to(`conv:${conversationId}`).emit('chat:read', {
          conversationId, userId, messageId,
        });
        cb?.({ ok: true });
      } catch (e) {
        cb?.({ error: e.message });
      }
    });

    // ── React to a message ──
    socket.on('chat:reaction', async (raw, cb) => {
      const messageId = Number(raw?.messageId);
      const emoji = raw?.emoji;
      try {
        if (!withinRateLimit('chat:reaction', userId, 30, 10000)) {
          return cb?.({ error: 'Too many reactions -- please slow down.' });
        }
        const result = await ChatService.addReaction(messageId, userId, emoji);
        // Fetch fresh reaction state and broadcast to the whole room
        const reactions = await ChatService.getMessageReactions(messageId);
        io.to(`conv:${result.conversationId}`).emit('chat:reaction', {
          messageId,
          reactions,
          actorUserId: userId,
          userId,
          emoji,
          added: result.added,
          removed: result.removed,
        });
        cb?.({ ok: true, ...result });
      } catch (e) {
        cb?.({ error: e.message });
      }
    });

    // ── Leave room ──
    socket.on('chat:leave', (raw) => {
      const conversationId = Number(raw?.conversationId);
      socket.leave(`conv:${conversationId}`);
    });

    // ── Personal channel (for notifications) ──
    socket.join(`user:${userId}`);
    // Admins get the live Agent Office feed.
    if (socket.staffVerified) socket.join('admin:agent-office');

    // ── Disconnect ──
    socket.on('disconnect', (reason) => {
      presenceDbg(`DISCONNECT user=${userId} socket=${socket.id} reason=${reason}`);
      markInactive(socket);
      // Persist last_seen
      db.query('UPDATE users SET last_seen = NOW() WHERE id = ?', [userId]).catch(() => {});
      console.log(`🔌 Chat: user ${userId} disconnected`);
    });
  });
};
