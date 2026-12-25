const Notification = require('../models/Notification');

// GET /notifications
exports.getNotifications = async (req, res) => {
  try {
    const items = await Notification.find({ recipientId: req.user._id })
      .populate('senderId', 'firstName lastName nickname profilePhotos')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const serialized = items.map((n) => {
      const anon = !!n.isAnonymous || !n.senderId;
      return {
        _id: n._id,
        type: n.type,
        isAnonymous: anon,
        senderName: anon
          ? 'Someone (Anonymous)'
          : `${n.senderId.firstName || 'Student'}${n.senderId.lastName ? ` ${n.senderId.lastName}` : ''}`,
        senderHandle: anon ? null : n.senderId.nickname || null,
        senderPhoto: anon ? null : n.senderId.profilePhotos?.[0] || null,
        sourceId: n.sourceId,
        preview: n.preview,
        isRead: !!n.isRead,
        createdAt: n.createdAt,
      };
    });

    const unreadCount = serialized.filter((n) => !n.isRead).length;
    res.json({ notifications: serialized, unreadCount });
  } catch (err) {
    console.error('Error fetching notifications:', err);
    res.status(500).json({ error: 'Server error loading notifications' });
  }
};

// POST /notifications/read-all
exports.markAllRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { recipientId: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );
    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    console.error('Error marking notifications read:', err);
    res.status(500).json({ error: 'Server error updating notifications' });
  }
};

// DELETE /notifications/:id
exports.deleteNotification = async (req, res) => {
  try {
    await Notification.deleteOne({ _id: req.params.id, recipientId: req.user._id });
    res.json({ message: 'Notification dismissed' });
  } catch (err) {
    console.error('Error deleting notification:', err);
    res.status(500).json({ error: 'Server error dismissing notification' });
  }
};
