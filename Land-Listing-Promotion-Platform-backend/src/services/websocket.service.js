// server/services/websocket.service.js
// WebSocket real-time messaging server for buyers, sellers, and admins.
// Enables instant message delivery, live typing indicators, read receipts, and inbox updates.

let WebSocketServer = null;
let WebSocket = null;
try {
  ({ WebSocketServer, WebSocket } = require('ws'));
} catch {
  // ws module not installed
}
const url = require('url');
const { verifyToken } = require('../utils/jwt');
const pool = require('../config/db');
const { sendEmail } = require('../utils/email');

// Maps: userId -> Set<WebSocket>
const userSockets = new Map();

// Helper to get normalized room key for two users and an optional listing
function getThreadRoomKey(userA, userB, listingId) {
  const pair = [String(userA), String(userB)].sort().join('_');
  return `thread:${pair}_${listingId || 'no-listing'}`;
}

let wssInstance = null;

function broadcastToUser(userId, data) {
  if (!WebSocket) return;
  const str = typeof data === 'string' ? data : JSON.stringify(data);
  const sockets = userSockets.get(String(userId));
  if (sockets) {
    for (const ws of sockets) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(str);
      }
    }
  }
}

function broadcastToAll(data) {
  if (!WebSocket) return;
  const str = typeof data === 'string' ? data : JSON.stringify(data);
  for (const [, sockets] of userSockets) {
    for (const ws of sockets) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(str);
      }
    }
  }
}

function notifyNewMessage(message) {
  const senderId = String(message.sender_id);
  const receiverId = String(message.receiver_id || message.recipient_id);
  const payload = {
    type: 'new_message',
    message,
  };

  broadcastToUser(senderId, payload);
  broadcastToUser(receiverId, payload);

  // Also broadcast inbox refresh event
  const inboxPayload = {
    type: 'inbox_updated',
    sender_id: senderId,
    receiver_id: receiverId,
    listing_id: message.listing_id || null,
  };
  broadcastToUser(senderId, inboxPayload);
  broadcastToUser(receiverId, inboxPayload);
}

function notifyMessagesRead(readerId, otherUserId, listingId) {
  const payload = {
    type: 'messages_read',
    reader_id: String(readerId),
    other_user_id: String(otherUserId),
    listing_id: listingId || null,
  };
  broadcastToUser(String(readerId), payload);
  broadcastToUser(String(otherUserId), payload);
}

function initWebSocket(httpServer) {
  if (!WebSocketServer) {
    console.warn('⚠️  ws package not installed — real-time WebSocket disabled');
    return null;
  }
  const wss = new WebSocketServer({
    server: httpServer,
    path: '/ws',
  });
  wssInstance = wss;

  console.log('📡 Real-time WebSocket server attached to /ws');

  wss.on('connection', async (ws, req) => {
    ws.isAlive = true;
    ws.userId = null;
    ws.rooms = new Set();

    ws.on('pong', () => {
      ws.isAlive = true;
    });

    // 1. Try auth via URL query parameter if present: /ws?token=...
    try {
      const parsedUrl = url.parse(req.url, true);
      const token = parsedUrl.query.token;
      if (token) {
        const decoded = verifyToken(token);
        if (decoded && decoded.id) {
          attachUserSocket(ws, decoded.id);
        }
      }
    } catch (e) {
      // Query token invalid; wait for auth message
    }

    // 2. Handle incoming client messages
    ws.on('message', async (data) => {
      try {
        const payload = JSON.parse(data.toString());
        const { type } = payload;

        switch (type) {
          case 'auth': {
            const { token } = payload;
            if (!token) {
              ws.send(JSON.stringify({ type: 'error', message: 'No token provided' }));
              return;
            }
            try {
              const decoded = verifyToken(token);
              if (!decoded || !decoded.id) {
                ws.send(JSON.stringify({ type: 'error', message: 'Invalid token' }));
                return;
              }
              attachUserSocket(ws, decoded.id);
              ws.send(JSON.stringify({ type: 'authenticated', user_id: decoded.id }));
            } catch (err) {
              ws.send(JSON.stringify({ type: 'error', message: 'Authentication failed' }));
            }
            break;
          }

          case 'join_thread': {
            const { other_user_id, listing_id } = payload;
            if (!ws.userId || !other_user_id) return;
            const roomKey = getThreadRoomKey(ws.userId, other_user_id, listing_id);
            ws.rooms.add(roomKey);
            ws.send(JSON.stringify({ type: 'thread_joined', room: roomKey }));
            break;
          }

          case 'leave_thread': {
            const { other_user_id, listing_id } = payload;
            if (!ws.userId || !other_user_id) return;
            const roomKey = getThreadRoomKey(ws.userId, other_user_id, listing_id);
            ws.rooms.delete(roomKey);
            break;
          }

          case 'typing': {
            const { receiver_id, listing_id, is_typing } = payload;
            if (!ws.userId || !receiver_id) return;
            broadcastToUser(receiver_id, {
              type: 'user_typing',
              sender_id: ws.userId,
              listing_id: listing_id || null,
              is_typing: Boolean(is_typing),
            });
            break;
          }

          case 'send_message': {
            const { receiver_id, listing_id, body } = payload;
            if (!ws.userId) {
              ws.send(JSON.stringify({ type: 'error', message: 'Must be authenticated to send messages' }));
              return;
            }
            if (!receiver_id || !body || !body.trim()) {
              ws.send(JSON.stringify({ type: 'error', message: 'receiver_id and message body are required' }));
              return;
            }

            // Fetch listing info if provided
            let listingTitle = null;
            if (listing_id) {
              const listing = await pool.query(
                "SELECT id, title FROM listings WHERE id = $1",
                [listing_id]
              );
              if (listing.rows.length > 0) {
                listingTitle = listing.rows[0].title;
              }
            }

            // Insert into database
            const insertResult = await pool.query(
              `INSERT INTO messages (listing_id, sender_id, receiver_id, body)
               VALUES ($1, $2, $3, $4)
               RETURNING *`,
              [listing_id || null, ws.userId, receiver_id, body.trim()]
            );
            const savedMsg = insertResult.rows[0];

            // Notify both parties immediately via WebSocket
            notifyNewMessage(savedMsg);

            // Fetch user info for email notifications in the background
            Promise.all([
              pool.query('SELECT full_name, email FROM users WHERE id = $1', [ws.userId]),
              pool.query('SELECT full_name, email FROM users WHERE id = $1', [receiver_id]),
            ]).then(([senderRes, receiverRes]) => {
              const senderUser = senderRes.rows[0];
              const receiverUser = receiverRes.rows[0];
              if (!senderUser || !receiverUser) return;

              // Email notification to seller
              const receiverSubject = listingTitle
                ? `New inquiry about your listing: "${listingTitle}"`
                : `New message from ${senderUser.full_name}`;

              sendEmail({
                to: receiverUser.email,
                subject: receiverSubject,
                text: `Hi ${receiverUser.full_name},\n\nYou received a real-time message from ${senderUser.full_name}!\n\n${listingTitle ? `Property: ${listingTitle}\n\n` : ''}Message:\n"${body.trim()}"\n\nLog in to your GW Homes dashboard to reply directly.\n\n— The GW Homes Team`,
              }).catch((e) => console.warn('[email] Real-time message notification warning:', e.message));
            }).catch(() => {});

            break;
          }

          case 'mark_read': {
            const { other_user_id, listing_id } = payload;
            if (!ws.userId || !other_user_id) return;
            await pool.query(
              `UPDATE messages SET is_read = true
               WHERE receiver_id = $1 AND sender_id = $2
                 AND is_read = false
                 ${listing_id ? 'AND listing_id = $3' : ''}`,
              listing_id ? [ws.userId, other_user_id, listing_id] : [ws.userId, other_user_id]
            );
            notifyMessagesRead(ws.userId, other_user_id, listing_id);
            break;
          }

          case 'ping': {
            ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
            break;
          }

          default:
            break;
        }
      } catch (err) {
        console.error('WebSocket message parsing error:', err.message);
      }
    });

    ws.on('close', () => {
      detachUserSocket(ws);
    });

    ws.on('error', (err) => {
      console.warn('WebSocket client error:', err.message);
      detachUserSocket(ws);
    });
  });

  // Heartbeat interval to clean up dropped connections
  const interval = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (!ws.isAlive) {
        detachUserSocket(ws);
        return ws.terminate();
      }
      ws.isAlive = false;
      ws.ping();
    });
  }, 30000);

  wss.on('close', () => {
    clearInterval(interval);
  });

  return wss;
}

function attachUserSocket(ws, userId) {
  const uid = String(userId);
  ws.userId = uid;
  if (!userSockets.has(uid)) {
    userSockets.set(uid, new Set());
  }
  userSockets.get(uid).add(ws);
}

function detachUserSocket(ws) {
  if (ws.userId && userSockets.has(ws.userId)) {
    const set = userSockets.get(ws.userId);
    set.delete(ws);
    if (set.size === 0) {
      userSockets.delete(ws.userId);
    }
  }
}

module.exports = {
  initWebSocket,
  notifyNewMessage,
  notifyMessagesRead,
  broadcastToUser,
  broadcastToAll,
};
