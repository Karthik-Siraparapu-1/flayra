const User = require('../models/User');
const Notification = require('../models/Notification');

/**
 * Extracts @mentions from text (supports handles with letters, numbers, ., _, and inner @)
 */
const extractMentions = (text = '') => {
  const matches = String(text).match(/@[a-zA-Z0-9._](?:[a-zA-Z0-9._@]{0,28}[a-zA-Z0-9._])?/g) || [];
  return [...new Set(matches.map((m) => m.toLowerCase()))];
};

/**
 * Creates mention notifications and emits real-time socket events.
 * Strictly hides sender identity when isAnonymous is true.
 */
const dispatchMentionNotifications = async ({
  text,
  sender,
  type,
  sourceId,
  isAnonymous = false,
  io = null,
}) => {
  try {
    const mentions = extractMentions(text);
    if (mentions.length === 0) return [];

    const handles = mentions.map((m) => m.replace(/^@+/, '').toLowerCase());
    const recipients = await User.find({ nicknameLower: { $in: handles } })
      .select('_id firstName nickname')
      .lean();

    if (!recipients.length) return [];

    const preview = String(text || '').trim().slice(0, 140);
    const created = [];

    for (const recipient of recipients) {
      const notif = await Notification.create({
        recipientId: recipient._id,
        senderId: isAnonymous ? null : sender._id,
        isAnonymous: !!isAnonymous,
        type,
        sourceId: String(sourceId || ''),
        preview,
      });

      const payload = {
        _id: notif._id,
        type: notif.type,
        isAnonymous: notif.isAnonymous,
        senderName: notif.isAnonymous
          ? 'Someone (Anonymous)'
          : `${sender.firstName || 'Student'}${sender.lastName ? ` ${sender.lastName}` : ''}`,
        senderHandle: notif.isAnonymous ? null : sender.nickname || null,
        sourceId: notif.sourceId,
        preview: notif.preview,
        isRead: false,
        createdAt: notif.createdAt,
      };
      created.push(payload);

      if (io) {
        io.to(`user_${recipient._id.toString()}`).emit('new_notification', payload);
      }
    }

    return created;
  } catch (err) {
    console.error('Error dispatching mention notifications:', err);
    return [];
  }
};

module.exports = {
  extractMentions,
  dispatchMentionNotifications,
};
