const mongoose = require('mongoose');

const WallCommentSchema = new mongoose.Schema(
  {
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isAnonymous: {
      type: Boolean,
      default: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    hypes: {
      type: Number,
      default: 0,
    },
    hypedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  { timestamps: true }
);

const WallPostSchema = new mongoose.Schema(
  {
    university: {
      type: String,
      required: true,
      index: true,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isAnonymous: {
      type: Boolean,
      default: true,
    },
    category: {
      type: String,
      enum: ['Thought', 'Thanks', 'Praise', 'Mention', 'Issue', 'Confession'],
      default: 'Thought',
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 800,
    },
    mentions: [{ type: String, trim: true }],
    hashtags: [{ type: String, trim: true, index: true }],
    upvotes: {
      type: Number,
      default: 0,
    },
    upvotedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    hypes: {
      type: Number,
      default: 0,
    },
    hypedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    reactions: {
      fire: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      clap: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      love: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      wow: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    },
    comments: [WallCommentSchema],
    reportsCount: {
      type: Number,
      default: 0,
    },
    reportedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    isHidden: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

WallPostSchema.index({ university: 1, createdAt: -1 });
WallPostSchema.index({ hypes: -1, upvotes: -1, createdAt: -1 });

module.exports = mongoose.model('WallPost', WallPostSchema);
