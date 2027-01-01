const User = require('../models/User');
const Report = require('../models/Report');
const Match = require('../models/Match');
const Message = require('../models/Message');
const Swipe = require('../models/Swipe');
const Reel = require('../models/Reel');
const CrushhVote = require('../models/CrushhVote');
const HangoutPing = require('../models/HangoutPing');
const BlindDateMatch = require('../models/BlindDateMatch');
const Community = require('../models/Community');
const SecurityService = require('../services/SecurityService');
const CacheService = require('../services/CacheService');
const SpatialService = require('../services/SpatialService');
const AnalyticsService = require('../services/AnalyticsService');
const { checkUsernameAvailability } = require('../utils/username');
const { isValidExpoPushToken } = require('../services/PushService');

// GET /user/profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch {
    res.status(500).json({ error: 'Server error fetching profile' });
  }
};

// PUT /user/update
exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Allow updates to editable fields
    // Non-editable: email, firstName, lastName, age, gender (usually)
    const {
      firstName,
      lastName,
      age,
      gender,
      nickname,
      country,
      state,
      branch,
      academicYear,
      class: userClass,
      enrollmentId,
      gangName,
      interests,
      hobbies,
      likes,
      dislikes,
      style,
      mood,
      thinkingWay,
      personality,
      favPlaces,
      favFood,
      hometown,
      bio,
      socialLinks,
      profilePhotos, // Assuming clients directly upload to Cloudinary and send URLs
      location,
      mapVisibility,
      auraType,
      romanticIntent,
      profileCompleted
    } = req.body;

    // Allow setting identity fields during initial profile setup
    if (!user.profileCompleted) {
      if (firstName !== undefined) user.firstName = firstName;
      if (lastName !== undefined) user.lastName = lastName;
      if (age !== undefined) user.age = age;
      if (gender !== undefined) user.gender = gender;
    }

    if (nickname) {
      const sanitizedNick = SecurityService.filterText(nickname);
      const availability = await checkUsernameAvailability(sanitizedNick, user._id);
      if (!availability.available) {
        return res.status(409).json({
          error: availability.reason || 'Username is already taken',
          suggestions: availability.suggestions,
        });
      }
      user.nickname = availability.normalized;
      user.nicknameLower = availability.normalized;
    }
    if (country !== undefined) user.country = country;
    if (state !== undefined) user.state = state;
    if (branch !== undefined) user.branch = branch;
    if (academicYear !== undefined) user.academicYear = academicYear;
    if (userClass !== undefined) user.class = userClass;
    if (enrollmentId !== undefined) user.enrollmentId = String(enrollmentId).trim().slice(0, 40);
    if (gangName !== undefined) user.gangName = String(gangName).trim().slice(0, 40);
    if (interests) user.interests = interests;
    if (hobbies) user.hobbies = hobbies;
    if (Array.isArray(likes)) user.likes = likes;
    if (Array.isArray(dislikes)) user.dislikes = dislikes;
    if (Array.isArray(style)) user.style = style;
    if (mood !== undefined) user.mood = mood;
    if (Array.isArray(thinkingWay)) user.thinkingWay = thinkingWay;
    if (Array.isArray(personality)) user.personality = personality;
    if (Array.isArray(favPlaces)) user.favPlaces = favPlaces;
    if (Array.isArray(favFood)) user.favFood = favFood;
    if (hometown !== undefined) user.hometown = hometown;
    if (bio !== undefined) user.bio = SecurityService.filterText(bio);
    if (socialLinks) user.socialLinks = socialLinks;
    if (profilePhotos) user.profilePhotos = profilePhotos;
    if (auraType) user.auraType = auraType;
    if (romanticIntent) user.romanticIntent = romanticIntent;
    if (profileCompleted === true) user.profileCompleted = true;
    if (location && Array.isArray(location.coordinates) && location.coordinates.length === 2) {
      user.location = location; // { type: 'Point', coordinates: [lng, lat] }
      // Update Precision QuadTree in real-time
      SpatialService.insertUser(user._id, location.coordinates[0], location.coordinates[1], { firstName: user.firstName, age: user.age });
    }
    if (mapVisibility !== undefined) user.mapVisibility = mapVisibility;

    const updatedUser = await user.save();
    res.json(updatedUser);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating profile' });
  }
};

// GET /user/nearby
exports.getNearbyUsers = async (req, res) => {
  try {
    const { lng, lat, radius = 0.01 } = req.query; // default small radius in degrees

    if (!lng || !lat) {
      return res.status(400).json({ error: 'Longitude and latitude are required' });
    }

    // 1. Precise Quadtree Query (In-Memory Elite Performance)
    const nearbyPoints = SpatialService.queryNearby(
        parseFloat(lng), 
        parseFloat(lat), 
        parseFloat(radius), 
        parseFloat(radius)
    );

    // Map Quadtree points to Response format
    const results = nearbyPoints.map(p => ({
        _id: p.userData.userId,
        firstName: p.userData.firstName,
        age: p.userData.age,
        location: { type: 'Point', coordinates: [p.x, p.y] }
    }));

    res.json(results);
  } catch (err) {
    console.error('Error fetching nearby users:', err);
    res.status(500).json({ error: 'Server error fetching nearby users' });
  }
};

// GET /user/rankings
exports.getRankings = async (req, res) => {
  try {
    // 1. Check Elite Cache First (Sub-ms Latency)
    const cachedRankings = CacheService.get('rankings_global');
    if (cachedRankings) {
        console.log('[CACHE] Served rankings from memory');
        return res.json(cachedRankings);
    }

    // 2. Cache Miss: Perform Database Query (Heavy Operation)
    console.log('[CACHE] Miss - Re-calculating Rankings');
    const topUsers = await User.find({})
      .sort({ globalScore: -1 })
      .limit(100)
      .select('firstName lastName university profilePhotos globalScore stats followersCount');

    const rankedUsers = topUsers.map(u => {
      // Use the Elite Standard Impact Score
      const score = AnalyticsService.calculateImpactScore(u);
        
      return {
        _id: u._id,
        firstName: u.firstName,
        lastName: u.lastName,
        university: u.university,
        profilePhotos: u.profilePhotos,
        score: score
      };
    }).sort((a,b) => b.score - a.score);

    // 3. Store in Cache for 1 Hour (3600s)
    CacheService.set('rankings_global', rankedUsers, 3600);

    res.json(rankedUsers);
  } catch (err) {
    console.error('Error fetching rankings:', err);
    res.status(500).json({ error: 'Server error fetching rankings' });
  }
};

// POST /user/report
exports.reportUser = async (req, res) => {
  try {
    const { reportedUserId, reason } = req.body;
    const reporterId = req.user._id;

    if (!reportedUserId || !reason) {
      return res.status(400).json({ error: 'reportedUserId and reason are required' });
    }

    const newReport = new Report({
      reporterId,
      reportedUserId,
      reason
    });

    await newReport.save();
    res.status(201).json({ message: 'User reported successfully' });
  } catch (err) {
    console.error('Error reporting user:', err);
    res.status(500).json({ error: 'Server error reporting user' });
  }
};

// GET /user/analytics
exports.getProfileAnalytics = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    // 1. Calculate Elite Social Insights
    const insights = await AnalyticsService.getSocialInsights(user);

    res.json(insights);
  } catch (err) {
    console.error('Error fetching analytics:', err);
    res.status(500).json({ error: 'Server error fetching analytics' });
  }
};

// POST /user/block
exports.blockUser = async (req, res) => {
  try {
    const { blockedUserId } = req.body;
    const userId = req.user._id;

    if (!blockedUserId) {
      return res.status(400).json({ error: 'blockedUserId is required' });
    }
    if (blockedUserId.toString() === userId.toString()) {
      return res.status(400).json({ error: 'You cannot block yourself' });
    }

    await User.findByIdAndUpdate(userId, {
      $addToSet: { blockedUsers: blockedUserId }
    });

    // Remove any existing match and its messages so the blocked user cannot contact them
    const matches = await Match.find({ users: { $all: [userId, blockedUserId] } }).select('_id');
    const matchIds = matches.map(m => m._id);
    if (matchIds.length > 0) {
      await Message.deleteMany({ matchId: { $in: matchIds } });
      await Match.deleteMany({ _id: { $in: matchIds } });
    }

    res.status(200).json({ message: 'User blocked successfully' });
  } catch (err) {
    console.error('Error blocking user:', err);
    res.status(500).json({ error: 'Server error blocking user' });
  }
};

// GET /user/search/facets — real colleges, places, branches, classes, years for filter dropdowns
exports.getSearchFacets = async (req, res) => {
  try {
    const clean = (arr) =>
      [...new Set((arr || []).map((v) => String(v || '').trim()).filter(Boolean))].sort();

    const [universities, branches, classes, years, hometowns, states] = await Promise.all([
      User.distinct('university'),
      User.distinct('branch'),
      User.distinct('class'),
      User.distinct('academicYear'),
      User.distinct('hometown'),
      User.distinct('state'),
    ]);

    res.json({
      myUniversity: req.user.university || '',
      universities: clean(universities),
      branches: clean(branches),
      classes: clean(classes),
      years: clean(years),
      places: clean([...hometowns, ...states]),
    });
  } catch (err) {
    console.error('Error loading search facets:', err);
    res.status(500).json({ error: 'Server error loading filter options' });
  }
};

// GET /user/search?q=&university=&branch=&place=&className=&academicYear=
exports.searchUsers = async (req, res) => {
  try {
    const q = String(req.query.q || '').trim().replace(/^@+/, '');
    const { university, branch, place, className, academicYear } = req.query;
    const me = await User.findById(req.user._id).select('following blockedUsers').lean();
    const followingSet = new Set((me?.following || []).map((id) => id.toString()));
    const blockedIds = me?.blockedUsers || [];

    const escapeRx = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const filter = {
      blockedUsers: { $ne: req.user._id },
    };
    if (blockedIds.length > 0) {
      filter._id = { $nin: blockedIds };
    }

    if (q) {
      const rx = new RegExp(escapeRx(q), 'i');
      filter.$or = [
        { firstName: rx },
        { lastName: rx },
        { nickname: rx },
        { nicknameLower: rx },
        { university: rx },
        { branch: rx },
        { hometown: rx },
        { state: rx },
        { class: rx },
      ];
    }
    if (university && university !== 'All') {
      filter.university = new RegExp(`^${escapeRx(university)}$`, 'i');
    }
    if (branch && branch !== 'All') {
      filter.branch = new RegExp(escapeRx(branch), 'i');
    }
    if (place && place !== 'All') {
      const pRx = new RegExp(escapeRx(place), 'i');
      filter.$and = [...(filter.$and || []), { $or: [{ hometown: pRx }, { state: pRx }] }];
    }
    if (className && className !== 'All') {
      filter.class = new RegExp(escapeRx(className), 'i');
    }
    if (academicYear && academicYear !== 'All') {
      filter.academicYear = new RegExp(escapeRx(academicYear), 'i');
    }

    const users = await User.find(filter)
      .select('firstName lastName nickname university branch academicYear class hometown state profilePhotos auraType followersCount followingCount privacySettings')
      .sort({ followersCount: -1, createdAt: -1 })
      .limit(30)
      .lean();

    const myIdStr = req.user._id.toString();
    res.json(
      users.map((u) => ({
        _id: u._id,
        firstName: u.firstName,
        lastName: u.lastName,
        nickname: u.nickname,
        university: u.university,
        branch: u.branch,
        academicYear: u.academicYear,
        className: u.class || '',
        place: [u.hometown, u.state].filter(Boolean).join(', '),
        profilePhotos: u.profilePhotos || [],
        auraType: u.auraType,
        followersCount: u.followersCount || 0,
        followingCount: u.followingCount || 0,
        isMe: u._id.toString() === myIdStr,
        isFollowing: followingSet.has(u._id.toString()),
        isPrivate: u.privacySettings?.profileVisibility === 'followers',
      }))
    );
  } catch (err) {
    console.error('Error searching users:', err);
    res.status(500).json({ error: 'Server error searching students' });
  }
};

// POST /user/:id/follow
exports.toggleFollow = async (req, res) => {
  try {
    const targetId = req.params.id;
    const myId = req.user._id;

    if (!targetId || targetId === myId.toString()) {
      return res.status(400).json({ error: 'You cannot follow yourself.' });
    }

    const [me, target] = await Promise.all([
      User.findById(myId),
      User.findById(targetId),
    ]);

    if (!target) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const already = (me.following || []).some((id) => id.toString() === targetId);
    if (already) {
      me.following = me.following.filter((id) => id.toString() !== targetId);
      target.followers = (target.followers || []).filter((id) => id.toString() !== myId.toString());
    } else {
      me.following = [...(me.following || []), target._id];
      target.followers = [...(target.followers || []), myId];
    }

    me.followingCount = me.following.length;
    target.followersCount = target.followers.length;
    await Promise.all([me.save(), target.save()]);

    res.json({
      isFollowing: !already,
      followersCount: target.followersCount,
      myFollowingCount: me.followingCount,
    });
  } catch (err) {
    console.error('Error toggling follow:', err);
    res.status(500).json({ error: 'Server error updating follow status' });
  }
};

// GET /user/connections — followers & following lists for Profile page
exports.getConnections = async (req, res) => {
  try {
    const me = await User.findById(req.user._id)
      .select('followers following')
      .populate('followers', 'firstName lastName nickname university branch profilePhotos followersCount')
      .populate('following', 'firstName lastName nickname university branch profilePhotos followersCount')
      .lean();

    if (!me) {
      return res.status(404).json({ error: 'User not found' });
    }

    const followingSet = new Set((me.following || []).map((u) => u._id.toString()));
    const mapUser = (u) => ({
      _id: u._id,
      firstName: u.firstName,
      lastName: u.lastName,
      nickname: u.nickname,
      university: u.university,
      branch: u.branch,
      profilePhotos: u.profilePhotos || [],
      followersCount: u.followersCount || 0,
      isFollowing: followingSet.has(u._id.toString()),
    });

    res.json({
      followers: (me.followers || []).map(mapUser),
      following: (me.following || []).map(mapUser),
    });
  } catch (err) {
    console.error('Error loading connections:', err);
    res.status(500).json({ error: 'Server error loading followers and following' });
  }
};

// GET /user/catalog — personalized campus/class/gang catalog + grouped college directory
exports.getCampusCatalog = async (req, res) => {
  try {
    const me = await User.findById(req.user._id)
      .select('university branch academicYear class enrollmentId gangName following')
      .lean();
    if (!me) return res.status(404).json({ error: 'User not found' });

    const followingSet = new Set((me.following || []).map((id) => id.toString()));
    const escapeRx = (s) => String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const selectedCampus = req.query.campus ? String(req.query.campus).trim() : '';

    const toCard = (u) => ({
      _id: u._id,
      firstName: u.firstName,
      lastName: u.lastName,
      nickname: u.nickname,
      university: u.university,
      branch: u.branch || '',
      academicYear: u.academicYear || '',
      className: u.class || '',
      gangName: u.gangName || '',
      profilePhotos: u.profilePhotos || [],
      isMe: u._id.toString() === req.user._id.toString(),
      isFollowing: followingSet.has(u._id.toString()),
    });

    const selectCols = 'firstName lastName nickname university branch academicYear class gangName profilePhotos';

    const [campusUsers, classUsers, gangUsers, campusDirectory] = await Promise.all([
      User.find({
        university: new RegExp(`^${escapeRx(selectedCampus || me.university)}$`, 'i'),
      })
        .select(selectCols)
        .sort({ createdAt: -1 })
        .limit(60)
        .lean(),
      me.branch || me.class
        ? User.find({
            university: new RegExp(`^${escapeRx(me.university)}$`, 'i'),
            ...(me.branch ? { branch: new RegExp(escapeRx(me.branch), 'i') } : {}),
            ...(me.class ? { class: new RegExp(escapeRx(me.class), 'i') } : {}),
          })
            .select(selectCols)
            .limit(60)
            .lean()
        : Promise.resolve([]),
      me.gangName
        ? User.find({ gangName: new RegExp(`^${escapeRx(me.gangName)}$`, 'i') })
            .select(selectCols)
            .limit(60)
            .lean()
        : Promise.resolve([]),
      User.aggregate([
        {
          $group: {
            _id: '$university',
            studentCount: { $sum: 1 },
            branches: { $addToSet: '$branch' },
            classes: { $addToSet: '$class' },
            gangs: { $addToSet: '$gangName' },
          },
        },
        { $sort: { studentCount: -1, _id: 1 } },
        { $limit: 50 },
      ]),
    ]);

    const cleanArr = (arr) =>
      [...new Set((arr || []).map((v) => String(v || '').trim()).filter(Boolean))];

    res.json({
      profile: {
        university: me.university,
        branch: me.branch || '',
        academicYear: me.academicYear || '',
        className: me.class || '',
        enrollmentId: me.enrollmentId || '',
        gangName: me.gangName || '',
      },
      myCampus: campusUsers.map(toCard),
      myClass: classUsers.map(toCard),
      myGang: gangUsers.map(toCard),
      campuses: campusDirectory
        .filter((c) => c._id)
        .map((c) => ({
          name: c._id,
          studentCount: c.studentCount,
          branches: cleanArr(c.branches),
          classes: cleanArr(c.classes),
          gangs: cleanArr(c.gangs),
        })),
    });
  } catch (err) {
    console.error('Error fetching campus catalog:', err);
    res.status(500).json({ error: 'Server error loading campus catalog' });
  }
};

// PUT /user/privacy
exports.updatePrivacy = async (req, res) => {
  try {
    const { profileVisibility, postsVisibility } = req.body;
    const update = {};
    if (['public', 'followers'].includes(profileVisibility)) {
      update['privacySettings.profileVisibility'] = profileVisibility;
      update.isPrivateProfile = profileVisibility === 'followers';
    }
    if (['public', 'followers'].includes(postsVisibility)) {
      update['privacySettings.postsVisibility'] = postsVisibility;
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: update },
      { new: true }
    ).select('-passwordHash');

    res.json({
      privacySettings: updated.privacySettings,
      isPrivateProfile: updated.isPrivateProfile,
    });
  } catch (err) {
    console.error('Error updating privacy settings:', err);
    res.status(500).json({ error: 'Server error updating privacy settings' });
  }
};

// POST /user/push-token
exports.registerPushToken = async (req, res) => {
  try {
    const token = String(req.body?.token || '').trim();
    const pushEnabled = req.body?.pushEnabled !== false;
    if (!isValidExpoPushToken(token)) {
      return res.status(400).json({ error: 'Invalid Expo push token format' });
    }
    await User.findByIdAndUpdate(req.user._id, {
      $set: { expoPushToken: token, pushEnabled },
    });
    res.json({ ok: true, pushEnabled });
  } catch (err) {
    console.error('Error registering push token:', err);
    res.status(500).json({ error: 'Server error saving push token' });
  }
};

// DELETE /user/push-token
exports.clearPushToken = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $set: { expoPushToken: '', pushEnabled: false },
    });
    res.json({ ok: true, pushEnabled: false });
  } catch (err) {
    console.error('Error clearing push token:', err);
    res.status(500).json({ error: 'Server error clearing push token' });
  }
};

// DELETE /user/account
exports.deleteAccount = async (req, res) => {
  try {
    const userId = req.user._id;

    const userMatches = await Match.find({ users: userId }).select('_id');
    const matchIds = userMatches.map(m => m._id);

    await Promise.all([
      matchIds.length > 0 ? Message.deleteMany({ matchId: { $in: matchIds } }) : Promise.resolve(),
      Match.deleteMany({ users: userId }),
      Swipe.deleteMany({ $or: [{ swiperId: userId }, { swipedOnId: userId }] }),
      Reel.deleteMany({ userId }),
      CrushhVote.deleteMany({ $or: [{ voter: userId }, { target: userId }] }),
      HangoutPing.deleteMany({ creator: userId }),
      BlindDateMatch.deleteMany({ users: userId }),
      Community.updateMany({ members: userId }, { $pull: { members: userId } }),
      User.updateMany({ blockedUsers: userId }, { $pull: { blockedUsers: userId } }),
    ]);

    const deleted = await User.findByIdAndDelete(userId);
    if (!deleted) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({ message: 'Account and associated data deleted successfully' });
  } catch (err) {
    console.error('Error deleting account:', err);
    res.status(500).json({ error: 'Server error deleting account' });
  }
};
