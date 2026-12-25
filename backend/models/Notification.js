const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema(
  {
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isAnonymous: {
      type: Boolean,
      default: false,
    },
    type: {
      type: String,
      enum: [
        'wall_mention',
        'wall_comment_mention',
        'post_mention',
        'message_mention',
        'follow',
      ],
      required: true,
    },
    sourceId: {
      type: String,
      default: '',
    },
    preview: {
      type: String,
      default: '',
      maxlength: 200,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

NotificationSchema.index({ recipientId: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', NotificationSchema);
