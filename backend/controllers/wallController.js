const WallPost = require('../models/WallPost');
const Report = require('../models/Report');
const SecurityService = require('../services/SecurityService');
const { extractMentions, dispatchMentionNotifications } = require('../utils/mentions');

const REACTION_KEYS = ['fire', 'clap', 'love', 'wow'];

const extractHashtags = (text = '') => {
  const matches = String(text).match(/#[a-zA-Z0-9_]{2,32}/g) || [];
  return [...new Set(matches.map((h) => h.toLowerCase()))];
};

const serializePost = (post, currentUser) => {
  const doc = post.toObject ? post.toObject() : post;
  const uid = currentUser._id.toString();
  const isOwner = doc.authorId?._id
    ? doc.authorId._id.toString() === uid
    : doc.authorId?.toString() === uid;
  const isSameCampus =
    String(doc.university || '').toLowerCase() ===
    String(currentUser.university || '').toLowerCase();

  const authorName = doc.isAnonymous
    ? 'Anonymous Student'
    : doc.authorId?.firstName
      ? `${doc.authorId.firstName}${doc.authorId.lastName ? ` ${doc.authorId.lastName}` : ''}`
      : 'Campus Student';

  const authorHandle = doc.isAnonymous ? null : doc.authorId?.nickname || null;

  const reactionCounts = {};
  const myReactions = [];
  REACTION_KEYS.forEach((key) => {
    const arr = doc.reactions?.[key] || [];
    reactionCounts[key] = arr.length;
    if (arr.some((id) => id.toString() === uid)) {
      myReactions.push(key);
    }
  });

  const viralScore =
    (doc.upvotes || 0) +
    (doc.hypes || 0) * 2 +
    (doc.comments || []).length * 1.5 +
    Object.values(reactionCounts).reduce((a, b) => a + b, 0);

  return {
    _id: doc._id,
    university: doc.university,
    isSameCampus,
    canInteractFull: isSameCampus,
    category: doc.category,
    content: doc.content,
    mentions: doc.mentions || [],
    hashtags: doc.hashtags || [],
    isAnonymous: !!doc.isAnonymous,
    authorName,
    authorHandle,
    isOwner,
    upvotes: doc.upvotes || 0,
    hasUpvoted: (doc.upvotedBy || []).some((id) => id.toString() === uid),
    hypes: doc.hypes || 0,
    hasHyped: (doc.hypedBy || []).some((id) => id.toString() === uid),
    reactions: reactionCounts,
    myReactions,
    viralScore,
    commentsCount: (doc.comments || []).length,
    comments: (doc.comments || []).map((c) => {
      const cName = c.isAnonymous
        ? 'Anonymous Student'
        : c.authorId?.firstName
          ? `${c.authorId.firstName}${c.authorId.lastName ? ` ${c.authorId.lastName}` : ''}`
          : 'Campus Student';
      return {
        _id: c._id,
        text: c.text,
        isAnonymous: !!c.isAnonymous,
        authorName: cName,
        hypes: c.hypes || 0,
        hasHyped: (c.hypedBy || []).some((id) => id.toString() === uid),
        createdAt: c.createdAt,
      };
    }),
    createdAt: doc.createdAt,
  };
};

// GET /wall?scope=my-campus|other-campuses|trending&campus=...&category=...&hashtag=...
exports.getWallPosts = async (req, res) => {
  try {
    const { scope = 'my-campus', campus, category, hashtag } = req.query;
    const query = { isHidden: false };

    if (campus && campus !== 'All') {
      query.university = campus;
    } else if (scope === 'my-campus') {
      query.university = req.user.university;
    } else if (scope === 'other-campuses') {
      query.university = { $ne: req.user.university };
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (hashtag) {
      const cleanTag = String(hashtag).startsWith('#')
        ? String(hashtag).toLowerCase()
        : `#${String(hashtag).toLowerCase()}`;
      query.hashtags = cleanTag;
    }

    const sortSpec =
      scope === 'trending'
        ? { hypes: -1, upvotes: -1, createdAt: -1 }
        : { createdAt: -1 };

    const posts = await WallPost.find(query)
      .populate('authorId', 'firstName lastName nickname')
      .populate('comments.authorId', 'firstName lastName nickname')
      .sort(sortSpec)
      .limit(80)
      .lean();

    res.json(posts.map((p) => serializePost(p, req.user)));
  } catch (err) {
    console.error('Error fetching wall posts:', err);
    res.status(500).json({ error: 'Server error loading campus wall' });
  }
};

// GET /wall/campuses — list campuses with posts
exports.getCampuses = async (req, res) => {
  try {
    const campuses = await WallPost.distinct('university', { isHidden: false });
    const myUni = req.user.university;
    const sorted = [...new Set([myUni, ...campuses])].filter(Boolean);
    res.json({
      myCampus: myUni,
      campuses: sorted,
    });
  } catch (err) {
    console.error('Error fetching campuses:', err);
    res.status(500).json({ error: 'Server error fetching campuses' });
  }
};

// GET /wall/hashtags — trending hashtags across walls
exports.getTrendingHashtags = async (req, res) => {
  try {
    const { scope = 'all' } = req.query;
    const match = { isHidden: false, hashtags: { $exists: true, $ne: [] } };
    if (scope === 'my-campus') {
      match.university = req.user.university;
    }

    const trending = await WallPost.aggregate([
      { $match: match },
      { $unwind: '$hashtags' },
      {
        $group: {
          _id: '$hashtags',
          count: { $sum: 1 },
          hypes: { $sum: { $ifNull: ['$hypes', 0] } },
        },
      },
      { $sort: { hypes: -1, count: -1 } },
      { $limit: 12 },
    ]);

    res.json(trending.map((t) => ({ tag: t._id, count: t.count, hypes: t.hypes })));
  } catch (err) {
    console.error('Error fetching hashtags:', err);
    res.status(500).json({ error: 'Server error fetching trending hashtags' });
  }
};

// POST /wall — strictly scoped to req.user.university
exports.createWallPost = async (req, res) => {
  try {
    const { content, category = 'Thought', isAnonymous = true, targetUniversity } = req.body;
    const trimmed = String(content || '').trim();

    if (
      targetUniversity &&
      String(targetUniversity).toLowerCase() !== String(req.user.university || '').toLowerCase()
    ) {
      return res.status(403).json({
        error: `You can only post on your own campus wall (${req.user.university}). You can view, react, and hype other campuses!`,
      });
    }

    if (trimmed.length < 3) {
      return res.status(400).json({ error: 'Please write at least 3 characters.' });
    }
    if (trimmed.length > 800) {
      return res.status(400).json({ error: 'Post cannot exceed 800 characters.' });
    }

    // Strict Anti-Abuse Defender (hard reject toxic / abusive content)
    if (SecurityService.isToxic(trimmed)) {
      return res.status(400).json({
        error:
          'Blocked by Flayra Anti-Abuse Defender. Please keep your campus wall respectful and free of harassment, profanity, or threats.',
      });
    }

    const validCategories = ['Thought', 'Thanks', 'Praise', 'Mention', 'Issue', 'Confession'];
    const safeCategory = validCategories.includes(category) ? category : 'Thought';
    const mentions = extractMentions(trimmed);
    const hashtags = extractHashtags(trimmed);

    const post = await WallPost.create({
      university: req.user.university,
      authorId: req.user._id,
      isAnonymous: !!isAnonymous,
      category: safeCategory,
      content: trimmed,
      mentions,
      hashtags,
    });

    await post.populate('authorId', 'firstName lastName nickname');

    // Notify any mentioned users (hides sender identity if isAnonymous)
    const io = req.app?.get ? req.app.get('io') : null;
    dispatchMentionNotifications({
      text: trimmed,
      sender: req.user,
      type: 'wall_mention',
      sourceId: post._id,
      isAnonymous: !!isAnonymous,
      io,
    });

    res.status(201).json(serializePost(post, req.user));
  } catch (err) {
    console.error('Error creating wall post:', err);
    res.status(500).json({ error: 'Server error creating wall post' });
  }
};

// POST /wall/:id/upvote (allowed for all campuses to hype/respect)
exports.toggleUpvote = async (req, res) => {
  try {
    const post = await WallPost.findById(req.params.id);
    if (!post || post.isHidden) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const uid = req.user._id.toString();
    const already = post.upvotedBy.some((id) => id.toString() === uid);

    if (already) {
      post.upvotedBy = post.upvotedBy.filter((id) => id.toString() !== uid);
    } else {
      post.upvotedBy.push(req.user._id);
    }
    post.upvotes = post.upvotedBy.length;
    await post.save();

    res.json({ upvotes: post.upvotes, hasUpvoted: !already });
  } catch (err) {
    console.error('Error toggling upvote:', err);
    res.status(500).json({ error: 'Server error updating respect count' });
  }
};

// POST /wall/:id/hype (Twitter-style viral boost/hype, allowed for all campuses)
exports.toggleHype = async (req, res) => {
  try {
    const post = await WallPost.findById(req.params.id);
    if (!post || post.isHidden) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const uid = req.user._id.toString();
    const already = (post.hypedBy || []).some((id) => id.toString() === uid);

    if (already) {
      post.hypedBy = post.hypedBy.filter((id) => id.toString() !== uid);
    } else {
      if (!post.hypedBy) post.hypedBy = [];
      post.hypedBy.push(req.user._id);
    }
    post.hypes = post.hypedBy.length;
    await post.save();

    res.json({ hypes: post.hypes, hasHyped: !already });
  } catch (err) {
    console.error('Error toggling hype:', err);
    res.status(500).json({ error: 'Server error updating hype count' });
  }
};

// POST /wall/:id/react — fire | clap | love | wow (allowed for all campuses)
exports.toggleReaction = async (req, res) => {
  try {
    const { reaction } = req.body;
    if (!REACTION_KEYS.includes(reaction)) {
      return res.status(400).json({ error: 'Invalid reaction type' });
    }

    const post = await WallPost.findById(req.params.id);
    if (!post || post.isHidden) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (!post.reactions) {
      post.reactions = { fire: [], clap: [], love: [], wow: [] };
    }
    const uid = req.user._id.toString();
    const list = post.reactions[reaction] || [];
    const already = list.some((id) => id.toString() === uid);

    post.reactions[reaction] = already
      ? list.filter((id) => id.toString() !== uid)
      : [...list, req.user._id];
    post.markModified('reactions');
    await post.save();

    const counts = {};
    const myReactions = [];
    REACTION_KEYS.forEach((key) => {
      const arr = post.reactions[key] || [];
      counts[key] = arr.length;
      if (arr.some((id) => id.toString() === uid)) myReactions.push(key);
    });

    res.json({ reactions: counts, myReactions });
  } catch (err) {
    console.error('Error toggling reaction:', err);
    res.status(500).json({ error: 'Server error updating reaction' });
  }
};

// POST /wall/:id/comment (respectful comments allowed; anti-abuse enforced)
exports.addComment = async (req, res) => {
  try {
    const { text, isAnonymous = true } = req.body;
    const trimmed = String(text || '').trim();

    if (!trimmed) {
      return res.status(400).json({ error: 'Comment cannot be empty.' });
    }
    if (trimmed.length > 400) {
      return res.status(400).json({ error: 'Comment cannot exceed 400 characters.' });
    }

    if (SecurityService.isToxic(trimmed)) {
      return res.status(400).json({
        error:
          'Comment blocked by Flayra Anti-Abuse Defender. Please stay kind and respectful.',
      });
    }

    const post = await WallPost.findById(req.params.id);
    if (!post || post.isHidden) {
      return res.status(404).json({ error: 'Post not found' });
    }

    post.comments.push({
      authorId: req.user._id,
      isAnonymous: !!isAnonymous,
      text: trimmed,
    });
    await post.save();
    await post.populate('comments.authorId', 'firstName lastName nickname');

    const latest = post.comments[post.comments.length - 1];
    const cName = latest.isAnonymous
      ? 'Anonymous Student'
      : latest.authorId?.firstName
        ? `${latest.authorId.firstName}${latest.authorId.lastName ? ` ${latest.authorId.lastName}` : ''}`
        : 'Campus Student';

    const io = req.app?.get ? req.app.get('io') : null;
    dispatchMentionNotifications({
      text: trimmed,
      sender: req.user,
      type: 'wall_comment_mention',
      sourceId: post._id,
      isAnonymous: !!isAnonymous,
      io,
    });

    res.status(201).json({
      _id: latest._id,
      text: latest.text,
      isAnonymous: !!latest.isAnonymous,
      authorName: cName,
      hypes: 0,
      hasHyped: false,
      createdAt: latest.createdAt,
    });
  } catch (err) {
    console.error('Error adding comment:', err);
    res.status(500).json({ error: 'Server error adding comment' });
  }
};

// POST /wall/:id/comments/:commentId/hype
exports.toggleCommentHype = async (req, res) => {
  try {
    const post = await WallPost.findById(req.params.id);
    if (!post || post.isHidden) {
      return res.status(404).json({ error: 'Post not found' });
    }
    const comment = post.comments.id(req.params.commentId);
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    const uid = req.user._id.toString();
    const already = (comment.hypedBy || []).some((id) => id.toString() === uid);
    if (already) {
      comment.hypedBy = comment.hypedBy.filter((id) => id.toString() !== uid);
    } else {
      if (!comment.hypedBy) comment.hypedBy = [];
      comment.hypedBy.push(req.user._id);
    }
    comment.hypes = comment.hypedBy.length;
    await post.save();

    res.json({ hypes: comment.hypes, hasHyped: !already });
  } catch (err) {
    console.error('Error hyping comment:', err);
    res.status(500).json({ error: 'Server error hyping comment' });
  }
};

// POST /wall/:id/report
exports.reportWallPost = async (req, res) => {
  try {
    const { reason = 'Inappropriate content' } = req.body;
    const post = await WallPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const uid = req.user._id.toString();
    if (!post.reportedBy.some((id) => id.toString() === uid)) {
      post.reportedBy.push(req.user._id);
      post.reportsCount = post.reportedBy.length;
      if (post.reportsCount >= 3) {
        post.isHidden = true;
      }
      await post.save();
    }

    await Report.create({
      reporterId: req.user._id,
      reportedUserId: post.authorId,
      reason: `[CampusWall:${post._id}] ${reason}`,
    });

    res.json({
      message: 'Report submitted. Thank you for keeping Flayra safe.',
      hidden: post.isHidden,
    });
  } catch (err) {
    console.error('Error reporting wall post:', err);
    res.status(500).json({ error: 'Server error reporting post' });
  }
};

// DELETE /wall/:id — only the author can delete their own wall post
exports.deleteWallPost = async (req, res) => {
  try {
    const post = await WallPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    if (post.authorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You can only delete your own posts.' });
    }
    await post.deleteOne();
    res.json({ message: 'Post deleted', _id: req.params.id });
  } catch (err) {
    console.error('Error deleting wall post:', err);
    res.status(500).json({ error: 'Server error deleting post' });
  }
};
