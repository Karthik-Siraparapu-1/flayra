const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  passwordHash: {
    type: String,
    select: false,
    default: null,
  },
  hasPassword: {
    type: Boolean,
    default: false,
  },
  university: {
    type: String, // Extracted from email domain
    required: true,
  },
  nickname: {
    type: String,
    required: true,
    trim: true,
  },
  nicknameLower: {
    type: String,
    lowercase: true,
    trim: true,
  },
  firstName: {
    type: String,
    required: true,
  },
  lastName: {
    type: String,
    required: true,
  },
  age: {
    type: Number,
    required: true,
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: true,
  },
  country: { type: String, default: '' },
  state: { type: String, default: '' },
  branch: { type: String, default: '' },
  academicYear: { type: String, default: '' },
  class: { type: String, default: '' },
  enrollmentId: { type: String, default: '', trim: true, index: true },
  gangName: { type: String, default: '', trim: true, index: true },
  interests: [{ type: String }],
  hobbies: [{ type: String }],
  likes: [{ type: String }],
  dislikes: [{ type: String }],
  style: [{ type: String }],
  mood: { type: String, default: '' },
  thinkingWay: [{ type: String }],
  personality: [{ type: String }],
  favPlaces: [{ type: String }],
  favFood: [{ type: String }],
  hometown: { type: String, default: '' },
  bio: { type: String, default: '' },
  socialLinks: {
    instagram: { type: String, default: '' },
    x: { type: String, default: '' },
    facebook: { type: String, default: '' }
  },
  profilePhotos: [{ type: String }], // URLs from Cloudinary
  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  followersCount: { type: Number, default: 0 },
  followingCount: { type: Number, default: 0 },
  privacySettings: {
    profileVisibility: {
      type: String,
      enum: ['public', 'followers'],
      default: 'public',
    },
    postsVisibility: {
      type: String,
      enum: ['public', 'followers'],
      default: 'public',
    },
  },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }, // [longitude, latitude]
  },
  mapVisibility: { type: Boolean, default: true },
  stats: {
    likes: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    shares: { type: Number, default: 0 }
  },
  auraType: {
    type: String,
    enum: ['Radiant Rose', 'Midnight Gold', 'Electric Violet', 'Classic Purple', 'Ocean Calm', 'Emerald Zen'],
    default: 'Classic Purple'
  },
  romanticIntent: {
    type: String,
    enum: [
      'Deep Conversations',
      'Campus Soulmate',
      'Late Night Vibes',
      'Casual Connections',
      'Study Partner',
      'New Friends',
      'Hangout Buddy',
      'Not Sure Yet'
    ],
    default: 'Campus Soulmate'
  },
  globalScore: { type: Number, default: 0 },
  isSuspended: { type: Boolean, default: false, index: true },
  suspendedReason: { type: String, default: '' },
  suspendedAt: { type: Date, default: null },
  invitedByHandle: { type: String, default: '', trim: true },
  privateRelations: {
    type: [
      {
        handle: { type: String, trim: true },
        name: { type: String, trim: true },
        relation: { type: String, trim: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    select: false,
    default: [],
  },
  isBannedFromBlindDate: { type: Boolean, default: false },
  blindDateProfile: {
    isEnrolled: { type: Boolean, default: false },
    scope: {
      type: String,
      enum: ['Local', 'National', 'Worldwide'],
      default: 'Local'
    },
    answers: {
      interests: [String],
      thoughts: String,
      styles: String,
      thinking: String,
      behaviour: String,
      ideas: String,
      likes: [String],
      dislikes: [String],
      favouriteLocations: [String],
      favouriteFood: [String],
      cultures: [String],
      fantasies: String,
      otherFavourites: String
    },
    availability: [{
      start: Date,
      end: Date
    }],
    preferredLocationTypes: [{
      type: String,
      enum: ['Cafe', 'Mall', 'Park', 'Restaurant', 'Library', 'Campus Spot']
    }]
  },
  crushhVotes: { type: Number, default: 0 },
  isPrivateProfile: { type: Boolean, default: false },
  expoPushToken: { type: String, default: '', select: false },
  pushEnabled: { type: Boolean, default: true },
  profileCompleted: { type: Boolean, default: false },
  blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

// GeoJSON index for location-based queries
UserSchema.index({ location: '2dsphere' });
UserSchema.index({ globalScore: -1 });
UserSchema.index({ nicknameLower: 1 }, { unique: true, sparse: true });

UserSchema.pre('save', function syncNicknameLower() {
  if (this.nickname) {
    this.nicknameLower = String(this.nickname).trim().replace(/^@+/, '').toLowerCase();
  }
});

module.exports = mongoose.model('User', UserSchema);
