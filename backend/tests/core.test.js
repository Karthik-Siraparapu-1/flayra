const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const RecommendationService = require('../services/RecommendationService');
const SecurityService = require('../services/SecurityService');
const BloomFilterService = require('../services/BloomFilterService');
const SpatialService = require('../services/SpatialService');
const { protect, getJwtSecret } = require('../middleware/authMiddleware');
const User = require('../models/User');
const BlindDateMatch = require('../models/BlindDateMatch');
const Report = require('../models/Report');
const HangoutPing = require('../models/HangoutPing');
const Reel = require('../models/Reel');
const Match = require('../models/Match');
const Message = require('../models/Message');
const Swipe = require('../models/Swipe');
const CrushhVote = require('../models/CrushhVote');
const Community = require('../models/Community');
const WallPost = require('../models/WallPost');
const blindDateController = require('../controllers/blindDateController');
const hangoutController = require('../controllers/hangoutController');
const reelsController = require('../controllers/reelsController');
const userController = require('../controllers/userController');
const authController = require('../controllers/authController');
const wallController = require('../controllers/wallController');
const bcrypt = require('bcryptjs');
const { normalizeUsername, isValidUsername, checkUsernameAvailability } = require('../utils/username');

const createMockRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
};

test('RecommendationService.calculateAuraChemistry handles missing intent and aura safely', () => {
  const result = RecommendationService.calculateAuraChemistry(
    { interests: ['coding', 'music'], hobbies: ['chess'], bio: 'love coding' },
    { interests: ['coding'], hobbies: ['chess'], bio: 'coding all day' }
  );
  assert.ok(result.score > 0 && result.score <= 1);
  assert.ok(result.factors.some((f) => f.toLowerCase().includes('coding')));
});

test('RecommendationService.calculateAuraChemistry rewards matching intent and aura', () => {
  const matching = RecommendationService.calculateAuraChemistry(
    { romanticIntent: 'Campus Soulmate', auraType: 'Midnight Gold', interests: ['art'] },
    { romanticIntent: 'Campus Soulmate', auraType: 'Midnight Gold', interests: ['art'] }
  );
  const different = RecommendationService.calculateAuraChemistry(
    { romanticIntent: 'Campus Soulmate', auraType: 'Midnight Gold', interests: ['art'] },
    { romanticIntent: 'Casual Connections', auraType: 'Electric Violet', interests: ['sports'] }
  );
  assert.ok(matching.score > different.score);
  assert.ok(matching.factors.some((f) => f.includes('campus soulmate')));
});

test('RecommendationService.findOverlap finds overlaps >= 30 minutes', () => {
  const overlaps = RecommendationService.findOverlap(
    [{ start: '2026-12-23T10:00:00Z', end: '2026-12-23T12:00:00Z' }],
    [
      { start: '2026-12-23T11:00:00Z', end: '2026-12-23T11:45:00Z' },
      { start: '2026-12-23T11:50:00Z', end: '2026-12-23T12:10:00Z' },
    ]
  );
  assert.equal(overlaps.length, 1);
});

test('RecommendationService.generateMeetingLocation computes midpoint coordinates', () => {
  const loc = RecommendationService.generateMeetingLocation([70, 22], [72, 24], ['Cafe']);
  assert.equal(loc.placeType, 'Cafe');
  assert.deepEqual(loc.coordinates.coordinates, [71, 23]);
});

test('SecurityService filters toxic regex and trie words', () => {
  const filtered = SecurityService.filterText('avoid spam and fuck');
  assert.equal(filtered.includes('spam'), false);
  assert.equal(filtered.includes('fuck'), false);
  assert.equal(SecurityService.isToxic('this is a scam'), true);
  assert.equal(SecurityService.isToxic('stuuupid loser'), true);
  assert.equal(SecurityService.isToxic('Big thanks for sharing exam notes and homework help!'), false);
  assert.equal(SecurityService.isToxic('grabbing coffee on campus'), false);
});

test('BloomFilterService tracks added swipes accurately', () => {
  BloomFilterService.addSwipe('user_alpha_1', 'user_beta_2');
  assert.equal(BloomFilterService.possiblySwiped('user_alpha_1', 'user_beta_2'), true);
  assert.equal(BloomFilterService.possiblySwiped('user_alpha_1', 'never_swiped_999'), false);
});

test('SpatialService rebuilds quadtree and queries nearby points', () => {
  SpatialService.rebuildTree([
    { _id: 'u1', firstName: 'Asha', age: 20, location: { coordinates: [70.83, 22.38] } },
    { _id: 'u2', firstName: 'Rohan', age: 21, location: { coordinates: [75.0, 26.0] } },
  ]);
  const nearby = SpatialService.queryNearby(70.83, 22.38, 0.1, 0.1);
  assert.equal(nearby.length, 1);
  assert.equal(nearby[0].userData.userId, 'u1');
});

test('authMiddleware.getJwtSecret refuses missing secret in production', () => {
  const prevEnv = process.env.NODE_ENV;
  const prevSecret = process.env.JWT_SECRET;
  try {
    process.env.NODE_ENV = 'production';
    delete process.env.JWT_SECRET;
    assert.throws(() => getJwtSecret(), /JWT_SECRET must be configured/);
  } finally {
    process.env.NODE_ENV = prevEnv;
    if (prevSecret !== undefined) process.env.JWT_SECRET = prevSecret;
  }
});

test('authMiddleware.protect rejects missing token and deleted users', async () => {
  const origFindById = User.findById;
  try {
    // Missing token
    const req1 = { headers: {} };
    const res1 = createMockRes();
    let nextCalled = false;
    await protect(req1, res1, () => { nextCalled = true; });
    assert.equal(res1.statusCode, 401);
    assert.equal(nextCalled, false);

    // Valid token for deleted user
    process.env.JWT_SECRET = 'test_secret_123';
    const token = jwt.sign({ id: 'deleted_user' }, process.env.JWT_SECRET);
    User.findById = () => ({ select: async () => null });

    const req2 = { headers: { authorization: `Bearer ${token}` } };
    const res2 = createMockRes();
    await protect(req2, res2, () => { nextCalled = true; });
    assert.equal(res2.statusCode, 401);
    assert.equal(nextCalled, false);
  } finally {
    User.findById = origFindById;
  }
});

test('blindDateController.confirmDate requires both users to confirm', async () => {
  const origFindOne = BlindDateMatch.findOne;
  const match = {
    users: ['u1', 'u2'],
    status: 'Pending',
    confirmedBy: [],
    saved: 0,
    async save() { this.saved += 1; },
  };
  BlindDateMatch.findOne = async () => match;
  try {
    const res1 = createMockRes();
    await blindDateController.confirmDate({ user: { id: 'u1' } }, res1);
    assert.equal(res1.statusCode, 200);
    assert.equal(match.status, 'Pending');

    const res2 = createMockRes();
    await blindDateController.confirmDate({ user: { id: 'u2' } }, res2);
    assert.equal(res2.statusCode, 200);
    assert.equal(match.status, 'Confirmed');
  } finally {
    BlindDateMatch.findOne = origFindOne;
  }
});

test('blindDateController.reportUser cancels match and creates moderation Report instead of auto-banning', async () => {
  const origFindOne = BlindDateMatch.findOne;
  const origCreate = Report.create;
  let reportPayload = null;
  const match = {
    users: ['reporter', 'reported'],
    status: 'Confirmed',
    reportedBy: [],
    async save() {},
  };
  BlindDateMatch.findOne = async () => match;
  Report.create = async (payload) => { reportPayload = payload; return payload; };
  try {
    const res = createMockRes();
    await blindDateController.reportUser({ user: { id: 'reporter' }, body: { reason: 'Harassment' } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(match.status, 'Cancelled');
    assert.equal(reportPayload.reportedUserId, 'reported');
    assert.match(reportPayload.reason, /BlindDate/);
  } finally {
    BlindDateMatch.findOne = origFindOne;
    Report.create = origCreate;
  }
});

test('hangoutController.createPing emits only to nearby user rooms without coordinates', async () => {
  const origFindById = User.findById;
  const origSave = HangoutPing.prototype.save;
  const emitted = [];

  SpatialService.rebuildTree([
    { _id: 'creator', firstName: 'Maya', age: 20, location: { coordinates: [70.83, 22.38] } },
    { _id: 'near1', firstName: 'Dev', age: 21, location: { coordinates: [70.84, 22.38] } },
    { _id: 'far1', firstName: 'Zara', age: 22, location: { coordinates: [76.0, 25.0] } },
  ]);
  User.findById = async () => ({
    _id: 'creator',
    firstName: 'Maya',
    profilePhotos: [],
    age: 20,
    location: { type: 'Point', coordinates: [70.83, 22.38] },
  });
  HangoutPing.prototype.save = async function save() {
    this._id = 'ping_1';
    return this;
  };

  const io = {
    emit() { throw new Error('Global io.emit should not be used for hangout pings'); },
    to(room) {
      return {
        emit(event, payload) {
          emitted.push({ room, event, payload });
        },
      };
    },
  };

  try {
    const req = {
      user: { id: 'creator' },
      body: { activityType: 'Cafe', durationMinutes: 30 },
      app: { get: () => io },
    };
    const res = createMockRes();
    await hangoutController.createPing(req, res);
    assert.equal(res.statusCode, 201);
    assert.equal(emitted.length, 1);
    assert.equal(emitted[0].room, 'user_near1');
    assert.equal(emitted[0].event, 'new_hangout_ping');
    assert.equal(emitted[0].payload.location, undefined);
  } finally {
    User.findById = origFindById;
    HangoutPing.prototype.save = origSave;
  }
});

test('reelsController.uploadReel accepts JSON videoUrl payload', async () => {
  const origSave = Reel.prototype.save;
  Reel.prototype.save = async function save() { return this; };
  try {
    const req = {
      user: { _id: 'u_reel' },
      body: { videoUrl: 'https://res.cloudinary.com/demo/video/upload/sample.mp4', caption: 'Campus sunset' },
    };
    const res = createMockRes();
    await reelsController.uploadReel(req, res);
    assert.equal(res.statusCode, 201);
    assert.equal(res.body.reel.videoUrl, 'https://res.cloudinary.com/demo/video/upload/sample.mp4');
    assert.equal(res.body.reel.caption, 'Campus sunset');
  } finally {
    Reel.prototype.save = origSave;
  }
});

test('userController.blockUser rejects self-block and removes existing matches', async () => {
  const origUpdate = User.findByIdAndUpdate;
  const origMatchFind = Match.find;
  const origMsgDelete = Message.deleteMany;
  const origMatchDelete = Match.deleteMany;
  let updatedArgs = null;
  let deletedMatches = false;

  User.findByIdAndUpdate = async (...args) => { updatedArgs = args; };
  Match.find = () => ({ select: async () => [{ _id: 'm1' }] });
  Message.deleteMany = async () => {};
  Match.deleteMany = async () => { deletedMatches = true; };

  try {
    const selfRes = createMockRes();
    await userController.blockUser({ user: { _id: 'u1' }, body: { blockedUserId: 'u1' } }, selfRes);
    assert.equal(selfRes.statusCode, 400);

    const okRes = createMockRes();
    await userController.blockUser({ user: { _id: 'u1' }, body: { blockedUserId: 'u2' } }, okRes);
    assert.equal(okRes.statusCode, 200);
    assert.deepEqual(updatedArgs[1], { $addToSet: { blockedUsers: 'u2' } });
    assert.equal(deletedMatches, true);
  } finally {
    User.findByIdAndUpdate = origUpdate;
    Match.find = origMatchFind;
    Message.deleteMany = origMsgDelete;
    Match.deleteMany = origMatchDelete;
  }
});

test('username utils normalize, validate, and suggest alternatives when taken', async () => {
  assert.equal(normalizeUsername('  @Karthik_123! '), 'karthik_123');
  assert.equal(isValidUsername('ab'), false);
  assert.equal(isValidUsername('karthik.campus'), true);

  const origFindOne = User.findOne;
  const origFind = User.find;
  User.findOne = () => ({ select: async () => ({ _id: 'taken' }) });
  User.find = () => ({ select: async () => [] });
  try {
    const res = await checkUsernameAvailability('Karthik');
    assert.equal(res.available, false);
    assert.equal(res.normalized, 'karthik');
    assert.ok(Array.isArray(res.suggestions) && res.suggestions.length >= 3);
  } finally {
    User.findOne = origFindOne;
    User.find = origFind;
  }
});

test('authController.setPassword hashes password and loginWithPassword verifies it', async () => {
  const origUpdate = User.findByIdAndUpdate;
  const origFindOne = User.findOne;
  let storedHash = null;

  User.findByIdAndUpdate = async (_id, update) => {
    storedHash = update.passwordHash;
  };
  User.findOne = () => ({
    select: async () => ({
      _id: 'u_pw',
      email: 'test@marwadiuniversity.ac.in',
      passwordHash: storedHash,
      toObject() {
        return { _id: 'u_pw', email: 'test@marwadiuniversity.ac.in', passwordHash: storedHash };
      },
    }),
  });

  try {
    const shortRes = createMockRes();
    await authController.setPassword({ user: { _id: 'u_pw' }, body: { password: '123' } }, shortRes);
    assert.equal(shortRes.statusCode, 400);

    const setRes = createMockRes();
    await authController.setPassword({ user: { _id: 'u_pw' }, body: { password: 'Flayra!2027' } }, setRes);
    assert.equal(setRes.statusCode, 200);
    assert.ok(await bcrypt.compare('Flayra!2027', storedHash));

    const badRes = createMockRes();
    await authController.loginWithPassword({ body: { identifier: 'test@marwadiuniversity.ac.in', password: 'wrong' } }, badRes);
    assert.equal(badRes.statusCode, 401);

    const okRes = createMockRes();
    await authController.loginWithPassword({ body: { identifier: 'test@marwadiuniversity.ac.in', password: 'Flayra!2027' } }, okRes);
    assert.equal(okRes.statusCode, 200);
    assert.ok(okRes.body.token);
    assert.equal(okRes.body.user.passwordHash, undefined);
  } finally {
    User.findByIdAndUpdate = origUpdate;
    User.findOne = origFindOne;
  }
});

test('userController.deleteAccount removes user and cleans up related records', async () => {
  const origFind = Match.find;
  const origDeleteUser = User.findByIdAndDelete;
  const origUpdateMany = User.updateMany;
  const origDelMatches = Match.deleteMany;
  const origDelMessages = Message.deleteMany;
  const origDelSwipes = Swipe.deleteMany;
  const origDelReels = Reel.deleteMany;
  const origDelCrush = CrushhVote.deleteMany;
  const origDelHangout = HangoutPing.deleteMany;
  const origDelBlind = BlindDateMatch.deleteMany;
  const origCommUpdate = Community.updateMany;
  const calls = [];

  Match.find = () => ({ select: async () => [{ _id: 'm1' }] });
  Message.deleteMany = async () => { calls.push('messages'); };
  Match.deleteMany = async () => { calls.push('matches'); };
  Swipe.deleteMany = async () => { calls.push('swipes'); };
  Reel.deleteMany = async () => { calls.push('reels'); };
  CrushhVote.deleteMany = async () => { calls.push('crushh'); };
  HangoutPing.deleteMany = async () => { calls.push('hangouts'); };
  BlindDateMatch.deleteMany = async () => { calls.push('blindDate'); };
  Community.updateMany = async () => { calls.push('community'); };
  User.updateMany = async () => { calls.push('blockedRefs'); };
  User.findByIdAndDelete = async (id) => ({ _id: id });

  try {
    const res = createMockRes();
    await userController.deleteAccount({ user: { _id: 'u_del' } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(calls.length, 9);
  } finally {
    Match.find = origFind;
    User.findByIdAndDelete = origDeleteUser;
    User.updateMany = origUpdateMany;
    Match.deleteMany = origDelMatches;
    Message.deleteMany = origDelMessages;
    Swipe.deleteMany = origDelSwipes;
    Reel.deleteMany = origDelReels;
    CrushhVote.deleteMany = origDelCrush;
    HangoutPing.deleteMany = origDelHangout;
    BlindDateMatch.deleteMany = origDelBlind;
    Community.updateMany = origCommUpdate;
  }
});

test('wallController.createWallPost blocks abusive text and strips identity on anonymous posts', async () => {
  const origCreate = WallPost.create;
  const origUserFind = User.find;
  User.find = () => ({ select: () => ({ lean: async () => [] }) });
  WallPost.create = async (data) => ({
    ...data,
    _id: 'wall_1',
    createdAt: new Date(),
    upvotes: 0,
    upvotedBy: [],
    comments: [],
    reports: [],
    async populate() { return this; },
    toObject() { return { ...this }; },
  });

  try {
    const toxicRes = createMockRes();
    await wallController.createWallPost(
      {
        user: { _id: 'u1', firstName: 'Karthik', nickname: 'karthik', university: 'Marwadi University' },
        body: { content: 'you are an idiot and stupid hate you', category: 'Thought', isAnonymous: true },
      },
      toxicRes
    );
    assert.equal(toxicRes.statusCode, 400);
    assert.match(toxicRes.body.error, /blocked|respectful|abuse/i);

    const otherCampusRes = createMockRes();
    await wallController.createWallPost(
      {
        user: { _id: 'u1', firstName: 'Karthik', nickname: 'karthik', university: 'Marwadi University' },
        body: { content: 'Hello from outside!', category: 'Thought', targetUniversity: 'Other College' },
      },
      otherCampusRes
    );
    assert.equal(otherCampusRes.statusCode, 403);

    const anonRes = createMockRes();
    await wallController.createWallPost(
      {
        user: { _id: 'u1', firstName: 'Karthik', nickname: 'karthik', university: 'Marwadi University' },
        body: { content: 'Big thanks to @maya for sharing lecture notes! #CampusLove #Respect', category: 'Thanks', isAnonymous: true },
      },
      anonRes
    );
    assert.equal(anonRes.statusCode, 201);
    assert.equal(anonRes.body.isAnonymous, true);
    assert.equal(anonRes.body.authorId, undefined);
    assert.equal(anonRes.body.authorName, 'Anonymous Student');
    assert.equal(anonRes.body.authorHandle, null);
    assert.deepEqual(anonRes.body.mentions, ['@maya']);
    assert.deepEqual(anonRes.body.hashtags, ['#campuslove', '#respect']);
  } finally {
    WallPost.create = origCreate;
    User.find = origUserFind;
  }
});

test('wallController.deleteWallPost allows only the author and mentions keep inner @ handles', async () => {
  const { extractMentions } = require('../utils/mentions');
  assert.deepEqual(extractMentions('shoutout to @karthik@2006 and @maya'), ['@karthik@2006', '@maya']);

  const origFindById = WallPost.findById;
  let deleted = false;
  WallPost.findById = async () => ({
    _id: 'w1',
    authorId: { toString: () => 'owner_1' },
    async deleteOne() { deleted = true; },
  });
  try {
    const denied = createMockRes();
    await wallController.deleteWallPost({ params: { id: 'w1' }, user: { _id: 'other_2' } }, denied);
    assert.equal(denied.statusCode, 403);
    assert.equal(deleted, false);

    const ok = createMockRes();
    await wallController.deleteWallPost({ params: { id: 'w1' }, user: { _id: 'owner_1' } }, ok);
    assert.equal(ok.statusCode, 200);
    assert.equal(deleted, true);
  } finally {
    WallPost.findById = origFindById;
  }
});

test('adminMiddleware.requireAdmin isolates admin routes with ADMIN_API_KEY', () => {
  const { requireAdmin } = require('../middleware/adminMiddleware');
  const prevKey = process.env.ADMIN_API_KEY;
  try {
    delete process.env.ADMIN_API_KEY;
    const disabledRes = createMockRes();
    let called = false;
    requireAdmin({ headers: {} }, disabledRes, () => { called = true; });
    assert.equal(disabledRes.statusCode, 503);
    assert.equal(called, false);

    process.env.ADMIN_API_KEY = 'super_secret_admin_test_key';
    const badRes = createMockRes();
    requireAdmin({ headers: { 'x-admin-key': 'wrong_key' } }, badRes, () => { called = true; });
    assert.equal(badRes.statusCode, 401);
    assert.equal(called, false);

    const okRes = createMockRes();
    requireAdmin({ headers: { 'x-admin-key': 'super_secret_admin_test_key' } }, okRes, () => { called = true; });
    assert.equal(called, true);
  } finally {
    if (prevKey === undefined) delete process.env.ADMIN_API_KEY;
    else process.env.ADMIN_API_KEY = prevKey;
  }
});

test('security utils validate strong passwords, compare in constant time, and encrypt AES-256-GCM', () => {
  const { validateStrongPassword, safeEqual, encryptGCM, decryptGCM } = require('../utils/security');
  assert.equal(validateStrongPassword('short').valid, false);
  assert.equal(validateStrongPassword('lowercase1!').valid, false);
  assert.equal(validateStrongPassword('UPPERCASE1!').valid, false);
  assert.equal(validateStrongPassword('NoDigits!!').valid, false);
  assert.equal(validateStrongPassword('NoSymbol123').valid, false);
  assert.equal(validateStrongPassword('Flayra@2027!').valid, true);

  assert.equal(safeEqual('123456', '123456'), true);
  assert.equal(safeEqual('123456', '654321'), false);
  assert.equal(safeEqual('12345', '123456'), false);

  const secret = 'unit_test_secret_key_for_gcm';
  const cipher = encryptGCM('sensitive-campus-payload', secret);
  assert.notEqual(cipher, 'sensitive-campus-payload');
  assert.equal(decryptGCM(cipher, secret), 'sensitive-campus-payload');
});

test('PushService.isValidExpoPushToken validates official Expo push tokens strictly', () => {
  const { isValidExpoPushToken } = require('../services/PushService');
  assert.equal(isValidExpoPushToken('ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]'), true);
  assert.equal(isValidExpoPushToken('ExpoPushToken[abc-123_XYZ]'), true);
  assert.equal(isValidExpoPushToken('not-a-valid-token'), false);
  assert.equal(isValidExpoPushToken('https://evil.example/hook'), false);
  assert.equal(isValidExpoPushToken(''), false);
  assert.equal(isValidExpoPushToken(null), false);
});
