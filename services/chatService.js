const db = require('../config/database');
const BlockService = require('./blockService');

// Chat pushes are batched per (recipient, conversation): a burst of
// messages -- someone typing several short lines in a row -- used to fire
// one push notification each, which is not how any chat app behaves.
// Instead, the first message in a conversation starts a short window;
// every message that lands in that window (from anyone in that chat)
// just bumps a counter, and a single push fires when the window closes,
// showing either the one message or a "N new messages" summary.
const chatPushBuffers = new Map(); // `${userId}:${convId}` -> { count, senderName, preview, timer }
const CHAT_PUSH_BATCH_MS = 4000;

class ChatService {
  // ═══════════════════════════════════════════════════════
  // CREATE CONVERSATION
  // ═══════════════════════════════════════════════════════
  static async createConversation(userId, { type = 'direct', participantIds = [], title = null, avatar = null }) {
    if (type === 'direct') {
      if (participantIds.length !== 1) throw new Error('Direct chat needs exactly 1 other user');
      const otherId = participantIds[0];
      if (otherId === userId) throw new Error('Cannot chat with yourself');

      // Check if a direct conversation already exists
      const existing = await ChatService._findDirectConversation(userId, otherId);
      if (existing) return existing;
    } else if (type === 'group') {
      if (participantIds.length < 1) throw new Error('Group needs at least 1 other member');
      if (!title) throw new Error('Group needs a title');
    }

    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      const [res] = await conn.query(
        `INSERT INTO conversations (type, title, avatar, created_by)
         VALUES (?, ?, ?, ?)`,
        [type, title, avatar, userId]
      );
      const convId = res.insertId;

      // Add creator as owner
      await conn.query(
        `INSERT INTO conversation_participants (conversation_id, user_id, role)
         VALUES (?, ?, 'owner')`,
        [convId, userId]
      );

      // Add others
      for (const pid of participantIds) {
        if (pid === userId) continue;
        await conn.query(
          `INSERT INTO conversation_participants (conversation_id, user_id, role)
           VALUES (?, ?, 'member')`,
          [convId, pid]
        );
      }

      await conn.commit();
      return await ChatService.getConversation(convId, userId);
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  }

  static async _findDirectConversation(userA, userB) {
    const [rows] = await db.query(
      `SELECT c.id, p1.left_at, p1.deleted_at
       FROM conversations c
       JOIN conversation_participants p1 ON p1.conversation_id = c.id AND p1.user_id = ?
       JOIN conversation_participants p2 ON p2.conversation_id = c.id AND p2.user_id = ?
         AND p2.left_at IS NULL AND p2.deleted_at IS NULL
       WHERE c.type = 'direct'
       LIMIT 1`,
      [userA, userB]
    );
    if (rows.length === 0) return null;
    // Deleting a direct chat only hides it for that user (like WhatsApp/
    // Telegram) — it must not permanently orphan the pair. Without this,
    // re-finding the same still-existing row and handing it to
    // getConversation(), which requires an active (non-deleted) row,
    // threw "Not a participant" forever: no way to message this contact
    // again through the normal new-chat flow.
    if (rows[0].left_at || rows[0].deleted_at) {
      await db.query(
        `UPDATE conversation_participants SET left_at = NULL, deleted_at = NULL
         WHERE conversation_id = ? AND user_id = ?`,
        [rows[0].id, userA]
      );
    }
    return await ChatService.getConversation(rows[0].id, userA);
  }

  // ═══════════════════════════════════════════════════════
  // LIST MY CONVERSATIONS
  // ═══════════════════════════════════════════════════════
  static async listMyConversations(userId) {
    // Pre-fetch blocked user IDs (both directions)
    const [blockRows] = await db.query(
      `SELECT blocked_id AS other_id FROM user_blocks WHERE blocker_id = ?
       UNION
       SELECT blocker_id AS other_id FROM user_blocks WHERE blocked_id = ?`,
      [userId, userId]
    );
    const blockedSet = new Set(blockRows.map(r => Number(r.other_id)));

    const [rows] = await db.query(
      `SELECT
        c.id, c.type, c.title, c.avatar, c.last_message_at, c.last_message_preview,
        p.role, p.muted, p.muted_until, p.is_favorite, p.is_archived, p.is_pinned, p.last_read_message_id,
        p.marked_unread, p.cleared_message_id,
        c.last_message_sender_id,
        (SELECT MAX(m.id) FROM messages m
          WHERE m.conversation_id = c.id AND m.deleted_at IS NULL
        ) AS last_msg_id,
        (SELECT COUNT(*) FROM messages m
          WHERE m.conversation_id = c.id
            AND m.deleted_at IS NULL
            AND (p.last_read_message_id IS NULL OR m.id > p.last_read_message_id)
            AND (p.cleared_message_id IS NULL OR m.id > p.cleared_message_id)
            AND m.sender_id != ?
        ) AS unread_count
       FROM conversations c
       JOIN conversation_participants p ON p.conversation_id = c.id AND p.user_id = ?
       WHERE p.left_at IS NULL AND p.deleted_at IS NULL
       ORDER BY p.is_pinned DESC, c.last_message_at DESC, c.created_at DESC`,
      [userId, userId]
    );

    // Participants of all listed conversations in one query (was one query
    // per conversation), grouped by conversation.
    const convIds = rows.map(r => r.id);
    const partsByConv = new Map(convIds.map(id => [id, []]));
    if (convIds.length) {
      const [allParts] = await db.query(
        `SELECT p.conversation_id, u.id, u.username, u.last_seen
         FROM conversation_participants p
         JOIN users u ON u.id = p.user_id
         WHERE p.conversation_id IN (?) AND p.left_at IS NULL AND p.deleted_at IS NULL`,
        [convIds]
      );
      for (const { conversation_id, ...u } of allParts) {
        if (partsByConv.has(conversation_id)) partsByConv.get(conversation_id).push(u);
      }
    }

    // Readers of my own last messages, one query for all conversations
    // (was one per conversation). Excludes my own message_reads row.
    const myLastIds = rows
      .filter(r => r.last_message_sender_id === userId && r.last_msg_id)
      .map(r => r.last_msg_id);
    const readersByMsg = new Map();
    if (myLastIds.length) {
      const [readRows] = await db.query(
        `SELECT message_id, COUNT(DISTINCT user_id) AS readers
         FROM message_reads WHERE message_id IN (?) AND user_id != ?
         GROUP BY message_id`,
        [myLastIds, userId]
      );
      for (const rr of readRows) readersByMsg.set(Number(rr.message_id), Number(rr.readers));
    }

    const conversations = [];
    for (const r of rows) {
      const parts = partsByConv.get(r.id) || [];

      const otherParticipants = parts.filter(p => p.id !== userId);

      // Hide direct convs with blocked users (either direction)
      if (r.type === 'direct' && otherParticipants.length > 0 && blockedSet.has(Number(otherParticipants[0].id))) {
        continue;
      }

      let displayName = r.title;
      let displayAvatar = r.avatar;

      if (r.type === 'direct' && otherParticipants.length > 0) {
        displayName = otherParticipants[0].username;
      }

      // Everything up to cleared_message_id is hidden for this user ("Clear chat")
      const isCleared = !r.last_msg_id || (r.cleared_message_id && r.last_msg_id <= r.cleared_message_id);

      // Blue ticks in the list preview: my last message has been read by every other participant
      let lastMessageRead = false;
      if (r.last_message_sender_id === userId && r.last_msg_id && otherParticipants.length > 0) {
        // Exclude the sender's own row -- sendMessage() auto-inserts a
        // message_reads entry for the sender (so a user's own messages
        // never look "unread" to them elsewhere), and counting that
        // toward "read by others" made the list preview show blue ticks
        // the instant a message was sent, before the recipient ever saw it.
        const readers = readersByMsg.get(Number(r.last_msg_id)) || 0;
        lastMessageRead = readers >= otherParticipants.length;
      }

      conversations.push({
        id: r.id,
        type: r.type,
        title: displayName,
        avatar: displayAvatar,
        lastMessageAt: r.last_message_at,
        lastMessagePreview: isCleared ? null : r.last_message_preview,
        unreadCount: Number(r.unread_count) || 0,
        markedUnread: !!r.marked_unread,
        role: r.role,
        muted: (() => {
          if (!r.muted) return false;
          if (!r.muted_until) return true; // 'always' mute
          return new Date(r.muted_until) > new Date();
        })(),
        mutedUntil: r.muted_until || null,
        isFavorite: !!r.is_favorite,
        isArchived: !!r.is_archived,
        isPinned: !!r.is_pinned,
        lastMessageId: isCleared ? null : r.last_msg_id,
        lastMessageIsMe: !isCleared && r.last_message_sender_id === userId,
        lastMessageRead,
        participants: parts.map(p => ({
          id: p.id,
          username: p.username,
          isMe: p.id === userId,
        })),
      });
    }

    return conversations;
  }

  // ═══════════════════════════════════════════════════════
  // GET ONE CONVERSATION
  // ═══════════════════════════════════════════════════════
  /// Reads an arbitrary per-user setting from the generic user_settings
  /// key/value store (see routes/settingRoutes.js), returning defaultValue
  /// when the user has never set it.
  static async getPrivacySetting(userId, key, defaultValue) {
    const [rows] = await db.query(
      `SELECT setting_value FROM user_settings WHERE user_id = ? AND setting_key = ?`,
      [userId, key]
    );
    if (rows.length === 0) return defaultValue;
    try { return JSON.parse(rows[0].setting_value); } catch { return rows[0].setting_value; }
  }

  static async canShowOnlineStatus(userId) {
    const v = await ChatService.getPrivacySetting(userId, 'privacy_show_online_status', true);
    return v !== false;
  }

  static async getConversation(convId, userId) {
    const [access] = await db.query(
      `SELECT role, muted, muted_until, is_favorite, is_archived, is_pinned, last_read_message_id
       FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL AND deleted_at IS NULL`,
      [convId, userId]
    );
    if (access.length === 0) throw new Error('Not a participant');

    const [cRows] = await db.query(
      'SELECT * FROM conversations WHERE id = ?',
      [convId]
    );
    if (cRows.length === 0) throw new Error('Conversation not found');
    const c = cRows[0];

    const [parts] = await db.query(
      `SELECT p.role, p.joined_at, u.id, u.username, u.avatar, u.last_seen
       FROM conversation_participants p
       JOIN users u ON u.id = p.user_id
       WHERE p.conversation_id = ? AND p.left_at IS NULL AND p.deleted_at IS NULL`,
      [convId]
    );

    const others = parts.filter(p => p.id !== userId);
    const displayName = c.type === 'direct' && others.length > 0
      ? others[0].username
      : c.title;

    return {
      id: c.id,
      type: c.type,
      title: displayName,
      avatar: c.avatar,
      createdBy: c.created_by,
      lastMessageAt: c.last_message_at,
      lastMessagePreview: c.last_message_preview,
      myRole: access[0].role,
      muted: !!access[0].muted && (!access[0].muted_until || new Date(access[0].muted_until) > new Date()),
      mutedUntil: access[0].muted_until || null,
      isFavorite: !!access[0].is_favorite,
      isArchived: !!access[0].is_archived,
      isPinned: !!access[0].is_pinned,
      lastReadMessageId: access[0].last_read_message_id || null,
      participants: await Promise.all(parts.map(async (p) => ({
        id: p.id,
        username: p.username,
        avatar: p.avatar,
        role: p.role,
        lastSeen: p.id === userId || await ChatService.canShowOnlineStatus(p.id)
          ? p.last_seen
          : null,
        isMe: p.id === userId,
      }))),
    };
  }

  // ═══════════════════════════════════════════════════════
  // SEND MESSAGE
  // ═══════════════════════════════════════════════════════
  static async sendMessage(convId, senderId, { body = '', replyToId = null, attachmentUrl = null, attachmentType = null, metadata = null }) {
    const hasAttachment = !!attachmentUrl && !!attachmentType;
    const hasMetadata = !!metadata && typeof metadata === 'object';
    if ((!body || !body.trim()) && !hasAttachment && !hasMetadata) {
      throw new Error('Message body required');
    }
    if (body && body.length > 2000) throw new Error('Message too long (max 2000 characters)');
    if (hasAttachment && !['image','audio','file','video','result'].includes(attachmentType)) {
      throw new Error('Invalid attachment type');
    }

    // Verify participant + check ban
    const [access] = await db.query(
      `SELECT 1 FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL AND deleted_at IS NULL`,
      [convId, senderId]
    );
    if (access.length === 0) throw new Error('Not a participant');

    const [bans] = await db.query(
      `SELECT 1 FROM chat_bans
       WHERE user_id = ? AND (expires_at IS NULL OR expires_at > NOW())`,
      [senderId]
    );
    if (bans.length > 0) throw new Error('You are banned from chat');

    // Per-user block check: if any other participant has blocked the sender
    // (or vice versa) in a DIRECT conversation, refuse to send.
    try {
      const [convRow] = await db.query(
        'SELECT type FROM conversations WHERE id = ?',
        [convId]
      );
      if (convRow.length && convRow[0].type === 'direct') {
        const [others] = await db.query(
          `SELECT user_id FROM conversation_participants
             WHERE conversation_id = ? AND user_id != ? AND left_at IS NULL`,
          [convId, senderId]
        );
        for (const o of others) {
          if (await BlockService.isBlockedBetween(senderId, o.user_id)) {
            throw new Error('You cannot message this user');
          }
        }
      }
    } catch (blockErr) {
      if (blockErr.message === 'You cannot message this user') throw blockErr;
      // DB error — don't block the send, just log
      console.error('block check:', blockErr.message);
    }

    const metadataJson = hasMetadata ? JSON.stringify(metadata) : null;
    const [res] = await db.query(
      `INSERT INTO messages (conversation_id, sender_id, body, reply_to_id, attachment_url, attachment_type, metadata)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [convId, senderId, (body || '').trim(), replyToId, attachmentUrl, attachmentType, metadataJson]
    );
    const messageId = res.insertId;
    // Update conversation preview — with attachment fallback
    const previewText = (body && body.trim())
      ? body.trim()
      : (attachmentType === 'image'  ? '📷 Photo'
        : attachmentType === 'audio' ? '🎤 Voice message'
        : attachmentType === 'file'  ? '📎 File'
        : attachmentType === 'video' ? '🎬 Video'
        : attachmentType === 'result' ? '🏆 Shared result'
        : '');

    await db.query(
      `UPDATE conversations
       SET last_message_sender_id = ?, last_message_at = NOW(), last_message_preview = ?
       WHERE id = ?`,
      [senderId, previewText.slice(0, 300), convId]
    );

    // Mark as read for sender
    await db.query(
      `INSERT IGNORE INTO message_reads (message_id, user_id) VALUES (?, ?)`,
      [messageId, senderId]
    );
    await db.query(
      `UPDATE conversation_participants
       SET last_read_message_id = ?
       WHERE conversation_id = ? AND user_id = ?`,
      [messageId, convId, senderId]
    );

    const msg = await ChatService.getMessage(messageId, senderId);
    // Support chat bookkeeping + team email (never blocks the response)
    setImmediate(() => {
      require('./supportService').onMessage(convId, senderId, msg).catch((e) => console.error('support hook:', e.message));
    });
    // Fire-and-forget push (never blocks the response)
    setImmediate(() => {
      ChatService._pushToRecipients(convId, senderId, msg).catch(e =>
        console.error('chat push error:', e.message));
    });
    return msg;
  }

  static async _pushToRecipients(convId, senderId, msg) {
    try {
      const pids = await ChatService.getParticipantIds(convId);
      const recipients = pids.filter(id => id !== senderId);
      if (recipients.length === 0) return;

      // Optional: skip users who are currently connected via socket.
      // The io instance is stored on the app, but chatService has no direct
      // access here. Online users still get the in-app inbox entry, which
      // is fine — only the FCM push is redundant for them. Leaving as-is.

      // Respect mute
      const [mutedRows] = await db.query(
        `SELECT user_id FROM conversation_participants
         WHERE conversation_id = ? AND user_id IN (?) AND left_at IS NULL AND muted = 1`,
        [convId, recipients]
      );
      const muted = new Set(mutedRows.map(r => r.user_id));
      const eligible = recipients.filter(id => !muted.has(id));
      if (eligible.length === 0) return;

      const [[sender]] = await db.query(
        'SELECT username FROM users WHERE id = ?', [senderId]
      );
      const senderName = sender?.username || 'Someone';

      const preview = msg.body?.trim()?.slice(0, 80)
        || (msg.attachmentType === 'result' ? '🏆 Shared a result'
          : msg.attachmentType === 'image' ? '📷 Photo'
          : msg.attachmentType === 'audio' ? '🎤 Voice message'
          : msg.attachmentType === 'file'  ? '📎 File'
          : 'New message');

      const NotificationService = require('./notificationService');
      for (const uid of eligible) {
        const key = `${uid}:${convId}`;
        const buf = chatPushBuffers.get(key);
        if (buf) {
          // Already a pending batch for this recipient+conversation --
          // just bump the count, the scheduled flush will pick it up.
          buf.count += 1;
          buf.senderName = senderName;
          buf.preview = preview;
          buf.messageId = msg.id;
          continue;
        }
        const entry = { count: 1, senderName, preview, messageId: msg.id, convId };
        entry.timer = setTimeout(() => {
          chatPushBuffers.delete(key);
          const isSingle = entry.count === 1;
          NotificationService.notify(uid, {
            type: 'chat',
            category: 'chat',
            channels: ['push'], // chat has its own unread badges in the Messages tab --
                                 // it doesn't belong in the general notifications inbox too
            override: {
              title: entry.senderName,
              body: isSingle ? entry.preview : `${entry.count} new messages`,
              action_url: `/chat/${entry.convId}?messageId=${entry.messageId}`,
            },
            data: { conversationId: entry.convId, messageId: entry.messageId, type: 'chat' },
          }).catch(e => console.error('chat notify error:', e.message));
        }, CHAT_PUSH_BATCH_MS);
        chatPushBuffers.set(key, entry);
      }
    } catch (e) {
      console.error('_pushToRecipients error:', e.message);
    }
  }

  static async getMessage(messageId, viewerId) {
    const [rows] = await db.query(
      `SELECT m.*, u.username AS sender_username
       FROM messages m
       LEFT JOIN users u ON u.id = m.sender_id
       WHERE m.id = ?`,
      [messageId]
    );
    if (rows.length === 0) return null;
    const m = rows[0];
    let metadata = null;
    if (m.metadata) {
      try { metadata = typeof m.metadata === 'string' ? JSON.parse(m.metadata) : m.metadata; }
      catch { metadata = null; }
    }
    return {
      id: m.id,
      conversationId: m.conversation_id,
      senderId: m.sender_id,
      metadata,
      senderUsername: m.sender_username,
      body: m.body,
      replyToId: m.reply_to_id,
      attachmentUrl: m.attachment_url,
      attachmentType: m.attachment_type,
      metadata: (() => { try { return m.metadata ? (typeof m.metadata === 'string' ? JSON.parse(m.metadata) : m.metadata) : null; } catch { return null; } })(),
      metadata: (() => { try { return m.metadata ? (typeof m.metadata === 'string' ? JSON.parse(m.metadata) : m.metadata) : null; } catch { return null; } })(),
      deleted: !!m.deleted_at,
      isMe: m.sender_id === viewerId,
      createdAt: m.created_at,
    };
  }

  // ═══════════════════════════════════════════════════════
  // GET MESSAGES (paginated)
  // ═══════════════════════════════════════════════════════
  static async pinMessage(convId, messageId, userId, pinned) {
    const [access] = await db.query(
      `SELECT 1 FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL AND deleted_at IS NULL`,
      [convId, userId]
    );
    if (access.length === 0) throw new Error('Not a participant');

    const [msgs] = await db.query(
      `SELECT id FROM messages WHERE id = ? AND conversation_id = ? AND deleted_at IS NULL`,
      [messageId, convId]
    );
    if (msgs.length === 0) throw new Error('Message not found');

    await db.query(`UPDATE messages SET pinned_at = ? WHERE id = ?`, [pinned ? new Date() : null, messageId]);
    return { messageId, conversationId: convId, pinned: !!pinned };
  }

  static async getPinnedMessages(convId, userId) {
    const [access] = await db.query(
      `SELECT 1 FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL AND deleted_at IS NULL`,
      [convId, userId]
    );
    if (access.length === 0) throw new Error('Not a participant');

    const [rows] = await db.query(
      `SELECT m.id, m.body, m.sender_id, m.attachment_type, m.pinned_at,
              u.username AS sender_username
       FROM messages m LEFT JOIN users u ON u.id = m.sender_id
       WHERE m.conversation_id = ? AND m.pinned_at IS NOT NULL AND m.deleted_at IS NULL
       ORDER BY m.pinned_at DESC LIMIT 20`,
      [convId]
    );
    return rows.map((r) => ({
      id: r.id, body: r.body, senderId: r.sender_id,
      senderUsername: r.sender_username, attachmentType: r.attachment_type,
      pinnedAt: r.pinned_at,
    }));
  }

  static async starMessage(messageId, userId, starred) {
    const [access] = await db.query(
      `SELECT m.conversation_id FROM messages m
       JOIN conversation_participants p ON p.conversation_id = m.conversation_id AND p.user_id = ?
       WHERE m.id = ? AND m.deleted_at IS NULL AND p.left_at IS NULL AND p.deleted_at IS NULL`,
      [userId, messageId]
    );
    if (access.length === 0) throw new Error('Message not found');

    // Stars are private to each user
    if (starred) {
      await db.query(`INSERT IGNORE INTO message_stars (user_id, message_id) VALUES (?, ?)`, [userId, messageId]);
    } else {
      await db.query(`DELETE FROM message_stars WHERE user_id = ? AND message_id = ?`, [userId, messageId]);
    }
    return { messageId, starred: !!starred };
  }

  static async getStarredMessages(userId) {
    const [rows] = await db.query(
      `SELECT m.id, m.conversation_id, m.body, m.sender_id, m.attachment_type, ms.created_at AS starred_at, m.created_at,
              u.username AS sender_username,
              c.type AS conv_type, c.title AS conv_title
       FROM message_stars ms
       JOIN messages m ON m.id = ms.message_id
       LEFT JOIN users u ON u.id = m.sender_id
       JOIN conversations c ON c.id = m.conversation_id
       JOIN conversation_participants p ON p.conversation_id = c.id AND p.user_id = ms.user_id
       WHERE ms.user_id = ?
         AND m.deleted_at IS NULL AND c.deleted_at IS NULL
         AND p.left_at IS NULL AND p.deleted_at IS NULL
       ORDER BY ms.created_at DESC LIMIT 200`,
      [userId]
    );
    return rows.map((r) => ({
      id: r.id,
      conversationId: r.conversation_id,
      conversationType: r.conv_type,
      conversationTitle: r.conv_title,
      senderId: r.sender_id,
      senderUsername: r.sender_username,
      body: r.body,
      attachmentType: r.attachment_type,
      starredAt: r.starred_at,
      createdAt: r.created_at,
    }));
  }

  static async searchMessages(userId, query, limit = 50) {
    const q = String(query || '').trim();
    if (q.length < 2) return [];
    const like = `%${q}%`;
    const [rows] = await db.query(
      `SELECT
         m.id, m.conversation_id, m.sender_id, m.body,
         m.attachment_type, m.created_at,
         u.username AS sender_username,
         c.type AS conv_type, c.title AS conv_title,
         (SELECT u2.username FROM conversation_participants p2
            JOIN users u2 ON u2.id = p2.user_id
           WHERE p2.conversation_id = c.id AND p2.user_id != ?
           LIMIT 1) AS other_username
       FROM messages m
       LEFT JOIN users u ON u.id = m.sender_id
       JOIN conversations c ON c.id = m.conversation_id
       JOIN conversation_participants p
         ON p.conversation_id = c.id AND p.user_id = ?
       WHERE p.left_at IS NULL
         AND p.deleted_at IS NULL
         AND c.deleted_at IS NULL
         AND m.deleted_at IS NULL
         AND (p.cleared_message_id IS NULL OR m.id > p.cleared_message_id)
         AND m.body LIKE ?
       ORDER BY m.created_at DESC
       LIMIT ?`,
      [userId, userId, like, limit]
    );
    return rows.map((r) => ({
      id: r.id,
      conversationId: r.conversation_id,
      conversationType: r.conv_type,
      conversationTitle: r.conv_type === 'direct' ? r.other_username : r.conv_title,
      senderId: r.sender_id,
      senderUsername: r.sender_username,
      body: r.body,
      attachmentType: r.attachment_type,
      createdAt: r.created_at,
    }));
  }


  /** Insert a system message ("X added Y"). sender_id = 0 means system. */
  static async systemMessage(convId, body) {
    try {
      const [res] = await db.query(
        `INSERT INTO messages
           (conversation_id, sender_id, body, attachment_type)
         VALUES (?, 0, ?, NULL)`,
        [convId, body.slice(0, 500)]
      );
      const msg = await ChatService.getMessage(res.insertId, 0).catch(() => null);
      return msg;
    } catch (e) {
      console.error('systemMessage:', e.message);
      return null;
    }
  }

  static async getMessages(convId, userId, { before = null, limit = 50 }) {
    // Verify participant
    const [access] = await db.query(
      `SELECT cleared_message_id FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL AND deleted_at IS NULL`,
      [convId, userId]
    );
    if (access.length === 0) throw new Error('Not a participant');
    const clearedId = access[0].cleared_message_id;

    limit = Math.min(limit, 100);
    let q = `SELECT m.*, u.username AS sender_username,
                    parent.body AS parent_body,
                    parent.sender_id AS parent_sender_id,
                    pu.username AS parent_sender_username
             FROM messages m
             LEFT JOIN users u ON u.id = m.sender_id
             LEFT JOIN messages parent ON parent.id = m.reply_to_id
             LEFT JOIN users pu ON pu.id = parent.sender_id
             WHERE m.conversation_id = ?`;
    const params = [convId];
    if (before) { q += ' AND m.id < ?'; params.push(before); }
    if (clearedId) { q += ' AND m.id > ?'; params.push(clearedId); }
    q += ' ORDER BY m.id DESC LIMIT ?';
    params.push(limit);

    const [rows] = await db.query(q, params);
    
    // ── Attach read receipts ──
    if (rows.length > 0) {
      const ids = rows.map((r) => r.id);
      const [reads] = await db.query(
        `SELECT message_id, user_id FROM message_reads WHERE message_id IN (?)`,
        [ids]
      );
      const byMsg = {};
      for (const r of reads) {
        if (!byMsg[r.message_id]) byMsg[r.message_id] = [];
        byMsg[r.message_id].push(r.user_id);
      }
      rows.forEach((r) => { r.readByUserIds = byMsg[r.id] || []; });
    }

    // ── Attach my stars ──
    if (rows.length > 0) {
      const [stars] = await db.query(
        `SELECT message_id FROM message_stars WHERE user_id = ? AND message_id IN (?)`,
        [userId, rows.map((r) => r.id)]
      );
      const starred = new Set(stars.map((s) => s.message_id));
      rows.forEach((r) => { r.isStarred = starred.has(r.id); });
    }

    // ── Attach reactions ──
    if (rows.length > 0) {
      const ids = rows.map((r) => r.id);
      const [rxs] = await db.query(
        `SELECT message_id, user_id, emoji FROM message_reactions WHERE message_id IN (?)`,
        [ids]
      );
      const byMsg = {};
      for (const r of rxs) {
        if (!byMsg[r.message_id]) byMsg[r.message_id] = {};
        if (!byMsg[r.message_id][r.emoji]) byMsg[r.message_id][r.emoji] = [];
        byMsg[r.message_id][r.emoji].push(r.user_id);
      }
      rows.forEach((r) => { r.reactions = byMsg[r.id] || {}; });
    }

    return rows.reverse().map(m => ({
      id: m.id,
      conversationId: m.conversation_id,
      senderId: m.sender_id,
      senderUsername: m.sender_username,
      readByUserIds: m.readByUserIds || [],
      reactions: m.reactions || {},
      replyTo: m.reply_to_id ? {
        id: m.reply_to_id,
        body: m.parent_body,
        senderId: m.parent_sender_id,
        senderUsername: m.parent_sender_username,
      } : null,
      body: m.deleted_at ? null : m.body,
      replyToId: m.reply_to_id,
      attachmentUrl: m.attachment_url,
      attachmentType: m.attachment_type,
      metadata: (() => { try { return m.metadata ? (typeof m.metadata === 'string' ? JSON.parse(m.metadata) : m.metadata) : null; } catch { return null; } })(),
      metadata: (() => { try { return m.metadata ? (typeof m.metadata === 'string' ? JSON.parse(m.metadata) : m.metadata) : null; } catch { return null; } })(),
      deleted: !!m.deleted_at,
      isMe: m.sender_id === userId,
      isStarred: !!m.isStarred,
      pinned: !!m.pinned_at,
      createdAt: m.created_at,
    }));
  }

  // ═══════════════════════════════════════════════════════
  // MARK READ
  // ═══════════════════════════════════════════════════════
  static async markRead(convId, userId, messageId) {
    const [access] = await db.query(
      `SELECT 1 FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL AND deleted_at IS NULL`,
      [convId, userId]
    );
    if (access.length === 0) throw new Error('Not a participant');

    // Insert message reads
    await db.query(
      `INSERT IGNORE INTO message_reads (message_id, user_id)
       SELECT id, ? FROM messages
       WHERE conversation_id = ? AND id <= ? AND sender_id != ?`,
      [userId, convId, messageId, userId]
    );

    await db.query(
      `UPDATE conversation_participants
       SET last_read_message_id = ?, marked_unread = 0
       WHERE conversation_id = ? AND user_id = ?`,
      [messageId, convId, userId]
    );
    return true;
  }

  // ═══════════════════════════════════════════════════════
  // DELETE MESSAGE (soft)
  // ═══════════════════════════════════════════════════════
  static async deleteMessage(messageId, userId, isAdmin = false) {
    const [rows] = await db.query(
      'SELECT sender_id, conversation_id FROM messages WHERE id = ?',
      [messageId]
    );
    if (rows.length === 0) throw new Error('Message not found');
    if (!isAdmin && rows[0].sender_id !== userId) {
      throw new Error('Can only delete your own messages');
    }
    await db.query('UPDATE messages SET deleted_at = NOW() WHERE id = ?', [messageId]);
    return { conversationId: rows[0].conversation_id };
  }

  // ═══════════════════════════════════════════════════════
  // ADD / REMOVE PARTICIPANT
  // ═══════════════════════════════════════════════════════
  static async addParticipants(convId, requesterId, userIds) {
    const results = [];
    for (const uid of userIds) {
      try {
        await ChatService.addParticipant(convId, requesterId, uid);
        results.push({ userId: uid, ok: true });
      } catch (e) {
        results.push({ userId: uid, ok: false, error: e.message });
      }
    }
    return results;
  }

  static async updateConversation(convId, requesterId, { title, avatar }) {
    const [myRole] = await db.query(
      `SELECT role FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL AND deleted_at IS NULL`,
      [convId, requesterId]
    );
    if (myRole.length === 0) throw new Error('Not a participant');
    if (!['owner', 'admin'].includes(myRole[0].role)) throw new Error('Only owner/admin can update');

    const fields = [];
    const params = [];
    if (title !== undefined) { fields.push('title = ?'); params.push(title); }
    if (avatar !== undefined) { fields.push('avatar = ?'); params.push(avatar); }
    if (fields.length === 0) return true;

    params.push(convId);
    await db.query(`UPDATE conversations SET ${fields.join(', ')} WHERE id = ?`, params);
    return true;
  }

  static async setParticipantRole(convId, requesterId, targetId, role) {
    if (!['admin', 'member'].includes(role)) throw new Error('Role must be admin or member');
    if (Number(requesterId) === Number(targetId)) throw new Error('Cannot change your own role');

    const [myRole] = await db.query(
      `SELECT role FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL AND deleted_at IS NULL`,
      [convId, requesterId]
    );
    if (myRole.length === 0) throw new Error('Not a participant');
    if (myRole[0].role !== 'owner') throw new Error('Only owner can change roles');

    await db.query(
      `UPDATE conversation_participants SET role = ?
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL AND deleted_at IS NULL`,
      [role, convId, targetId]
    );
    return true;
  }

  static async deleteConversation(convId, requesterId) {
    const [conv] = await db.query(
      `SELECT type, created_by FROM conversations WHERE id = ? AND deleted_at IS NULL`,
      [convId]
    );
    if (conv.length === 0) throw new Error('Conversation not found');

    const [myRole] = await db.query(
      `SELECT role FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL AND deleted_at IS NULL`,
      [convId, requesterId]
    );
    if (myRole.length === 0) throw new Error('Not a participant');

    if (conv[0].type === 'direct') {
      // Per-user hide — the other person still sees the chat
      await db.query(
        `UPDATE conversation_participants SET deleted_at = NOW()
         WHERE conversation_id = ? AND user_id = ?`,
        [convId, requesterId]
      );
      return { scope: 'user' };
    }

    // Group: only the owner can delete for everyone
    if (myRole[0].role !== 'owner') {
      throw new Error('Only the owner can delete the group');
    }
    await db.query(`UPDATE conversations SET deleted_at = NOW() WHERE id = ?`, [convId]);
    return { scope: 'group' };
  }

  static async setMuted(convId, userId, muted) {
    const [access] = await db.query(
      `SELECT 1 FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL AND deleted_at IS NULL`,
      [convId, userId]
    );
    if (access.length === 0) throw new Error('Not a participant');

    await db.query(
      `UPDATE conversation_participants SET muted = ?
       WHERE conversation_id = ? AND user_id = ?`,
      [muted ? 1 : 0, convId, userId]
    );
    return { muted: !!muted };
  }

  static async addParticipant(convId, requesterId, newUserId) {
    const [myRole] = await db.query(
      `SELECT role FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL AND deleted_at IS NULL`,
      [convId, requesterId]
    );
    if (myRole.length === 0) throw new Error('Not a participant');
    if (!['owner', 'admin'].includes(myRole[0].role)) throw new Error('Only owner/admin can add');

    // Max group size guard
    const [[{ count }]] = await db.query(
      `SELECT COUNT(*) AS count FROM conversation_participants
       WHERE conversation_id = ? AND left_at IS NULL`,
      [convId]
    );
    const alreadyIn = await db.query(
      `SELECT 1 FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL AND deleted_at IS NULL`,
      [convId, newUserId]
    );
    if (alreadyIn[0].length === 0 && count >= 256) {
      throw new Error('Group is full (max 256 members)');
    }

    await db.query(
      `INSERT IGNORE INTO conversation_participants (conversation_id, user_id, role)
       VALUES (?, ?, 'member')`,
      [convId, newUserId]
    );
    // If was left, rejoin
    await db.query(
      `UPDATE conversation_participants SET left_at = NULL
       WHERE conversation_id = ? AND user_id = ?`,
      [convId, newUserId]
    );
    return true;
  }

  static async removeParticipant(convId, requesterId, targetId) {
    const [myRole] = await db.query(
      `SELECT role FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL AND deleted_at IS NULL`,
      [convId, requesterId]
    );
    if (myRole.length === 0) throw new Error('Not a participant');
    const isSelf = Number(requesterId) === Number(targetId);
    if (!['owner', 'admin'].includes(myRole[0].role) && !isSelf) {
      throw new Error('Not allowed');
    }
    // An admin can remove a plain member, but not the owner or another
    // admin -- without this, any admin could kick the group's owner,
    // which is a privilege-escalation path, not a moderation action.
    if (!isSelf && myRole[0].role !== 'owner') {
      const [targetRole] = await db.query(
        `SELECT role FROM conversation_participants
         WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL AND deleted_at IS NULL`,
        [convId, targetId]
      );
      if (targetRole.length > 0 && ['owner', 'admin'].includes(targetRole[0].role)) {
        throw new Error('Only the owner can remove an owner or admin');
      }
    }
    await db.query(
      `UPDATE conversation_participants SET left_at = NOW()
       WHERE conversation_id = ? AND user_id = ?`,
      [convId, targetId]
    );
    return true;
  }

  // ═══════════════════════════════════════════════════════
  // UNREAD COUNT
  // ═══════════════════════════════════════════════════════
  static async unreadCount(userId) {
    const [[{ c }]] = await db.query(
      `SELECT COUNT(*) AS c
       FROM messages m
       JOIN conversation_participants p
         ON p.conversation_id = m.conversation_id AND p.user_id = ?
       WHERE m.deleted_at IS NULL
         AND m.sender_id != ?
         AND p.left_at IS NULL AND p.deleted_at IS NULL
         AND (p.last_read_message_id IS NULL OR m.id > p.last_read_message_id)
         AND (p.cleared_message_id IS NULL OR m.id > p.cleared_message_id)`,
      [userId, userId]
    );
    // Chats manually marked as unread count as one each
    const [[{ marked }]] = await db.query(
      `SELECT COUNT(*) AS marked FROM conversation_participants
       WHERE user_id = ? AND marked_unread = 1 AND left_at IS NULL AND deleted_at IS NULL`,
      [userId]
    );
    return { total: (Number(c) || 0) + (Number(marked) || 0) };
  }

  // ═══════════════════════════════════════════════════════
  // ADMIN — STATS
  // ═══════════════════════════════════════════════════════
  static async adminStats() {
    const [[{ total_conversations }]] = await db.query(
      'SELECT COUNT(*) AS total_conversations FROM conversations'
    );
    const [[{ direct }]] = await db.query(
      "SELECT COUNT(*) AS direct FROM conversations WHERE type='direct'"
    );
    const [[{ groups }]] = await db.query(
      "SELECT COUNT(*) AS groups FROM conversations WHERE type='group'"
    );
    const [[{ total_messages }]] = await db.query(
      'SELECT COUNT(*) AS total_messages FROM messages WHERE deleted_at IS NULL'
    );
    const [[{ messages_today }]] = await db.query(
      'SELECT COUNT(*) AS messages_today FROM messages WHERE DATE(created_at) = CURDATE()'
    );
    const [[{ banned }]] = await db.query(
      'SELECT COUNT(*) AS banned FROM chat_bans'
    );
    const [[{ active_24h }]] = await db.query(
      `SELECT COUNT(DISTINCT sender_id) AS active_24h FROM messages
       WHERE created_at > DATE_SUB(NOW(), INTERVAL 24 HOUR)`
    );

    return {
      totalConversations: total_conversations,
      direct,
      groups,
      totalMessages: total_messages,
      messagesToday: messages_today,
      activeUsers24h: active_24h,
      bannedUsers: banned,
    };
  }

  // ═══════════════════════════════════════════════════════
  // ADMIN — LIST CONVERSATIONS
  // ═══════════════════════════════════════════════════════
  static async adminListConversations({ search = '', type = 'all', limit = 100 }) {
    let q = `SELECT c.*,
              (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id) AS message_count,
              (SELECT COUNT(*) FROM conversation_participants WHERE conversation_id = c.id AND left_at IS NULL) AS participant_count
              FROM conversations c WHERE 1=1`;
    const params = [];
    if (type !== 'all') { q += ' AND c.type = ?'; params.push(type); }
    if (search) { q += ' AND (c.title LIKE ? OR c.id LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    q += ' ORDER BY c.last_message_at DESC, c.created_at DESC LIMIT ?';
    params.push(Math.min(limit, 500));
    const [rows] = await db.query(q, params);
    if (rows.length) {
      // Who is in each conversation: one extra query for the whole page, not one per row.
      const [people] = await db.query(
        `SELECT cp.conversation_id, u.id, u.username
           FROM conversation_participants cp
           JOIN users u ON u.id = cp.user_id
          WHERE cp.conversation_id IN (?) AND cp.left_at IS NULL
          ORDER BY cp.joined_at ASC`,
        [rows.map((r) => r.id)]
      );
      const byConv = new Map();
      for (const p of people) {
        if (!byConv.has(p.conversation_id)) byConv.set(p.conversation_id, []);
        byConv.get(p.conversation_id).push({ id: p.id, username: p.username });
      }
      for (const r of rows) r.members = byConv.get(r.id) || [];
    }
    return rows;
  }

  // ═══════════════════════════════════════════════════════
  // ADMIN — ONE CONVERSATION (members + the whole thread)
  // ═══════════════════════════════════════════════════════
  static async adminGetConversation(id, { limit = 300 } = {}) {
    const [convs] = await db.query('SELECT * FROM conversations WHERE id = ?', [id]);
    if (!convs.length) return null;
    const [members] = await db.query(
      `SELECT u.id, u.username, u.email, cp.role, cp.joined_at, cp.left_at
         FROM conversation_participants cp
         JOIN users u ON u.id = cp.user_id
        WHERE cp.conversation_id = ?
        ORDER BY cp.joined_at ASC`,
      [id]
    );
    const [newest] = await db.query(
      `SELECT m.id, m.sender_id, u.username AS sender_username, m.body, m.attachment_url,
              m.attachment_type, m.reply_to_id, m.created_at
         FROM messages m
         LEFT JOIN users u ON u.id = m.sender_id
        WHERE m.conversation_id = ? AND m.deleted_at IS NULL
        ORDER BY m.id DESC LIMIT ?`,
      [id, Math.min(limit, 500)]
    );
    return { conversation: convs[0], members, messages: newest.reverse() };
  }

  // ═══════════════════════════════════════════════════════
  // ADMIN — SEARCH MESSAGES
  // ═══════════════════════════════════════════════════════
  static async adminSearchMessages({ search = '', conversationId = null, limit = 100 }) {
    let q = `SELECT m.*, u.username AS sender_username, c.type AS conv_type, c.title AS conv_title
             FROM messages m
             LEFT JOIN users u ON u.id = m.sender_id
             JOIN conversations c ON c.id = m.conversation_id
             WHERE m.deleted_at IS NULL`;
    const params = [];
    if (search) { q += ' AND m.body LIKE ?'; params.push(`%${search}%`); }
    if (conversationId) { q += ' AND m.conversation_id = ?'; params.push(conversationId); }
    q += ' ORDER BY m.created_at DESC LIMIT ?';
    params.push(Math.min(limit, 500));
    const [rows] = await db.query(q, params);
    return rows;
  }

  // ═══════════════════════════════════════════════════════
  // ADMIN — BAN / UNBAN
  // ═══════════════════════════════════════════════════════
  static async banUser(userId, bannedBy, reason = null, expiresAt = null) {
    await db.query(
      `INSERT INTO chat_bans (user_id, reason, banned_by, expires_at)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        reason = VALUES(reason),
        banned_by = VALUES(banned_by),
        banned_at = NOW(),
        expires_at = VALUES(expires_at)`,
      [userId, reason, bannedBy, expiresAt]
    );
    return true;
  }

  static async unbanUser(userId) {
    await db.query('DELETE FROM chat_bans WHERE user_id = ?', [userId]);
    return true;
  }

  static async listBans() {
    const [rows] = await db.query(
      `SELECT b.*, u.username, u.email, a.username AS banned_by_username
       FROM chat_bans b
       JOIN users u ON u.id = b.user_id
       LEFT JOIN users a ON a.id = b.banned_by
       ORDER BY b.banned_at DESC`
    );
    return rows;
  }

  static async isBanned(userId) {
    const [rows] = await db.query(
      `SELECT 1 FROM chat_bans
       WHERE user_id = ? AND (expires_at IS NULL OR expires_at > NOW())`,
      [userId]
    );
    return rows.length > 0;
  }

  // ═══════════════════════════════════════════════════════
  // HELPERS
  // ═══════════════════════════════════════════════════════
  static async getParticipantIds(convId) {
    const [rows] = await db.query(
      `SELECT user_id FROM conversation_participants
       WHERE conversation_id = ? AND left_at IS NULL`,
      [convId]
    );
    return rows.map(r => r.user_id);
  }

  static async isParticipant(convId, userId) {
    const [rows] = await db.query(
      `SELECT 1 FROM conversation_participants
       WHERE conversation_id = ? AND user_id = ? AND left_at IS NULL AND deleted_at IS NULL`,
      [convId, userId]
    );
    return rows.length > 0;
  }
  // ── React to a message — one reaction per user, toggling removes it ──
  static async addReaction(messageId, userId, emoji) {
    if (!emoji || emoji.length > 4) throw new Error('Invalid emoji');

    // Verify participant
    const [rows] = await db.query(
      'SELECT m.conversation_id FROM messages m WHERE m.id = ?',
      [messageId]
    );
    if (rows.length === 0) throw new Error('Message not found');
    const convId = rows[0].conversation_id;
    const isPart = await ChatService.isParticipant(convId, userId);
    if (!isPart) throw new Error('Not a participant');

    // One reaction per user per message, enforced by UNIQUE (message_id, user_id).
    // Same emoji again → toggle off. Anything else → upsert (replaces the old emoji).
    const [del] = await db.query(
      'DELETE FROM message_reactions WHERE message_id = ? AND user_id = ? AND emoji = ?',
      [messageId, userId, emoji]
    );
    if (del.affectedRows > 0) {
      return { removed: true, emoji, conversationId: convId };
    }

    const [up] = await db.query(
      `INSERT INTO message_reactions (message_id, user_id, emoji) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE emoji = VALUES(emoji), created_at = CURRENT_TIMESTAMP`,
      [messageId, userId, emoji]
    );
    // MySQL reports 2 affected rows when the upsert updated an existing row
    return { added: true, replaced: up.affectedRows === 2, emoji, conversationId: convId };
  }

  // ── Fetch all reactions for a message (grouped by emoji) ──
  static async getMessageReactions(messageId) {
    const [rows] = await db.query(
      'SELECT user_id, emoji FROM message_reactions WHERE message_id = ?',
      [messageId]
    );
    const out = {};
    for (const r of rows) {
      if (!out[r.emoji]) out[r.emoji] = [];
      out[r.emoji].push(r.user_id);
    }
    return out;
  }

}


module.exports = ChatService;
