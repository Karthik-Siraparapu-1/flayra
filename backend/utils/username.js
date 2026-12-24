const User = require('../models/User');

/**
 * Normalize a username/nickname for case-insensitive uniqueness checks.
 * Allows lowercase letters, digits, underscores, and dots.
 */
function normalizeUsername(raw = '') {
  return String(raw)
    .trim()
    .replace(/^@+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, '');
}

function isValidUsername(normalized) {
  return normalized.length >= 3 && normalized.length <= 24;
}

/**
 * Generate available username suggestions related to the requested base.
 */
async function generateSuggestions(baseRaw, excludeUserId = null, count = 4) {
  const cleaned = normalizeUsername(baseRaw) || 'student';
  const root = cleaned.slice(0, 14).replace(/[._]+$/g, '') || 'student';
  const year = String(new Date().getFullYear()).slice(-2);

  const candidates = [
    `${root}_${year}`,
    `${root}.campus`,
    `the_${root}`,
    `${root}_official`,
    `${root}_${Math.floor(10 + Math.random() * 89)}`,
    `${root}.${Math.floor(100 + Math.random() * 899)}`,
    `real_${root}`,
    `${root}_vibe`,
    `${root}_${Math.floor(1000 + Math.random() * 8999)}`,
  ]
    .map(normalizeUsername)
    .filter((c, i, arr) => isValidUsername(c) && arr.indexOf(c) === i);

  const query = { nicknameLower: { $in: candidates } };
  if (excludeUserId) {
    query._id = { $ne: excludeUserId };
  }

  const takenDocs = await User.find(query).select('nicknameLower');
  const takenSet = new Set(takenDocs.map((d) => d.nicknameLower));

  return candidates.filter((c) => !takenSet.has(c)).slice(0, count);
}

/**
 * Check if a normalized username is available (excluding an optional userId).
 */
async function checkUsernameAvailability(raw, excludeUserId = null) {
  const normalized = normalizeUsername(raw);
  if (!isValidUsername(normalized)) {
    return {
      available: false,
      normalized,
      reason: 'Username must be 3–24 characters (letters, numbers, . or _).',
      suggestions: await generateSuggestions(normalized || 'flayra', excludeUserId),
    };
  }

  const query = {
    $or: [
      { nicknameLower: normalized },
      { nickname: new RegExp(`^${normalized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
    ],
  };
  if (excludeUserId) {
    query._id = { $ne: excludeUserId };
  }

  const existing = await User.findOne(query).select('_id');
  if (existing) {
    return {
      available: false,
      normalized,
      reason: `@${normalized} is already taken.`,
      suggestions: await generateSuggestions(normalized, excludeUserId),
    };
  }

  return {
    available: true,
    normalized,
    reason: null,
    suggestions: [],
  };
}

module.exports = {
  normalizeUsername,
  isValidUsername,
  generateSuggestions,
  checkUsernameAvailability,
};
