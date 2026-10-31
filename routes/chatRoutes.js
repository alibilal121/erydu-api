const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ChatService = require('../services/chatService');
const db = require('../config/database');

router.use(auth);

// ── List my conversations ───────────────────────────
router.get('/conversations', async (req, res) => {
  try {
    const list = await ChatService.listMyConversations(req.user.userId);
    res.json(list);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Create conversation ─────────────────────────────
router.post('/conversations', async (req, res) => {
  try {
    const { type = 'direct', participantIds = [], title = null, avatar = null } = req.body;

    // ── Privacy enforcement for 1:1 conversations ──
    if (type === 'direct' && participantIds.length === 1) {
      const meId = req.user.userId;
      const otherId = participantIds[0];

      const [settingsRows] = await require('../config/database').query(
        `SELECT setting_value FROM user_settings
         WHERE user_id = ? AND setting_key = 'privacy_who_can_message' LIMIT 1`,
        [otherId]
      );
      const raw = settingsRows[0]?.setting_value;
      let whoCan = 'everyone';
      if (raw) {
        try { whoCan = JSON.parse(raw); } catch { whoCan = String(raw).replace(/^"|"$/g, ''); }
      }

      // ── Block check ──
      const [blocks] = await require('../config/database').query(
        `SELECT 1 FROM user_blocks
         WHERE (blocker_id = ? AND blocked_id = ?)
            OR (blocker_id = ? AND blocked_id = ?)
         LIMIT 1`,
        [meId, otherId, otherId, meId]
      );
      if (blocks.length > 0) {
        return res.status(403).json({
          error: 'Cannot message this user',
          code: 'blocked',
        });
      }

      if (whoCan === 'nobody') {
        return res.status(403).json({
          error: 'This user does not accept direct messages',
          code: 'privacy_nobody',
        });
      }

      if (whoCan === 'friends') {
        const [friends] = await require('../config/database').query(
          `SELECT 1 FROM friendships
           WHERE (user_a_id = ? AND user_b_id = ?)
              OR (user_a_id = ? AND user_b_id = ?) LIMIT 1`,
          [meId, otherId, otherId, meId]
        );
        if (friends.length === 0) {
          return res.status(403).json({
            error: 'This user only accepts messages from friends',
            code: 'privacy_friends_only',
          });
        }
      }
    }

    const conv = await ChatService.createConversation(req.user.userId, {
      type, participantIds, title, avatar,
    });
    res.status(201).json(conv);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Get one conversation ────────────────────────────
router.get('/conversations/:id', async (req, res) => {
  try {
    const conv = await ChatService.getConversation(req.params.id, req.user.userId);
    res.json(conv);
  } catch (e) { res.status(404).json({ error: e.message }); }
});

// ── Get messages (paginated) ────────────────────────
router.get('/conversations/:id/messages', async (req, res) => {
  try {
    const before = req.query.before ? parseInt(req.query.before) : null;
    const limit = parseInt(req.query.limit) || 50;
    const msgs = await ChatService.getMessages(req.params.id, req.user.userId, { before, limit });
    res.json(msgs);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Send message (REST fallback) ────────────────────
router.post('/conversations/:id/messages', async (req, res) => {
  try {
    const { body, replyToId, attachmentUrl, attachmentType, metadata } = req.body;
    const msg = await ChatService.sendMessage(req.params.id, req.user.userId, {
      body, replyToId, attachmentUrl, attachmentType, metadata,
    });
    const io = req.app.get('io');
    if (io) {
      io.to(`conv:${req.params.id}`).emit('chat:message', msg);
      try {
        const pids = await ChatService.getParticipantIds(req.params.id);
        for (const pid of pids) {
          if (pid !== req.user.userId) {
            io.to(`user:${pid}`).emit('chat:notification', {
              conversationId: Number(req.params.id),
              message: msg,
            });
          }
        }
      } catch (_) {}
    }
    res.status(201).json(msg);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Search messages across all my conversations ─────
router.get('/search', async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    const limit = Math.min(Number(req.query.limit) || 50, 100);
    const results = await ChatService.searchMessages(req.user.userId, q, limit);
    res.json(results);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Mute / unmute a conversation ─────────────────────
router.post('/conversations/:id/mute', async (req, res) => {
  try {
    const { muted = true, duration = null } = req.body || {};
    // duration: null | '8h' | '1w' | 'always'
    let mutedUntil = null;
    if (muted && duration === '8h') mutedUntil = new Date(Date.now() + 8 * 60 * 60 * 1000);
    else if (muted && duration === '1w') mutedUntil = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    // 'always' or null → mutedUntil stays null (indefinite)

    const [r] = await db.query(
      `UPDATE conversation_participants
       SET muted = ?, muted_until = ?
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL`,
      [muted ? 1 : 0, mutedUntil, req.params.id, req.user.userId]
    );
    if (r.affectedRows === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true, muted: !!muted, mutedUntil });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Pin / Unpin ─────────────────────────────────────
router.post('/messages/:id/pin', async (req, res) => {
  try {
    const { pinned = true, conversationId } = req.body || {};
    if (!conversationId) return res.status(400).json({ error: 'conversationId required' });
    const result = await ChatService.pinMessage(
      Number(conversationId), Number(req.params.id), req.user.userId, !!pinned
    );
    const io = req.app.get('io');
    if (io) io.to(`conv:${conversationId}`).emit('chat:pin', result);
    res.json({ success: true, ...result });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.get('/conversations/:id/pinned', async (req, res) => {
  try {
    res.json(await ChatService.getPinnedMessages(req.params.id, req.user.userId));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Star / Unstar (personal bookmark) ───────────────
router.post('/messages/:id/star', async (req, res) => {
  try {
    const { starred = true } = req.body || {};
    const result = await ChatService.starMessage(Number(req.params.id), req.user.userId, !!starred);
    res.json({ success: true, ...result });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.get('/starred', async (req, res) => {
  try {
    res.json(await ChatService.getStarredMessages(req.user.userId));
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Mark read ───────────────────────────────────────
router.post('/conversations/:id/read', async (req, res) => {
  try {
    const { messageId } = req.body;
    if (!messageId) return res.status(400).json({ error: 'messageId required' });
    await ChatService.markRead(req.params.id, req.user.userId, messageId);
    res.json({ success: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Delete own message ──────────────────────────────
router.delete('/messages/:id', async (req, res) => {
  try {
    const result = await ChatService.deleteMessage(req.params.id, req.user.userId, false);
    res.json({ success: true, ...result });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Leave conversation ──────────────────────────────
router.post('/conversations/:id/leave', async (req, res) => {
  try {
    await ChatService.removeParticipant(req.params.id, req.user.userId, req.user.userId);
    try {
      const [actor] = await require('../config/database').query(
        'SELECT username FROM users WHERE id = ?', [req.user.userId]
      );
      const actorName = actor[0]?.username || 'Someone';
      const sysMsg = await ChatService.systemMessage(
        Number(req.params.id),
        `${actorName} left the group`
      );
      const io2 = req.app.get('io');
      if (sysMsg && io2) {
        io2.to(`conv:${req.params.id}`).emit('chat:message', sysMsg);
      }
    } catch (_) {}
    res.json({ success: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Add participant (group) ─────────────────────────
router.post('/conversations/:id/add', async (req, res) => {
  try {
    const { userId, userIds } = req.body;
    const list = Array.isArray(userIds) ? userIds : (userId ? [userId] : []);
    if (list.length === 0) return res.status(400).json({ error: 'userId or userIds required' });

    const convId = Number(req.params.id);
    const results = await ChatService.addParticipants(convId, req.user.userId, list);

    const io = req.app.get('io');
    const added = results.filter(r => r.ok).map(r => r.userId);

    if (added.length > 0) {
      // Best-effort: a group add shouldn't fail because the system message
      // or a push notification hit an error -- same "leave" pattern above.
      try {
        const db = require('../config/database');
        const [actorRows] = await db.query('SELECT username FROM users WHERE id = ?', [req.user.userId]);
        const actorName = actorRows[0]?.username || 'Someone';
        const [addedRows] = await db.query(
          `SELECT id, username FROM users WHERE id IN (?)`, [added]
        );
        const addedNames = addedRows.map(u => u.username);
        const namesText = addedNames.length === 1
          ? addedNames[0]
          : addedNames.length === 2
            ? `${addedNames[0]} and ${addedNames[1]}`
            : `${addedNames.slice(0, -1).join(', ')}, and ${addedNames[addedNames.length - 1]}`;
        const sysMsg = await ChatService.systemMessage(convId, `${actorName} added ${namesText}`);
        if (sysMsg && io) io.to(`conv:${convId}`).emit('chat:message', sysMsg);

        const [[conv]] = await db.query('SELECT title FROM conversations WHERE id = ?', [convId]);
        const NotificationService = require('../services/notificationService');
        for (const uid of added) {
          NotificationService.notify(uid, {
            type: 'chat',
            category: 'chat',
            channels: ['push'],
            override: {
              title: conv?.title || 'New group',
              body: `${actorName} added you to the group`,
              action_url: `/chat/${convId}`,
            },
            data: { conversationId: convId, type: 'chat' },
          }).catch(() => {});
        }
      } catch (e) {
        console.error('add-participant system message/notify error:', e.message);
      }

      for (const uid of added) {
        io?.to(`user:${uid}`).emit('chat:conversation-added', { conversationId: convId });
      }
      io?.to(`conv:${convId}`).emit('chat:conversation-updated', { conversationId: convId, added });
    }

    res.json({ success: true, results });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Update conversation (title / avatar) ────────────
router.put('/conversations/:id', async (req, res) => {
  try {
    const { title, avatar } = req.body;
    await ChatService.updateConversation(req.params.id, req.user.userId, { title, avatar });

    const io = req.app.get('io');
    if (io) io.to(`conv:${req.params.id}`).emit('chat:conversation-updated', {
      conversationId: Number(req.params.id), title, avatar,
    });

    res.json({ success: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Promote / demote admin ──────────────────────────
router.put('/conversations/:id/participants/:userId/role', async (req, res) => {
  try {
    const { role } = req.body;
    await ChatService.setParticipantRole(req.params.id, req.user.userId, req.params.userId, role);

    const io = req.app.get('io');
    if (io) io.to(`conv:${req.params.id}`).emit('chat:conversation-updated', {
      conversationId: Number(req.params.id), userId: Number(req.params.userId), role,
    });

    res.json({ success: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Delete group (owner only, soft delete) ──────────
router.delete('/conversations/:id', async (req, res) => {
  try {
    const result = await ChatService.deleteConversation(req.params.id, req.user.userId);

    const io = req.app.get('io');
    if (io) {
      if (result.scope === 'group') {
        // Group deleted for everyone — notify the room
        io.to(`conv:${req.params.id}`).emit('chat:conversation-deleted', {
          conversationId: Number(req.params.id),
        });
      } else {
        // Direct chat hidden for one user — notify just that user
        io.to(`user:${req.user.userId}`).emit('chat:conversation-deleted', {
          conversationId: Number(req.params.id),
        });
      }
    }

    res.json({ success: true, ...result });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Remove participant ──────────────────────────────
router.delete('/conversations/:id/participants/:userId', async (req, res) => {
  try {
    await ChatService.removeParticipant(req.params.id, req.user.userId, req.params.userId);
    res.json({ success: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Total unread count ──────────────────────────────
router.get('/unread-count', async (req, res) => {
  try {
    const result = await ChatService.unreadCount(req.user.userId);
    res.json(result);
  } catch (e) { res.status(500).json({ error: e.message }); }
});


// ── React to a message ──────────────────────────────
router.post('/messages/:id/reactions', async (req, res) => {
  try {
    const { emoji } = req.body;
    const msgId = Number(req.params.id);
    const result = await ChatService.addReaction(
      msgId, req.user.userId, emoji
    );

    // Fetch the full reactions map so clients get the complete state
    const reactions = await ChatService.getMessageReactions(msgId);

    const io = req.app.get('io');
    if (io && result.conversationId) {
      io.to(`conv:${result.conversationId}`).emit('chat:reaction', {
        messageId: msgId,
        userId: req.user.userId,
        emoji,
        added: result.added,
        removed: result.removed,
        reactions,
      });
    }

    res.json({ ...result, reactions });
  } catch (e) { res.status(400).json({ error: e.message }); }
});


// ── Conversation info (participants + counts) ────────────
router.get('/conversations/:id/info', async (req, res) => {
  try {
    const userId = req.user.userId;
    const convId = req.params.id;

    // Verify participant
    const [access] = await db.query(
      `SELECT 1 FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL`,
      [convId, userId]
    );
    if (access.length === 0) return res.status(403).json({ error: 'Not a participant' });

    const [convs] = await db.query(
      `SELECT c.id, c.type, c.title, c.avatar, c.created_at,
              COALESCE(cp.muted, 0) AS muted
       FROM conversations c
       LEFT JOIN conversation_participants cp
         ON cp.conversation_id = c.id AND cp.user_id = ?
       WHERE c.id = ?`,
      [userId, convId]
    );
    if (convs.length === 0) return res.status(404).json({ error: 'Not found' });
    const conv = convs[0];

    const [participants] = await db.query(
      `SELECT cp.user_id AS id, cp.role, cp.joined_at,
              u.username, u.avatar, u.last_seen
       FROM conversation_participants cp
       JOIN users u ON u.id = cp.user_id
       WHERE cp.conversation_id = ? AND cp.left_at IS NULL
       ORDER BY cp.role DESC, u.username ASC`,
      [convId]
    );

    // Counts of shared media
    const [[{ images }]] = await db.query(
      `SELECT COUNT(*) AS images FROM messages
       WHERE conversation_id = ? AND attachment_type = 'image' AND deleted_at IS NULL`,
      [convId]
    );
    const [[{ files }]] = await db.query(
      `SELECT COUNT(*) AS files FROM messages
       WHERE conversation_id = ? AND attachment_type = 'file' AND deleted_at IS NULL`,
      [convId]
    );
    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) AS total FROM messages
       WHERE conversation_id = ? AND deleted_at IS NULL`,
      [convId]
    );

    res.json({
      conversation: {
        id: conv.id,
        type: conv.type,
        title: conv.title,
        avatarUrl: conv.avatar,
        createdAt: conv.created_at,
        muted: !!conv.muted,
      },
      participants: await Promise.all(participants.map(async (p) => ({
        id: p.id,
        username: p.username,
        avatarUrl: p.avatar,
        role: p.role,
        lastSeen: p.id === userId || await ChatService.canShowOnlineStatus(p.id)
          ? p.last_seen
          : null,
        joinedAt: p.joined_at,
        isMe: p.id === userId,
      }))),
      counts: { images, files, total, members: participants.length },
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Shared media (images/files) ──────────────────────────
router.get('/conversations/:id/media', async (req, res) => {
  try {
    const userId = req.user.userId;
    const convId = req.params.id;
    const type = String(req.query.type || 'image');
    const limit = Math.min(Number(req.query.limit) || 50, 100);

    const [access] = await db.query(
      `SELECT 1 FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL`,
      [convId, userId]
    );
    if (access.length === 0) return res.status(403).json({ error: 'Not a participant' });

    if (!['image','file'].includes(type)) return res.status(400).json({ error: 'Bad type' });

    const [rows] = await db.query(
      `SELECT m.id, m.body, m.attachment_url AS attachmentUrl,
              m.attachment_type AS attachmentType,
              m.created_at AS createdAt,
              u.username AS senderUsername, u.id AS senderId
       FROM messages m
       JOIN users u ON u.id = m.sender_id
       WHERE m.conversation_id = ?
         AND m.attachment_type = ?
         AND m.deleted_at IS NULL
         AND m.attachment_url IS NOT NULL
       ORDER BY m.id DESC
       LIMIT ?`,
      [convId, type, limit]
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});


// ── Toggle favorite ──────────────────────────────────────
router.post('/conversations/:id/favorite', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { favorite = true } = req.body || {};
    const [r] = await db.query(
      `UPDATE conversation_participants
       SET is_favorite = ?
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL`,
      [favorite ? 1 : 0, req.params.id, userId]
    );
    if (r.affectedRows === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true, isFavorite: !!favorite });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Toggle archive ───────────────────────────────────────
router.post('/conversations/:id/archive', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { archived = true } = req.body || {};
    const [r] = await db.query(
      `UPDATE conversation_participants
       SET is_archived = ?
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL`,
      [archived ? 1 : 0, req.params.id, userId]
    );
    if (r.affectedRows === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true, isArchived: !!archived });
  } catch (e) { res.status(400).json({ error: e.message }); }
});


// ── Export chat as .txt ──────────────────────────────────
router.get('/conversations/:id/export', async (req, res) => {
  try {
    const userId = req.user.userId;
    const convId = req.params.id;

    // Verify participant
    const [access] = await db.query(
      `SELECT cleared_message_id FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL`,
      [convId, userId]
    );
    if (access.length === 0) return res.status(403).json({ error: 'Not a participant' });
    const clearedId = access[0].cleared_message_id || 0;

    // Load conversation title for filename
    const [convs] = await db.query(
      'SELECT id, type, title FROM conversations WHERE id = ?',
      [convId]
    );
    if (convs.length === 0) return res.status(404).json({ error: 'Not found' });
    const conv = convs[0];

    // Load all messages (cap at 5000 most recent)
    const [rows] = await db.query(
      `SELECT m.id, m.body, m.attachment_type AS attachmentType,
              m.attachment_url AS attachmentUrl,
              m.deleted_at AS deletedAt, m.created_at AS createdAt,
              u.username AS senderUsername
       FROM messages m
       JOIN users u ON u.id = m.sender_id
       WHERE m.conversation_id = ? AND m.id > ?
       ORDER BY m.id ASC
       LIMIT 5000`,
      [convId, clearedId]
    );

    // Build text export
    const lines = [];
    lines.push('════════════════════════════════════════════');
    lines.push('  Chat Export — Daybook');
    lines.push('════════════════════════════════════════════');
    lines.push('');
    lines.push('Conversation: ' + (conv.title || (conv.type === 'group' ? 'Group' : 'Direct chat')));
    lines.push('Type: ' + conv.type);
    lines.push('Total messages: ' + rows.length);
    lines.push('Exported at: ' + new Date().toISOString());
    lines.push('');
    lines.push('────────────────────────────────────────────');
    lines.push('');

    const pad = (n) => String(n).padStart(2, '0');

    for (const m of rows) {
      const d = new Date(m.createdAt);
      const dateStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      const timeStr = `${pad(d.getHours())}:${pad(d.getMinutes())}`;

      let body = '';
      if (m.deletedAt) {
        body = '[This message was deleted]';
      } else if (m.attachmentType === 'image') {
        body = m.body ? `${m.body} [Photo: ${m.attachmentUrl}]` : `[Photo: ${m.attachmentUrl}]`;
      } else if (m.attachmentType === 'audio') {
        body = m.body ? `${m.body} [Voice message]` : '[Voice message]';
      } else if (m.attachmentType === 'file') {
        const fname = (m.attachmentUrl || '').split('/').pop();
        body = m.body ? `${m.body} [File: ${fname}]` : `[File: ${fname}]`;
      } else if (m.attachmentType === 'result') {
        body = m.body ? `${m.body} [Shared result]` : '[Shared result]';
      } else {
        body = m.body || '';
      }

      lines.push(`[${dateStr} ${timeStr}] ${m.senderUsername}: ${body}`);
    }

    lines.push('');
    lines.push('── End of export ──');

    const text = lines.join('\n');

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="chat-${convId}-${new Date().toISOString().slice(0,10)}.txt"`
    );
    res.send(text);
  } catch (e) { res.status(500).json({ error: e.message }); }
});


// ── Bulk delete messages (select mode) ───────────────────
router.post('/messages/bulk-delete', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { messageIds = [] } = req.body || {};
    if (!Array.isArray(messageIds) || messageIds.length === 0) {
      return res.status(400).json({ error: 'messageIds required' });
    }
    if (messageIds.length > 200) {
      return res.status(400).json({ error: 'Too many messages (max 200)' });
    }

    // Only soft-delete messages the user sent
    const [r] = await db.query(
      `UPDATE messages
       SET deleted_at = NOW(), body = NULL, attachment_url = NULL
       WHERE id IN (?) AND sender_id = ? AND deleted_at IS NULL`,
      [messageIds, userId]
    );

    res.json({ ok: true, deleted: r.affectedRows });
  } catch (e) { res.status(400).json({ error: e.message }); }
});


// ── Block a user ─────────────────────────────────────────
router.post('/users/:id/block', async (req, res) => {
  try {
    const blockerId = req.user.userId;
    const blockedId = req.params.id;
    if (Number(blockerId) === Number(blockedId)) {
      return res.status(400).json({ error: 'Cannot block yourself' });
    }
    await db.query(
      `INSERT INTO user_blocks (blocker_id, blocked_id)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE created_at = created_at`,
      [blockerId, blockedId]
    );
    res.json({ ok: true, blocked: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Unblock a user ───────────────────────────────────────
router.delete('/users/:id/block', async (req, res) => {
  try {
    const blockerId = req.user.userId;
    const blockedId = req.params.id;
    await db.query(
      'DELETE FROM user_blocks WHERE blocker_id = ? AND blocked_id = ?',
      [blockerId, blockedId]
    );
    res.json({ ok: true, blocked: false });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── List my blocked users ────────────────────────────────
router.get('/blocks', async (req, res) => {
  try {
    const userId = req.user.userId;
    const [rows] = await db.query(
      `SELECT u.id, u.username, u.avatar, ub.created_at AS blockedAt
       FROM user_blocks ub
       JOIN users u ON u.id = ub.blocked_id
       WHERE ub.blocker_id = ?
       ORDER BY ub.created_at DESC`,
      [userId]
    );
    res.json(rows.map(r => ({
      id: r.id,
      username: r.username,
      avatar: r.avatar,
      blockedAt: r.blockedAt,
    })));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Block status for a specific user ─────────────────────
router.get('/users/:id/block-status', async (req, res) => {
  try {
    const meId = req.user.userId;
    const otherId = req.params.id;
    const [[byMe]] = await db.query(
      'SELECT 1 FROM user_blocks WHERE blocker_id = ? AND blocked_id = ? LIMIT 1',
      [meId, otherId]
    );
    const [[byThem]] = await db.query(
      'SELECT 1 FROM user_blocks WHERE blocker_id = ? AND blocked_id = ? LIMIT 1',
      [otherId, meId]
    );
    res.json({ blocked: !!byMe, blockedByThem: !!byThem });
  } catch (e) { res.status(500).json({ error: e.message }); }
});


// ── Mark as unread (WhatsApp-style flag, cleared by markRead) ──
router.post('/conversations/:id/unread', async (req, res) => {
  try {
    const [r] = await db.query(
      `UPDATE conversation_participants
       SET marked_unread = 1
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL AND deleted_at IS NULL`,
      [req.params.id, req.user.userId]
    );
    if (r.affectedRows === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true, markedUnread: true });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Clear chat (hide all current messages for me only) ──
router.post('/conversations/:id/clear', async (req, res) => {
  try {
    const convId = req.params.id;
    const userId = req.user.userId;
    const [[{ maxId }]] = await db.query(
      'SELECT MAX(id) AS maxId FROM messages WHERE conversation_id = ?',
      [convId]
    );
    const [r] = await db.query(
      `UPDATE conversation_participants
       SET cleared_message_id = ?,
           last_read_message_id = GREATEST(COALESCE(last_read_message_id, 0), ?),
           marked_unread = 0
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL AND deleted_at IS NULL`,
      [maxId || 0, maxId || 0, convId, userId]
    );
    if (r.affectedRows === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true, clearedMessageId: maxId || 0 });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Report a conversation ────────────────────────────────
router.post('/conversations/:id/report', async (req, res) => {
  try {
    const convId = Number(req.params.id);
    const userId = req.user.userId;
    const reason = req.body?.reason ? String(req.body.reason).slice(0, 500) : null;

    const [access] = await db.query(
      `SELECT 1 FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL`,
      [convId, userId]
    );
    if (access.length === 0) return res.status(404).json({ error: 'Not found' });

    // For direct chats, record who is being reported
    const [[conv]] = await db.query('SELECT type FROM conversations WHERE id = ?', [convId]);
    let reportedUserId = null;
    if (conv?.type === 'direct') {
      const [others] = await db.query(
        'SELECT user_id FROM conversation_participants WHERE conversation_id = ? AND user_id != ? LIMIT 1',
        [convId, userId]
      );
      reportedUserId = others[0]?.user_id || null;
    }

    // One open report per reporter per conversation
    const [existing] = await db.query(
      `SELECT id FROM chat_reports WHERE reporter_id = ? AND conversation_id = ? AND status = 'open' LIMIT 1`,
      [userId, convId]
    );
    if (existing.length > 0) return res.json({ ok: true, reportId: existing[0].id, duplicate: true });

    const [r] = await db.query(
      `INSERT INTO chat_reports (reporter_id, conversation_id, reported_user_id, reason)
       VALUES (?, ?, ?, ?)`,
      [userId, convId, reportedUserId, reason]
    );
    res.status(201).json({ ok: true, reportId: r.insertId });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ── Pin / unpin conversation ─────────────────────────────
router.post('/conversations/:id/pin', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { pinned = true } = req.body || {};
    const [r] = await db.query(
      `UPDATE conversation_participants
       SET is_pinned = ?
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL`,
      [pinned ? 1 : 0, req.params.id, userId]
    );
    if (r.affectedRows === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true, isPinned: !!pinned });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

module.exports = router;
