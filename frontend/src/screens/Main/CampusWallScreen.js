import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../../config/api';
import useAuthStore from '../../store/authStore';
import { useAppTheme } from '../../store/themeStore';
import { COLORS } from '../../theme/designSystem';
import FluidBackground from '../../components/ui/FluidBackground';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import RoyalBadge from '../../components/ui/RoyalBadge';
import MentionInput from '../../components/ui/MentionInput';

const CATEGORIES = [
  { id: 'All', label: 'All', icon: 'apps-outline' },
  { id: 'Thought', label: 'Thought', icon: 'bulb-outline' },
  { id: 'Thanks', label: 'Thanks', icon: 'heart-outline' },
  { id: 'Praise', label: 'Praise', icon: 'trophy-outline' },
  { id: 'Mention', label: 'Mention', icon: 'at-outline' },
  { id: 'Issue', label: 'Issue', icon: 'alert-circle-outline' },
  { id: 'Confession', label: 'Confession', icon: 'sparkles-outline' },
];

const SCOPES = [
  { id: 'my-campus', label: 'My Campus', icon: 'school-outline' },
  { id: 'other-campuses', label: 'Other Campuses', icon: 'globe-outline' },
  { id: 'trending', label: 'Trending', icon: 'flame-outline' },
];

const REACTIONS = [
  { key: 'fire', emoji: '🔥' },
  { key: 'clap', emoji: '👏' },
  { key: 'love', emoji: '❤️' },
  { key: 'wow', emoji: '🤯' },
];

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return 'just now';
  const diff = Math.max(0, Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000));
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
};

export default function CampusWallScreen({ navigation }) {
  const { user } = useAuthStore();
  const { colors, isDark } = useAppTheme();

  const [scope, setScope] = useState('my-campus');
  const [selectedCampus, setSelectedCampus] = useState('All');
  const [campuses, setCampuses] = useState([]);
  const [hashtags, setHashtags] = useState([]);
  const [selectedHashtag, setSelectedHashtag] = useState('');
  const [category, setCategory] = useState('All');

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Composer
  const [composerText, setComposerText] = useState('');
  const [composerCategory, setComposerCategory] = useState('Thought');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [posting, setPosting] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');

  // Comments
  const [expandedPostId, setExpandedPostId] = useState(null);
  const [commentInputs, setCommentInputs] = useState({});

  const myCampus = user?.university || 'Your Campus';
  const isViewingOtherCampus =
    scope === 'other-campuses' ||
    (selectedCampus !== 'All' &&
      selectedCampus.toLowerCase() !== myCampus.toLowerCase());

  const fetchMeta = useCallback(async () => {
    try {
      const [cRes, hRes] = await Promise.all([
        api.get('/wall/campuses').catch(() => ({ data: { campuses: [myCampus] } })),
        api.get('/wall/hashtags').catch(() => ({ data: [] })),
      ]);
      setCampuses(cRes.data?.campuses || [myCampus]);
      setHashtags(Array.isArray(hRes.data) ? hRes.data : []);
    } catch {
      // Ignore
    }
  }, [myCampus]);

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.set('scope', scope);
      if (selectedCampus && selectedCampus !== 'All') {
        params.set('campus', selectedCampus);
      }
      if (category && category !== 'All') {
        params.set('category', category);
      }
      if (selectedHashtag) {
        params.set('hashtag', selectedHashtag);
      }
      const res = await api.get(`/wall?${params.toString()}`);
      setPosts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error loading wall:', err);
    } finally {
      setLoading(false);
    }
  }, [scope, selectedCampus, category, selectedHashtag]);

  useEffect(() => {
    fetchMeta();
  }, [fetchMeta]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleCreatePost = async () => {
    setErrorBanner('');
    const trimmed = composerText.trim();
    if (trimmed.length < 3) {
      setErrorBanner('Please write at least 3 characters.');
      return;
    }

    setPosting(true);
    try {
      const res = await api.post('/wall', {
        content: trimmed,
        category: composerCategory,
        isAnonymous,
        targetUniversity: myCampus,
      });
      setPosts((prev) => [res.data, ...prev]);
      setComposerText('');
      fetchMeta();
    } catch (err) {
      const msg = err?.response?.data?.error || 'Could not publish post right now.';
      setErrorBanner(msg);
    } finally {
      setPosting(false);
    }
  };

  const handleToggleUpvote = async (postId) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p._id !== postId) return p;
        const next = !p.hasUpvoted;
        return { ...p, hasUpvoted: next, upvotes: Math.max(0, (p.upvotes || 0) + (next ? 1 : -1)) };
      })
    );
    try {
      const res = await api.post(`/wall/${postId}/upvote`);
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId ? { ...p, upvotes: res.data.upvotes, hasUpvoted: res.data.hasUpvoted } : p
        )
      );
    } catch {
      fetchPosts();
    }
  };

  const handleToggleHype = async (postId) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p._id !== postId) return p;
        const next = !p.hasHyped;
        return { ...p, hasHyped: next, hypes: Math.max(0, (p.hypes || 0) + (next ? 1 : -1)) };
      })
    );
    try {
      const res = await api.post(`/wall/${postId}/hype`);
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId ? { ...p, hypes: res.data.hypes, hasHyped: res.data.hasHyped } : p
        )
      );
    } catch {
      fetchPosts();
    }
  };

  const handleToggleReaction = async (postId, reaction) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p._id !== postId) return p;
        const active = (p.myReactions || []).includes(reaction);
        const myReactions = active
          ? p.myReactions.filter((r) => r !== reaction)
          : [...(p.myReactions || []), reaction];
        const reactions = {
          ...(p.reactions || {}),
          [reaction]: Math.max(0, ((p.reactions && p.reactions[reaction]) || 0) + (active ? -1 : 1)),
        };
        return { ...p, reactions, myReactions };
      })
    );
    try {
      const res = await api.post(`/wall/${postId}/react`, { reaction });
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? { ...p, reactions: res.data.reactions, myReactions: res.data.myReactions }
            : p
        )
      );
    } catch {
      fetchPosts();
    }
  };

  const handleAddComment = async (postId) => {
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;
    try {
      const res = await api.post(`/wall/${postId}/comment`, { text, isAnonymous });
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? { ...p, comments: [...(p.comments || []), res.data], commentsCount: (p.commentsCount || 0) + 1 }
            : p
        )
      );
      setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    } catch (err) {
      Alert.alert('Blocked', err?.response?.data?.error || 'Could not post comment.');
    }
  };

  const handleHypeComment = async (postId, commentId) => {
    try {
      const res = await api.post(`/wall/${postId}/comments/${commentId}/hype`);
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? {
                ...p,
                comments: (p.comments || []).map((c) =>
                  c._id === commentId ? { ...c, hypes: res.data.hypes, hasHyped: res.data.hasHyped } : c
                ),
              }
            : p
        )
      );
    } catch {
      // Ignore
    }
  };

  const handleReport = async (postId) => {
    try {
      const res = await api.post(`/wall/${postId}/report`, { reason: 'Abusive or inappropriate' });
      Alert.alert('Reported', res.data?.message || 'Report submitted.');
      if (res.data?.hidden) {
        setPosts((prev) => prev.filter((p) => p._id !== postId));
      }
    } catch {
      Alert.alert('Error', 'Could not submit report.');
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      setPosts((prev) => prev.filter((p) => p._id !== postId));
      await api.delete(`/wall/${postId}`);
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.error || 'Could not delete post.');
      fetchPosts();
    }
  };

  const goldText = isDark ? COLORS.goldLight : '#7A5C12';

  return (
    <FluidBackground variant="royal">
      <View style={styles.innerWrap}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[
              styles.backBtn,
              {
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
                borderColor: colors.glassBorder,
              },
            ]}
          >
            <Icon name="chevron-back" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.eyebrow, { color: goldText }]}>
              {isViewingOtherCampus ? 'CROSS-CAMPUS EXPLORE' : myCampus.toUpperCase()}
            </Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Echo Wall</Text>
          </View>
          <RoyalBadge title="ANTI-ABUSE ON" icon="shield-checkmark" variant="emerald" size="small" />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Scope Switcher: My Campus | Other Campuses | Trending */}
          <View style={styles.scopeRow}>
            {SCOPES.map((s) => {
              const active = scope === s.id;
              return (
                <TouchableOpacity
                  key={s.id}
                  onPress={() => {
                    setScope(s.id);
                    setSelectedCampus('All');
                  }}
                  style={[
                    styles.scopeTab,
                    {
                      backgroundColor: active
                        ? COLORS.gold
                        : isDark
                          ? 'rgba(255,255,255,0.06)'
                          : '#FFFFFF',
                      borderColor: active ? COLORS.gold : colors.glassBorder,
                    },
                  ]}
                >
                  <Icon
                    name={s.icon}
                    size={14}
                    color={active ? '#09090B' : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.scopeTabText,
                      { color: active ? '#09090B' : colors.textPrimary },
                    ]}
                  >
                    {s.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Other Campuses Selector */}
          {scope === 'other-campuses' && campuses.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              <TouchableOpacity
                onPress={() => setSelectedCampus('All')}
                style={[
                  styles.chip,
                  {
                    borderColor: selectedCampus === 'All' ? COLORS.gold : colors.glassBorder,
                    backgroundColor:
                      selectedCampus === 'All'
                        ? 'rgba(212,175,55,0.18)'
                        : isDark
                          ? 'rgba(255,255,255,0.04)'
                          : '#FFFFFF',
                  },
                ]}
              >
                <Text style={{ color: selectedCampus === 'All' ? goldText : colors.textSecondary, fontWeight: '700', fontSize: 12 }}>
                  All Other Campuses
                </Text>
              </TouchableOpacity>
              {campuses
                .filter((c) => c.toLowerCase() !== myCampus.toLowerCase())
                .map((c) => {
                  const active = selectedCampus === c;
                  return (
                    <TouchableOpacity
                      key={c}
                      onPress={() => setSelectedCampus(c)}
                      style={[
                        styles.chip,
                        {
                          borderColor: active ? COLORS.gold : colors.glassBorder,
                          backgroundColor: active
                            ? 'rgba(212,175,55,0.18)'
                            : isDark
                              ? 'rgba(255,255,255,0.04)'
                              : '#FFFFFF',
                        },
                      ]}
                    >
                      <Text style={{ color: active ? goldText : colors.textSecondary, fontWeight: '700', fontSize: 12 }}>
                        {c}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
            </ScrollView>
          )}

          {/* Trending Hashtags Bar (Twitter-style) */}
          {hashtags.length > 0 && (
            <View style={{ marginBottom: 14 }}>
              <Text style={[styles.sectionMini, { color: colors.textMuted }]}>
                TRENDING HASHTAGS
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {selectedHashtag ? (
                  <TouchableOpacity
                    onPress={() => setSelectedHashtag('')}
                    style={[styles.hashPill, { backgroundColor: COLORS.rose, borderColor: COLORS.rose }]}
                  >
                    <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '800' }}>
                      {selectedHashtag} ✕
                    </Text>
                  </TouchableOpacity>
                ) : null}
                {hashtags.map((h) => {
                  const active = selectedHashtag === h.tag;
                  return (
                    <TouchableOpacity
                      key={h.tag}
                      onPress={() => setSelectedHashtag(active ? '' : h.tag)}
                      style={[
                        styles.hashPill,
                        {
                          borderColor: active ? COLORS.gold : colors.goldBorder,
                          backgroundColor: active
                            ? 'rgba(212,175,55,0.22)'
                            : isDark
                              ? 'rgba(212,175,55,0.08)'
                              : '#FDF8E7',
                        },
                      ]}
                    >
                      <Text style={{ color: goldText, fontSize: 12, fontWeight: '800' }}>
                        {h.tag}
                      </Text>
                      <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '600' }}>
                        {h.count}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Composer (ONLY allowed on your own campus wall!) */}
          {isViewingOtherCampus ? (
            <AnimatedGlassCard variant="royal" style={styles.lockBanner}>
              <Icon name="lock-closed-outline" size={20} color={goldText} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={[styles.lockTitle, { color: colors.textPrimary }]}>
                  View & Hype Only Mode
                </Text>
                <Text style={[styles.lockSub, { color: colors.textSecondary }]}>
                  Only students from that campus can post on their wall. You can react, hype, and spread viral posts from anywhere!
                </Text>
              </View>
            </AnimatedGlassCard>
          ) : (
            <AnimatedGlassCard variant="royal" style={styles.composerCard}>
              <View style={styles.composerTop}>
                <Text style={[styles.composerTitle, { color: colors.textPrimary }]}>
                  Share on {myCampus} Wall
                </Text>
                <View style={styles.anonToggle}>
                  <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: '600' }}>
                    {isAnonymous ? 'Anonymous' : 'Named'}
                  </Text>
                  <Switch
                    value={isAnonymous}
                    onValueChange={setIsAnonymous}
                    trackColor={{ false: '#52525B', true: COLORS.gold }}
                    thumbColor="#FFFFFF"
                  />
                </View>
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                {CATEGORIES.filter((c) => c.id !== 'All').map((c) => {
                  const active = composerCategory === c.id;
                  return (
                    <TouchableOpacity
                      key={c.id}
                      onPress={() => setComposerCategory(c.id)}
                      style={[
                        styles.chip,
                        {
                          borderColor: active ? COLORS.gold : colors.glassBorder,
                          backgroundColor: active
                            ? 'rgba(212,175,55,0.2)'
                            : isDark
                              ? 'rgba(255,255,255,0.04)'
                              : '#F5F2E8',
                        },
                      ]}
                    >
                      <Icon name={c.icon} size={13} color={active ? goldText : colors.textSecondary} />
                      <Text style={{ color: active ? goldText : colors.textSecondary, fontSize: 12, fontWeight: '700' }}>
                        {c.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <MentionInput
                value={composerText}
                onChangeText={setComposerText}
                placeholder="Share a thought, thank someone, @mention friends, or start a #hashtag..."
                placeholderTextColor={colors.textMuted}
                multiline
                maxLength={800}
                style={[
                  styles.composerInput,
                  {
                    color: colors.textPrimary,
                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F8F5EC',
                    borderColor: colors.glassBorder,
                  },
                ]}
              />

              {errorBanner ? (
                <View style={styles.errorBox}>
                  <Icon name="shield-outline" size={16} color="#FCA5A5" />
                  <Text style={styles.errorText}>{errorBanner}</Text>
                </View>
              ) : null}

              <View style={styles.composerFooter}>
                <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                  {composerText.length}/800 • Supports @mentions & #hashtags
                </Text>
                <TouchableOpacity
                  onPress={handleCreatePost}
                  disabled={posting}
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={['#F5E298', '#D4AF37']}
                    style={styles.postBtn}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Icon name="send" size={14} color="#09090B" />
                    <Text style={styles.postBtnText}>{posting ? 'Posting...' : 'Post to Wall'}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </AnimatedGlassCard>
          )}

          {/* Category Filters */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
            {CATEGORIES.map((c) => {
              const active = category === c.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setCategory(c.id)}
                  style={[
                    styles.chip,
                    {
                      borderColor: active ? COLORS.gold : colors.glassBorder,
                      backgroundColor: active
                        ? 'rgba(212,175,55,0.18)'
                        : isDark
                          ? 'rgba(255,255,255,0.04)'
                          : '#FFFFFF',
                    },
                  ]}
                >
                  <Text style={{ color: active ? goldText : colors.textSecondary, fontSize: 12, fontWeight: '700' }}>
                    {c.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Feed */}
          {loading ? (
            <ActivityIndicator color={COLORS.gold} size="large" style={{ marginTop: 40 }} />
          ) : posts.length === 0 ? (
            <AnimatedGlassCard variant="royal" style={styles.emptyCard}>
              <Icon name="megaphone-outline" size={38} color={COLORS.gold} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No posts here yet</Text>
              <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                {isViewingOtherCampus
                  ? 'Other campuses have not posted yet. Check Trending or post on your own campus wall!'
                  : 'Be the first to spark a conversation on your campus wall with #hashtags!'}
              </Text>
            </AnimatedGlassCard>
          ) : (
            posts.map((post) => {
              const isExpanded = expandedPostId === post._id;
              return (
                <AnimatedGlassCard key={post._id} variant="royal" style={styles.postCard}>
                  {/* Post Header */}
                  <View style={styles.postHeader}>
                    <View style={styles.authorAvatar}>
                      <Text style={{ color: '#09090B', fontWeight: '900', fontSize: 14 }}>
                        {post.isAnonymous ? '?' : (post.authorName?.charAt(0) || 'S').toUpperCase()}
                      </Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <Text style={[styles.authorName, { color: colors.textPrimary }]}>
                          {post.authorName}
                        </Text>
                        {post.authorHandle ? (
                          <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                            @{post.authorHandle}
                          </Text>
                        ) : null}
                        <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                          • {formatTimeAgo(post.createdAt)}
                        </Text>
                      </View>
                      <Text style={[styles.campusTag, { color: goldText }]}>
                        {post.university}
                        {!post.isSameCampus ? ' • External Wall' : ''}
                      </Text>
                    </View>
                    <View style={[styles.catBadge, { borderColor: colors.goldBorder }]}>
                      <Text style={[styles.catBadgeText, { color: goldText }]}>{post.category}</Text>
                    </View>
                  </View>

                  {/* Body */}
                  <Text style={[styles.postBody, { color: colors.textPrimary }]}>{post.content}</Text>

                  {/* Mentions & Hashtags */}
                  {(post.mentions?.length > 0 || post.hashtags?.length > 0) && (
                    <View style={styles.tagRow}>
                      {(post.mentions || []).map((m) => (
                        <View key={m} style={styles.mentionPill}>
                          <Text style={{ color: COLORS.rose, fontSize: 11, fontWeight: '700' }}>{m}</Text>
                        </View>
                      ))}
                      {(post.hashtags || []).map((h) => (
                        <TouchableOpacity
                          key={h}
                          onPress={() => setSelectedHashtag(h)}
                          style={[styles.hashChipSmall, { borderColor: colors.goldBorder }]}
                        >
                          <Text style={{ color: goldText, fontSize: 11, fontWeight: '700' }}>{h}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  {/* Emoji Reactions Bar */}
                  <View style={styles.reactionRow}>
                    {REACTIONS.map((r) => {
                      const count = post.reactions?.[r.key] || 0;
                      const active = (post.myReactions || []).includes(r.key);
                      return (
                        <TouchableOpacity
                          key={r.key}
                          onPress={() => handleToggleReaction(post._id, r.key)}
                          style={[
                            styles.reactionBtn,
                            {
                              borderColor: active ? COLORS.gold : colors.glassBorder,
                              backgroundColor: active
                                ? 'rgba(212,175,55,0.2)'
                                : isDark
                                  ? 'rgba(255,255,255,0.04)'
                                  : '#F5F2E8',
                            },
                          ]}
                        >
                          <Text style={{ fontSize: 13 }}>{r.emoji}</Text>
                          {count > 0 ? (
                            <Text style={{ color: colors.textPrimary, fontSize: 11, fontWeight: '700' }}>
                              {count}
                            </Text>
                          ) : null}
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {/* Action Bar */}
                  <View style={[styles.actionBar, { borderTopColor: colors.glassBorder }]}>
                    <TouchableOpacity style={styles.actionItem} onPress={() => handleToggleUpvote(post._id)}>
                      <Icon
                        name={post.hasUpvoted ? 'arrow-up-circle' : 'arrow-up-circle-outline'}
                        size={18}
                        color={post.hasUpvoted ? COLORS.gold : colors.textSecondary}
                      />
                      <Text style={{ color: post.hasUpvoted ? goldText : colors.textSecondary, fontSize: 12, fontWeight: '700' }}>
                        Respect {post.upvotes || 0}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionItem} onPress={() => handleToggleHype(post._id)}>
                      <Icon
                        name={post.hasHyped ? 'flame' : 'flame-outline'}
                        size={18}
                        color={post.hasHyped ? COLORS.rose : colors.textSecondary}
                      />
                      <Text style={{ color: post.hasHyped ? COLORS.rose : colors.textSecondary, fontSize: 12, fontWeight: '700' }}>
                        Hype {post.hypes || 0}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.actionItem}
                      onPress={() => setExpandedPostId(isExpanded ? null : post._id)}
                    >
                      <Icon name="chatbubble-outline" size={16} color={colors.textSecondary} />
                      <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: '700' }}>
                        {post.commentsCount || 0}
                      </Text>
                    </TouchableOpacity>

                    {post.isOwner ? (
                      <TouchableOpacity style={styles.actionItem} onPress={() => handleDeletePost(post._id)}>
                        <Icon name="trash-outline" size={16} color="#F87171" />
                        <Text style={{ color: '#F87171', fontSize: 12, fontWeight: '700' }}>Delete</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity style={styles.actionItem} onPress={() => handleReport(post._id)}>
                        <Icon name="flag-outline" size={15} color={colors.textMuted} />
                      </TouchableOpacity>
                    )}
                  </View>

                  {/* Comments Drawer */}
                  {isExpanded && (
                    <View style={[styles.commentsWrap, { borderTopColor: colors.glassBorder }]}>
                      {(post.comments || []).map((c) => (
                        <View key={c._id} style={styles.commentRow}>
                          <View style={{ flex: 1 }}>
                            <Text style={{ color: goldText, fontSize: 11, fontWeight: '800' }}>
                              {c.authorName}
                            </Text>
                            <Text style={{ color: colors.textPrimary, fontSize: 13, marginTop: 2 }}>
                              {c.text}
                            </Text>
                          </View>
                          <TouchableOpacity
                            style={styles.commentHypeBtn}
                            onPress={() => handleHypeComment(post._id, c._id)}
                          >
                            <Icon
                              name={c.hasHyped ? 'flame' : 'flame-outline'}
                              size={14}
                              color={c.hasHyped ? COLORS.rose : colors.textMuted}
                            />
                            <Text style={{ color: c.hasHyped ? COLORS.rose : colors.textMuted, fontSize: 11, fontWeight: '700' }}>
                              {c.hypes || 0}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      ))}

                      <View style={styles.commentInputRow}>
                        <MentionInput
                          value={commentInputs[post._id] || ''}
                          onChangeText={(txt) =>
                            setCommentInputs((prev) => ({ ...prev, [post._id]: txt }))
                          }
                          placeholder="Add a respectful reply or @mention..."
                          placeholderTextColor={colors.textMuted}
                          dropdownPosition="above"
                          containerStyle={{ flex: 1 }}
                          style={[
                            styles.commentInput,
                            {
                              color: colors.textPrimary,
                              borderColor: colors.glassBorder,
                              backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F8F5EC',
                            },
                          ]}
                        />
                        <TouchableOpacity
                          onPress={() => handleAddComment(post._id)}
                          style={[styles.commentSendBtn, { backgroundColor: COLORS.gold }]}
                        >
                          <Icon name="send" size={14} color="#09090B" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </AnimatedGlassCard>
              );
            })
          )}
        </ScrollView>
      </View>
    </FluidBackground>
  );
}

const styles = StyleSheet.create({
  innerWrap: {
    flex: 1,
    width: '100%',
    ...Platform.select({ web: { maxWidth: 860, alignSelf: 'center' } }),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 54 : 24,
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.8 },
  title: { fontSize: 26, fontWeight: '900', letterSpacing: -0.3 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 100 },
  scopeRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  scopeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  scopeTabText: { fontSize: 12, fontWeight: '800' },
  sectionMini: { fontSize: 10, fontWeight: '800', letterSpacing: 1.4, marginBottom: 8 },
  hashPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 8,
  },
  lockBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 16,
  },
  lockTitle: { fontSize: 14, fontWeight: '800' },
  lockSub: { fontSize: 12, marginTop: 2, lineHeight: 17 },
  composerCard: { padding: 16, marginBottom: 16 },
  composerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  composerTitle: { fontSize: 15, fontWeight: '800' },
  anonToggle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 8,
  },
  composerInput: {
    minHeight: 84,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(239,68,68,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.45)',
  },
  errorText: { flex: 1, color: '#FCA5A5', fontSize: 12, fontWeight: '600' },
  composerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    flexWrap: 'wrap',
    gap: 8,
  },
  postBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
  },
  postBtnText: { color: '#09090B', fontWeight: '900', fontSize: 13 },
  emptyCard: { alignItems: 'center', padding: 36, marginTop: 12 },
  emptyTitle: { fontSize: 17, fontWeight: '800', marginTop: 12 },
  emptySub: { fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 19 },
  postCard: { padding: 16, marginBottom: 14 },
  postHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  authorAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorName: { fontSize: 14, fontWeight: '800' },
  campusTag: { fontSize: 11, fontWeight: '700', marginTop: 2 },
  catBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1 },
  catBadgeText: { fontSize: 10, fontWeight: '800' },
  postBody: { fontSize: 15, lineHeight: 22, marginBottom: 10 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  mentionPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(244,63,94,0.14)',
  },
  hashChipSmall: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  reactionRow: { flexDirection: 'row', gap: 8, marginBottom: 10, flexWrap: 'wrap' },
  reactionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 10,
  },
  actionItem: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 4 },
  commentsWrap: { marginTop: 10, borderTopWidth: 1, paddingTop: 10 },
  commentRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8, gap: 8 },
  commentHypeBtn: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 4 },
  commentInputRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
  commentInput: { flex: 1, height: 40, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, fontSize: 13 },
  commentSendBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
