const User = require('../models/User');
const Report = require('../models/Report');
const WallPost = require('../models/WallPost');
const Post = require('../models/Post');
const Reel = require('../models/Reel');
const AdminAuditLog = require('../models/AdminAuditLog');

const logAction = async (action, targetType, targetId = '', details = '') => {
  try {
    await AdminAuditLog.create({
      action,
      targetType,
      targetId: String(targetId || ''),
      details: String(details || '').slice(0, 500),
    });
  } catch (err) {
    console.error('[ADMIN] Audit log error:', err.message);
  }
};

// GET /admin/overview
exports.getOverview = async (req, res) => {
  try {
    const [
      totalUsers,
      completedProfiles,
      suspendedUsers,
      pendingReports,
      totalReports,
      totalWallPosts,
      totalPosts,
      totalReels,
      byUniversity,
      byBranch,
    ] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ profileCompleted: true }),
      User.countDocuments({ isSuspended: true }),
      Report.countDocuments({ status: 'pending' }),
      Report.countDocuments({}),
      WallPost.countDocuments({}),
      Post.countDocuments({}),
      Reel.countDocuments({}),
      User.aggregate([
        { $group: { _id: '$university', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 12 },
      ]),
      User.aggregate([
        { $match: { branch: { $ne: '' } } },
        { $group: { _id: '$branch', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 12 },
      ]),
    ]);

    res.json({
      stats: {
        totalUsers,
        completedProfiles,
        suspendedUsers,
        pendingReports,
        totalReports,
        totalWallPosts,
        totalPosts,
        totalReels,
      },
      byUniversity: byUniversity.map((r) => ({ name: r._id || 'Unknown', count: r.count })),
      byBranch: byBranch.map((r) => ({ name: r._id || 'Unspecified', count: r.count })),
    });
  } catch (err) {
    console.error('[ADMIN] getOverview error:', err);
    res.status(500).json({ error: 'Failed to load admin overview' });
  }
};

// GET /admin/users?q=&university=&branch=&status=all|active|suspended&limit=50&skip=0
exports.listUsers = async (req, res) => {
  try {
    const { q = '', university = '', branch = '', status = 'all', limit = 50, skip = 0 } = req.query;
    const filter = {};

    const queryText = String(q).trim();
    if (queryText) {
      const rx = new RegExp(queryText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { firstName: rx },
        { lastName: rx },
        { nickname: rx },
        { email: rx },
        { enrollmentId: rx },
        { gangName: rx },
      ];
    }
    if (university && university !== 'all') {
      filter.university = String(university);
    }
    if (branch && branch !== 'all') {
      filter.branch = String(branch);
    }
    if (status === 'suspended') filter.isSuspended = true;
    else if (status === 'active') filter.isSuspended = { $ne: true };

    const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200);
    const safeSkip = Math.max(parseInt(skip, 10) || 0, 0);

    const [users, total] = await Promise.all([
      User.find(filter)
        .select(
          'firstName lastName nickname email university branch academicYear class enrollmentId gangName profileCompleted isSuspended suspendedReason suspendedAt createdAt followersCount followingCount'
        )
        .sort({ createdAt: -1 })
        .skip(safeSkip)
        .limit(safeLimit)
        .lean(),
      User.countDocuments(filter),
    ]);

    res.json({ users, total });
  } catch (err) {
    console.error('[ADMIN] listUsers error:', err);
    res.status(500).json({ error: 'Failed to load users' });
  }
};

// PATCH /admin/users/:id/status
exports.updateUserStatus = async (req, res) => {
  try {
    const { isSuspended, reason = '' } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.isSuspended = Boolean(isSuspended);
    user.suspendedReason = user.isSuspended ? String(reason).trim().slice(0, 240) : '';
    user.suspendedAt = user.isSuspended ? new Date() : null;
    await user.save();

    await logAction(
      user.isSuspended ? 'USER_SUSPENDED' : 'USER_RESTORED',
      'user',
      user._id,
      user.isSuspended
        ? `Suspended ${user.nickname} (${user.university})${user.suspendedReason ? `: ${user.suspendedReason}` : ''}`
        : `Restored ${user.nickname} (${user.university})`
    );

    res.json({
      message: user.isSuspended ? 'User suspended' : 'User restored',
      user: {
        _id: user._id,
        nickname: user.nickname,
        isSuspended: user.isSuspended,
        suspendedReason: user.suspendedReason,
        suspendedAt: user.suspendedAt,
      },
    });
  } catch (err) {
    console.error('[ADMIN] updateUserStatus error:', err);
    res.status(500).json({ error: 'Failed to update user status' });
  }
};

// GET /admin/reports?status=all|pending|reviewed|resolved
exports.listReports = async (req, res) => {
  try {
    const { status = 'all' } = req.query;
    const filter = {};
    if (['pending', 'reviewed', 'resolved'].includes(status)) {
      filter.status = status;
    }

    const reports = await Report.find(filter)
      .populate('reporterId', 'firstName lastName nickname university email')
      .populate('reportedUserId', 'firstName lastName nickname university email isSuspended')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.json({ reports });
  } catch (err) {
    console.error('[ADMIN] listReports error:', err);
    res.status(500).json({ error: 'Failed to load reports' });
  }
};

// PATCH /admin/reports/:id
exports.updateReportStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'reviewed', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    await logAction('REPORT_UPDATED', 'report', report._id, `Set status to ${status}`);
    res.json({ report });
  } catch (err) {
    console.error('[ADMIN] updateReportStatus error:', err);
    res.status(500).json({ error: 'Failed to update report' });
  }
};

// GET /admin/wall?limit=50&before=<ISO date>
exports.listWallPosts = async (req, res) => {
  try {
    const safeLimit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 200);
    const filter = {};
    if (req.query.before) {
      const d = new Date(String(req.query.before));
      if (!Number.isNaN(d.getTime())) {
        filter.createdAt = { $lt: d };
      }
    }
    const posts = await WallPost.find(filter)
      .sort({ createdAt: -1 })
      .limit(safeLimit + 1)
      .select('content category university isAnonymous hashtags likesCount comments createdAt')
      .lean();

    const hasMore = posts.length > safeLimit;
    const page = hasMore ? posts.slice(0, safeLimit) : posts;
    const nextCursor = hasMore ? page[page.length - 1]?.createdAt : null;

    res.json({ posts: page, hasMore, nextCursor });
  } catch (err) {
    console.error('[ADMIN] listWallPosts error:', err);
    res.status(500).json({ error: 'Failed to load Echo Wall posts' });
  }
};

// DELETE /admin/wall/:id
exports.deleteWallPost = async (req, res) => {
  try {
    const post = await WallPost.findByIdAndDelete(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Wall post not found' });
    }

    await logAction(
      'WALL_POST_DELETED',
      'wall_post',
      post._id,
      `Deleted Echo Wall post from ${post.university || 'Unknown'}`
    );

    res.json({ message: 'Wall post deleted' });
  } catch (err) {
    console.error('[ADMIN] deleteWallPost error:', err);
    res.status(500).json({ error: 'Failed to delete wall post' });
  }
};

// GET /admin/audit
exports.listAuditLogs = async (req, res) => {
  try {
    const logs = await AdminAuditLog.find({})
      .sort({ createdAt: -1 })
      .limit(60)
      .lean();
    res.json({ logs });
  } catch (err) {
    console.error('[ADMIN] listAuditLogs error:', err);
    res.status(500).json({ error: 'Failed to load audit logs' });
  }
};
