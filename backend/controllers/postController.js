const Post = require('../models/Post');
const User = require('../models/User');
const SecurityService = require('../services/SecurityService');
const { dispatchMentionNotifications } = require('../utils/mentions');

const extractHashtags = (text = '') => {
  const matches = String(text).match(/#[a-zA-Z0-9_]{2,32}/g) || [];
  return [...new Set(matches.map((h) => h.toLowerCase()))];
};

const serializePost = (post, currentUserId, followingSet) => {
  const doc = post.toObject ? post.toObject() : post;
  const uid = currentUserId.toString();
  const authorId = doc.authorId?._id ? doc.authorId._id.toString() : String(doc.authorId || '');
  const isOwner = authorId === uid;

  return {
    _id: doc._id,
    mediaUrl: doc.mediaUrl,
    mediaType: doc.mediaType || 'image',
    caption: doc.caption || '',
    hashtags: doc.hashtags || [],
    visibility: doc.visibility || 'public',
    author: {
      _id: authorId,
      firstName: doc.authorId?.firstName || 'Student',
      lastName: doc.authorId?.lastName || '',
      nickname: doc.authorId?.nickname || 'student',
      university: doc.authorId?.university || '',
      profilePhotos: doc.authorId?.profilePhotos || [],
    },
    isOwner,
    isFollowing: followingSet.has(authorId),
    likesCount: (doc.likes || []).length,
    hasLiked: (doc.likes || []).some((id) => id.toString() === uid),
    views: doc.views || 0,
    shares: doc.shares || 0,
    commentsCount: (doc.comments || []).length,
    comments: (doc.comments || []).map((c) => ({
      _id: c._id,
      text: c.text,
      authorName: c.authorId?.firstName
        ? `${c.authorId.firstName}${c.authorId.lastName ? ` ${c.authorId.lastName}` : ''}`
        : 'Student',
      authorHandle: c.authorId?.nickname || 'student',
      createdAt: c.createdAt,
    })),
    createdAt: doc.createdAt,
  };
};

// GET /posts?scope=explore|following|mine|user&userId=...&hashtag=...
exports.getPosts = async (req, res) => {
  try {
    const { scope = 'explore', userId, hashtag } = req.query;
    const me = await User.findById(req.user._id).select('following');
    const followingIds = (me?.following || []).map((id) => id.toString());
    const followingSet = new Set(followingIds);

    const query = {};
    if (scope === 'mine') {
      query.authorId = req.user._id;
    } else if (scope === 'user' && userId) {
      query.authorId = userId;
      if (userId !== req.user._id.toString() && !followingSet.has(userId)) {
        query.visibility = 'public';
      }
    } else if (scope === 'following') {
      query.authorId = { $in: [req.user._id, ...(me?.following || [])] };
    } else {
      // Explore: own posts + public posts + followers-only posts from users we follow
      query.$or = [
        { visibility: 'public' },
        { authorId: req.user._id },
        { authorId: { $in: me?.following || [] }, visibility: 'followers' },
      ];
    }

    if (hashtag) {
      const cleanTag = String(hashtag).startsWith('#')
        ? String(hashtag).toLowerCase()
        : `#${String(hashtag).toLowerCase()}`;
      query.hashtags = cleanTag;
    }

    const posts = await Post.find(query)
      .populate('authorId', 'firstName lastName nickname university profilePhotos privacySettings')
      .populate('comments.authorId', 'firstName lastName nickname')
      .sort({ createdAt: -1 })
      .limit(60);

    // Filter out posts from authors whose profile is set to followers-only if not following
    const visiblePosts = posts.filter((p) => {
      const aId = p.authorId?._id?.toString();
      if (!aId || aId === req.user._id.toString()) return true;
      const profileVis = p.authorId?.privacySettings?.profileVisibility || 'public';
      if (profileVis === 'followers' && !followingSet.has(aId)) return false;
      return true;
    });

    res.json(visiblePosts.map((p) => serializePost(p, req.user._id, followingSet)));
  } catch (err) {
    console.error('Error loading posts:', err);
    res.status(500).json({ error: 'Server error loading posts' });
  }
};

// POST /posts
exports.createPost = async (req, res) => {
  try {
    const { mediaUrl, mediaType = 'image', caption = '', visibility } = req.body;
    const cleanUrl = String(mediaUrl || '').trim();
    const cleanCaption = String(caption || '').trim();

    if (!cleanUrl) {
      return res.status(400).json({ error: 'Please select a photo or provide a media URL.' });
    }
    if (cleanUrl.startsWith('blob:')) {
      return res.status(400).json({ error: 'Temporary local blob URLs are not supported. Please re-upload your image.' });
    }
    if (cleanCaption && SecurityService.isToxic(cleanCaption)) {
      return res.status(400).json({
        error: 'Caption blocked by Flayra Anti-Abuse Defender. Please keep it respectful.',
      });
    }

    const defaultVis = req.user.privacySettings?.postsVisibility || 'public';
    const safeVisibility = ['public', 'followers'].includes(visibility) ? visibility : defaultVis;
    const safeMediaType = mediaType === 'video' ? 'video' : 'image';

    const post = await Post.create({
      authorId: req.user._id,
      mediaUrl: cleanUrl,
      mediaType: safeMediaType,
      caption: cleanCaption,
      hashtags: extractHashtags(cleanCaption),
      visibility: safeVisibility,
    });

    await post.populate('authorId', 'firstName lastName nickname university profilePhotos');
    if (cleanCaption) {
      const io = req.app?.get ? req.app.get('io') : null;
      dispatchMentionNotifications({
        text: cleanCaption,
        sender: req.user,
        type: 'post_mention',
        sourceId: post._id,
        isAnonymous: false,
        io,
      });
    }
    res.status(201).json(serializePost(post, req.user._id, new Set()));
  } catch (err) {
    console.error('Error creating post:', err);
    res.status(500).json({ error: 'Server error creating post' });
  }
};

// POST /posts/:id/like
exports.toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const uid = req.user._id.toString();
    const already = (post.likes || []).some((id) => id.toString() === uid);
    post.likes = already
      ? post.likes.filter((id) => id.toString() !== uid)
      : [...(post.likes || []), req.user._id];
    await post.save();

    res.json({ likesCount: post.likes.length, hasLiked: !already });
  } catch (err) {
    console.error('Error toggling post like:', err);
    res.status(500).json({ error: 'Server error updating like' });
  }
};

// POST /posts/:id/comment
exports.addComment = async (req, res) => {
  try {
    const trimmed = String(req.body?.text || '').trim();
    if (!trimmed) return res.status(400).json({ error: 'Comment cannot be empty.' });
    if (SecurityService.isToxic(trimmed)) {
      return res.status(400).json({ error: 'Comment blocked by Flayra Anti-Abuse Defender.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    post.comments.push({ authorId: req.user._id, text: trimmed });
    await post.save();
    await post.populate('comments.authorId', 'firstName lastName nickname');

    const latest = post.comments[post.comments.length - 1];
    const io = req.app?.get ? req.app.get('io') : null;
    dispatchMentionNotifications({
      text: trimmed,
      sender: req.user,
      type: 'post_mention',
      sourceId: post._id,
      isAnonymous: false,
      io,
    });
    res.status(201).json({
      _id: latest._id,
      text: latest.text,
      authorName: latest.authorId?.firstName
        ? `${latest.authorId.firstName}${latest.authorId.lastName ? ` ${latest.authorId.lastName}` : ''}`
        : 'Student',
      authorHandle: latest.authorId?.nickname || 'student',
      createdAt: latest.createdAt,
    });
  } catch (err) {
    console.error('Error adding post comment:', err);
    res.status(500).json({ error: 'Server error adding comment' });
  }
};

// POST /posts/:id/view
exports.recordView = async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json({ views: post.views });
  } catch (err) {
    console.error('Error recording view:', err);
    res.status(500).json({ error: 'Server error recording view' });
  }
};

// POST /posts/:id/share
exports.recordShare = async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $inc: { shares: 1 } },
      { new: true }
    );
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json({ shares: post.shares });
  } catch (err) {
    console.error('Error recording share:', err);
    res.status(500).json({ error: 'Server error recording share' });
  }
};

// DELETE /posts/:id
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.authorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You can only delete your own posts' });
    }
    await post.deleteOne();
    res.json({ message: 'Post deleted' });
  } catch (err) {
    console.error('Error deleting post:', err);
    res.status(500).json({ error: 'Server error deleting post' });
  }
};
