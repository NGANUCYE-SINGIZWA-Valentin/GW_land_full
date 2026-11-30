// src/utils/notifications.js
// Sends an in-app notification to every Admin, Super-Admin, and Sub-Admin.

const pool = require('../config/db');

async function notifyAdmins({ type, message, related_id = null }) {
  try {
    const admins = await pool.query("SELECT id FROM users WHERE role IN ('admin', 'super_admin', 'sub_admin')");
    for (const admin of admins.rows) {
      await pool.query(
        'INSERT INTO notifications (user_id, type, message, related_id) VALUES ($1, $2, $3, $4)',
        [admin.id, type, message, related_id]
      );
    }
  } catch (err) {
    console.error('notifyAdmins error:', err.message);
  }
}

module.exports = { notifyAdmins };
