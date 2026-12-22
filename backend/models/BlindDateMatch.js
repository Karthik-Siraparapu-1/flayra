const mongoose = require('mongoose');

const BlindDateMatchSchema = new mongoose.Schema({
  users: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  }],
  location: {
    name: String,
    address: String,
    coordinates: {
      type: { type: String, default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] } // [lng, lat]
    },
    placeType: String
  },
  scheduledAt: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'ChangeRequested', 'Cancelled', 'Completed'],
    default: 'Pending'
  },
  requestedChangeBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  changeReason: String,
  verificationCodes: {
    userA: { type: String, required: true }, // Code for user[0] to give to user[1]
    userB: { type: String, required: true }  // Code for user[1] to give to user[0]
  },
  confirmedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  verifiedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  reportedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  reportReason: String
}, { timestamps: true });

BlindDateMatchSchema.index({ users: 1 });
BlindDateMatchSchema.index({ status: 1 });

module.exports = mongoose.model('BlindDateMatch', BlindDateMatchSchema);
