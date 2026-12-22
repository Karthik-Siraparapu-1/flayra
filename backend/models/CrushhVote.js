const mongoose = require('mongoose');

const CrushhVoteSchema = new mongoose.Schema({
  voter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  target: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  semester: {
    type: String,
    required: true,
    // E.g., 'Spring 2026', 'Fall 2026'
  }
}, { timestamps: true });

// Prevent a user from voting for the same person multiple times in a single semester
CrushhVoteSchema.index({ voter: 1, target: 1, semester: 1 }, { unique: true });

// Quick lookup for leaderboards and lists
CrushhVoteSchema.index({ target: 1, semester: 1 });
CrushhVoteSchema.index({ voter: 1 });

module.exports = mongoose.model('CrushhVote', CrushhVoteSchema);
