const mongoose = require('mongoose');

const HangoutPingSchema = new mongoose.Schema({
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  activityType: {
    type: String,
    required: true,
    enum: ['Temple', 'Market', 'Park', 'Shopping', 'Travelling', 'Trip', 'Hangout', 'Other']
  },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], required: true }, // [longitude, latitude]
  },
  expiresAt: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['Active', 'Matched', 'Expired'],
    default: 'Active'
  },
  matchedWith: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  interestedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  rejectedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, { timestamps: true });

// GeoJSON index for location-based queries
HangoutPingSchema.index({ location: '2dsphere' });

// TTL index to automatically remove expired pings after they expire (30 mins later)
HangoutPingSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 1800 });

module.exports = mongoose.model('HangoutPing', HangoutPingSchema);
