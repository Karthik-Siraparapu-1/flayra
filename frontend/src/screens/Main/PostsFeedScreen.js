import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Modal,
  Platform,
  ActivityIndicator,
  Alert,
  Share,
  Switch,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Icon from 'react-native-vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../../config/api';
import useAuthStore from '../../store/authStore';
import { useAppTheme } from '../../store/themeStore';
import { COLORS } from '../../theme/designSystem';
import { getSafePhotoUri } from '../../config/profileOptions';
import FluidBackground from '../../components/ui/FluidBackground';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import MentionInput from '../../components/ui/MentionInput';

const formatTimeAgo = (dateStr) => {
  if (!dateStr) return 'now';
  const diff = Math.max(0, Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000));
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
};

const webClass = (cls) => (Platform.OS === 'web' ? { className: cls } : {});
const QUICK_EMOJIS = ['🔥', '❤️', '✨', '😍', '👏', '🎉', '💯', '😂', '🙌', '🤩'];

export default function PostsFeedScreen({ navigation }) {
  const { user } = useAuthStore();
  const { colors, isDark } = useAppTheme();

  const [scope, setScope] = useState('explore'); // 'explore' | 'following' | 'mine'
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create Post Studio Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState('image');
  const [caption, setCaption] = useState('');
  const [locationTag, setLocationTag] = useState('');
  const [hideLikes, setHideLikes] = useState(false);
  const [turnOffComments, setTurnOffComments] = useState(false);
  const [showEmojiBar, setShowEmojiBar] = useState(false);
  const [visibility, setVisibility] = useState(user?.privacySettings?.postsVisibility || 'public');
  const [creating, setCreating] = useState(false);

  // Comments
  const [expandedPostId, setExpandedPostId] = useState(null);
  const [commentText, setCommentText] = useState({});

  const goldText = isDark ? COLORS.goldLight : '#7A5C12';

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get(`/posts?scope=${scope}`);
      setPosts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error loading posts:', err);
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const pickMediaFromDevice = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Please allow photo library access.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.75,
        base64: true,
      });
      if (!res.canceled && res.assets?.[0]) {
        const asset = res.assets[0];
        if (asset.base64) {
          setMediaUrl(`data:image/jpeg;base64,${asset.base64}`);
        } else {
          setMediaUrl(asset.uri);
        }
        setMediaType('image');
      }
    } catch {
      Alert.alert('Error', 'Could not pick media.');
    }
  };

  const handleCreatePost = async () => {
    if (!mediaUrl.trim()) {
      Alert.alert('Missing media', 'Choose a photo or paste a photo/video link.');
      return;
    }
    setCreating(true);
    try {
      const res = await api.post('/posts', {
        mediaUrl: mediaUrl.trim(),
        mediaType,
        caption: locationTag.trim() ? `${caption.trim()} 📍 ${locationTag.trim()}`.trim() : caption.trim(),
        visibility,
      });
      setPosts((prev) => [res.data, ...prev]);
      setMediaUrl('');
      setCaption('');
      setLocationTag('');
      setShowEmojiBar(false);
      setCreateOpen(false);
    } catch (err) {
      Alert.alert('Could not post', err?.response?.data?.error || 'Please try again.');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleFollow = async (targetUserId) => {
    try {
      const res = await api.post(`/user/${targetUserId}/follow`);
      setPosts((prev) =>
        prev.map((p) =>
          p.author?._id === targetUserId ? { ...p, isFollowing: res.data.isFollowing } : p
        )
      );
    } catch {
      // Ignore
    }
  };

  const handleLike = async (postId) => {
    try {
      const res = await api.post(`/posts/${postId}/like`);
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId ? { ...p, likesCount: res.data.likesCount, hasLiked: res.data.hasLiked } : p
        )
      );
    } catch {
      // Ignore
    }
  };

  const handleComment = async (postId) => {
    const text = (commentText[postId] || '').trim();
    if (!text) return;
    try {
      const res = await api.post(`/posts/${postId}/comment`, { text });
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? { ...p, comments: [...(p.comments || []), res.data], commentsCount: (p.commentsCount || 0) + 1 }
            : p
        )
      );
      setCommentText((prev) => ({ ...prev, [postId]: '' }));
    } catch (err) {
      Alert.alert('Blocked', err?.response?.data?.error || 'Could not comment.');
    }
  };

  const handleShare = async (post) => {
    try {
      await api.post(`/posts/${post._id}/share`);
      setPosts((prev) =>
        prev.map((p) => (p._id === post._id ? { ...p, shares: (p.shares || 0) + 1 } : p))
      );
      if (Platform.OS !== 'web') {
        await Share.share({ message: `${post.author?.firstName}: ${post.caption || 'Check this post on Flayra!'}` });
      }
    } catch {
      // Ignore
    }
  };

  const handleDeletePost = async (postId) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
    try {
      await api.delete(`/posts/${postId}`);
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.error || 'Could not delete post.');
      fetchPosts();
    }
  };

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
            <Text style={[styles.eyebrow, { color: goldText }]}>MOMENTS & MEDIA</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Vibes</Text>
          </View>
          <TouchableOpacity onPress={() => setCreateOpen(true)} activeOpacity={0.85}>
            <LinearGradient colors={['#F5E298', '#D4AF37']} style={styles.newPostBtn}>
              <Icon name="add" size={18} color="#09090B" />
              <Text style={styles.newPostText}>New Post</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Feed Tabs */}
          <View style={styles.tabsRow}>
            {[
              { id: 'explore', label: 'Explore' },
              { id: 'following', label: 'Following' },
              { id: 'mine', label: 'My Posts' },
            ].map((t) => {
              const active = scope === t.id;
              return (
                <TouchableOpacity
                  key={t.id}
                  onPress={() => setScope(t.id)}
                  style={[
                    styles.tabBtn,
                    {
                      backgroundColor: active ? COLORS.gold : isDark ? 'rgba(255,255,255,0.06)' : '#FFFFFF',
                      borderColor: active ? COLORS.gold : colors.glassBorder,
                    },
                  ]}
                >
                  <Text style={{ color: active ? '#09090B' : colors.textPrimary, fontWeight: '800', fontSize: 12 }}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {loading ? (
            <ActivityIndicator color={COLORS.gold} size="large" style={{ marginTop: 40 }} />
          ) : posts.length === 0 ? (
            <AnimatedGlassCard variant="royal" style={styles.emptyCard}>
              <Icon name="images-outline" size={40} color={COLORS.gold} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No posts yet</Text>
              <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                Share your photos or videos with your followers and friends!
              </Text>
            </AnimatedGlassCard>
          ) : (
            posts.map((post) => {
              const authorPhoto = getSafePhotoUri(post.author?.profilePhotos);
              const isExpanded = expandedPostId === post._id;
              return (
                <AnimatedGlassCard key={post._id} variant="royal" style={styles.postCard}>
                  <View style={styles.postHeader}>
                    {authorPhoto ? (
                      <Image source={{ uri: authorPhoto }} style={styles.smallAvatar} />
                    ) : (
                      <View style={[styles.smallAvatar, { backgroundColor: COLORS.gold, alignItems: 'center', justifyContent: 'center' }]}>
                        <Text style={{ color: '#09090B', fontWeight: '900' }}>
                          {(post.author?.firstName?.charAt(0) || 'S').toUpperCase()}
                        </Text>
                      </View>
                    )}
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 14 }}>
                        {post.author?.firstName} {post.author?.lastName}
                      </Text>
                      <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                        @{post.author?.nickname} • {formatTimeAgo(post.createdAt)} •{' '}
                        {post.visibility === 'followers' ? 'Followers Only' : 'Public'}
                      </Text>
                    </View>
                    {post.isOwner ? (
                      <TouchableOpacity
                        onPress={() => handleDeletePost(post._id)}
                        style={{ padding: 6 }}
                      >
                        <Icon name="trash-outline" size={18} color="#F87171" />
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        onPress={() => handleToggleFollow(post.author._id)}
                        style={[
                          styles.followBtn,
                          {
                            backgroundColor: post.isFollowing ? 'transparent' : COLORS.gold,
                            borderColor: COLORS.gold,
                          },
                        ]}
                      >
                        <Text style={{ color: post.isFollowing ? goldText : '#09090B', fontSize: 11, fontWeight: '800' }}>
                          {post.isFollowing ? 'Following' : 'Follow'}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {post.mediaType === 'video' ? (
                    <View style={[styles.videoPlaceholder, { borderColor: colors.glassBorder }]}>
                      <Icon name="play-circle" size={48} color={COLORS.gold} />
                      <Text style={{ color: '#FFFFFF', fontSize: 12, marginTop: 6 }} numberOfLines={1}>
                        {post.mediaUrl}
                      </Text>
                    </View>
                  ) : (
                    <Image source={{ uri: post.mediaUrl }} style={styles.postImage} resizeMode="cover" />
                  )}

                  {post.caption ? (
                    <Text style={[styles.caption, { color: colors.textPrimary }]}>{post.caption}</Text>
                  ) : null}

                  <View style={[styles.actionBar, { borderTopColor: colors.glassBorder }]}>
                    <TouchableOpacity style={styles.actionItem} onPress={() => handleLike(post._id)}>
                      <Icon
                        name={post.hasLiked ? 'heart' : 'heart-outline'}
                        size={20}
                        color={post.hasLiked ? COLORS.rose : colors.textSecondary}
                      />
                      <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: '700' }}>
                        {post.likesCount || 0}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.actionItem}
                      onPress={() => setExpandedPostId(isExpanded ? null : post._id)}
                    >
                      <Icon name="chatbubble-outline" size={18} color={colors.textSecondary} />
                      <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: '700' }}>
                        {post.commentsCount || 0}
                      </Text>
                    </TouchableOpacity>

                    <View style={styles.actionItem}>
                      <Icon name="eye-outline" size={18} color={colors.textMuted} />
                      <Text style={{ color: colors.textMuted, fontSize: 12, fontWeight: '600' }}>
                        {post.views || 0}
                      </Text>
                    </View>

                    <TouchableOpacity style={styles.actionItem} onPress={() => handleShare(post)}>
                      <Icon name="share-social-outline" size={18} color={colors.textSecondary} />
                      <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: '700' }}>
                        {post.shares || 0}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {isExpanded && (
                    <View style={[styles.commentsWrap, { borderTopColor: colors.glassBorder }]}>
                      {(post.comments || []).map((c) => (
                        <View key={c._id} style={{ marginBottom: 8 }}>
                          <Text style={{ color: goldText, fontSize: 11, fontWeight: '800' }}>
                            {c.authorName}
                          </Text>
                          <Text style={{ color: colors.textPrimary, fontSize: 13 }}>{c.text}</Text>
                        </View>
                      ))}
                      <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                        <MentionInput
                          value={commentText[post._id] || ''}
                          onChangeText={(txt) => setCommentText((p) => ({ ...p, [post._id]: txt }))}
                          placeholder="Write a comment or @mention..."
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
                          onPress={() => handleComment(post._id)}
                          style={[styles.sendBtn, { backgroundColor: COLORS.gold }]}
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

        {/* Sleek 2-Pane Create Vibe Studio Modal */}
        <Modal visible={createOpen} transparent animationType="fade" onRequestClose={() => setCreateOpen(false)}>
          <View style={styles.modalBackdrop}>
            <View
              {...webClass('flayra-fade-in')}
              style={[
                styles.studioCard,
                {
                  backgroundColor: isDark ? '#15141B' : '#FFFFFF',
                  borderColor: colors.goldBorder,
                },
              ]}
            >
              {/* Modal Top Bar */}
              <View style={[styles.studioTopBar, { borderBottomColor: colors.glassBorder }]}>
                <TouchableOpacity onPress={() => setCreateOpen(false)} style={{ padding: 4 }}>
                  <Icon name="close" size={22} color={colors.textSecondary} />
                </TouchableOpacity>
                <Text style={{ color: colors.textPrimary, fontSize: 16, fontWeight: '900' }}>
                  Create new Vibe
                </Text>
                <TouchableOpacity onPress={handleCreatePost} disabled={creating}>
                  <Text style={{ color: goldText, fontSize: 14, fontWeight: '900' }}>
                    {creating ? 'Sharing...' : 'Share'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.studioBody}>
                {/* Left Pane: Media Dropzone / Live Preview */}
                <View
                  style={[
                    styles.studioMediaPane,
                    {
                      backgroundColor: isDark ? '#0D0C11' : '#F6F3EA',
                      borderRightColor: colors.glassBorder,
                    },
                  ]}
                >
                  {mediaUrl ? (
                    <View style={{ width: '100%', height: '100%', position: 'relative' }}>
                      {mediaType === 'video' && Platform.OS === 'web' ? (
                        <video
                          src={mediaUrl}
                          controls
                          muted
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <Image
                          source={{ uri: mediaUrl }}
                          style={{ width: '100%', height: '100%' }}
                          resizeMode="cover"
                        />
                      )}
                      <TouchableOpacity
                        onPress={() => setMediaUrl('')}
                        style={styles.changeMediaPill}
                      >
                        <Icon name="refresh" size={14} color="#FFFFFF" />
                        <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>Change</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={{ alignItems: 'center', padding: 28 }}>
                      <View style={[styles.dropIconCircle, { borderColor: colors.goldBorder }]}>
                        <Icon name="images-outline" size={34} color={goldText} />
                      </View>
                      <Text style={{ color: colors.textPrimary, fontSize: 17, fontWeight: '800', marginTop: 12 }}>
                        Add a photo or video
                      </Text>
                      <Text style={{ color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: 4, marginBottom: 16 }}>
                        Choose from your device or paste a direct link
                      </Text>
                      <TouchableOpacity
                        onPress={pickMediaFromDevice}
                        {...webClass('flayra-btn-hover')}
                      >
                        <LinearGradient colors={['#F5E298', '#D4AF37']} style={styles.selectDeviceBtn}>
                          <Text style={{ color: '#09090B', fontWeight: '900', fontSize: 13 }}>
                            Select From Device
                          </Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>

                {/* Right Pane: Caption, Emoji, Location, Visibility & Options */}
                <ScrollView style={styles.studioMetaPane} showsVerticalScrollIndicator={false}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                    <View style={[styles.smallAvatar, { backgroundColor: COLORS.gold, alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: 16 }]}>
                      <Text style={{ color: '#09090B', fontWeight: '900', fontSize: 12 }}>
                        {(user?.firstName?.charAt(0) || 'F').toUpperCase()}
                      </Text>
                    </View>
                    <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 13, marginLeft: 10 }}>
                      ✦ {String(user?.nickname || user?.firstName || 'student').replace(/^@+/, '').replace(/@+/g, '.')}
                    </Text>
                  </View>

                  <MentionInput
                    value={caption}
                    onChangeText={setCaption}
                    placeholder="Add a caption, @mention friends, or add #hashtags..."
                    placeholderTextColor={colors.textMuted}
                    multiline
                    maxLength={1000}
                    style={[styles.studioCaption, { color: colors.textPrimary, borderColor: colors.glassBorder }]}
                  />

                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, marginBottom: 12 }}>
                    <TouchableOpacity
                      onPress={() => setShowEmojiBar((s) => !s)}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
                    >
                      <Icon name="happy-outline" size={18} color={goldText} />
                      <Text style={{ color: colors.textMuted, fontSize: 12, fontWeight: '600' }}>Emoji</Text>
                    </TouchableOpacity>
                    <Text style={{ color: colors.textMuted, fontSize: 11 }}>{caption.length}/1000</Text>
                  </View>

                  {showEmojiBar && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                      {QUICK_EMOJIS.map((em) => (
                        <TouchableOpacity
                          key={em}
                          onPress={() => setCaption((c) => `${c}${em}`)}
                          style={[styles.emojiBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#F5F2E8' }]}
                        >
                          <Text style={{ fontSize: 17 }}>{em}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  <View style={[styles.metaRow, { borderTopColor: colors.glassBorder }]}>
                    <Icon name="link-outline" size={16} color={colors.textMuted} />
                    <TextInput
                      value={mediaUrl}
                      onChangeText={setMediaUrl}
                      placeholder="Paste image / video URL..."
                      placeholderTextColor={colors.textMuted}
                      style={{ flex: 1, color: colors.textPrimary, fontSize: 13, marginLeft: 8 }}
                    />
                  </View>

                  <View style={[styles.metaRow, { borderTopColor: colors.glassBorder }]}>
                    <Icon name="location-outline" size={16} color={colors.textMuted} />
                    <TextInput
                      value={locationTag}
                      onChangeText={setLocationTag}
                      placeholder="Add location"
                      placeholderTextColor={colors.textMuted}
                      style={{ flex: 1, color: colors.textPrimary, fontSize: 13, marginLeft: 8 }}
                    />
                  </View>

                  <View style={{ flexDirection: 'row', gap: 8, marginVertical: 10 }}>
                    {['image', 'video'].map((t) => (
                      <TouchableOpacity
                        key={t}
                        onPress={() => setMediaType(t)}
                        style={[
                          styles.pill,
                          {
                            borderColor: mediaType === t ? COLORS.gold : colors.glassBorder,
                            backgroundColor: mediaType === t ? 'rgba(212,175,55,0.18)' : 'transparent',
                          },
                        ]}
                      >
                        <Text style={{ color: mediaType === t ? goldText : colors.textSecondary, fontWeight: '700', fontSize: 12 }}>
                          {t === 'image' ? 'Photo' : 'Video'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={{ color: colors.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginBottom: 6 }}>
                    WHO CAN SEE THIS?
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                    {[
                      { id: 'public', label: 'Public' },
                      { id: 'followers', label: 'Followers & Friends' },
                    ].map((v) => (
                      <TouchableOpacity
                        key={v.id}
                        onPress={() => setVisibility(v.id)}
                        style={[
                          styles.pill,
                          {
                            borderColor: visibility === v.id ? COLORS.gold : colors.glassBorder,
                            backgroundColor: visibility === v.id ? 'rgba(212,175,55,0.18)' : 'transparent',
                          },
                        ]}
                      >
                        <Text style={{ color: visibility === v.id ? goldText : colors.textSecondary, fontWeight: '700', fontSize: 11 }}>
                          {v.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <View style={[styles.toggleRow, { borderTopColor: colors.glassBorder }]}>
                    <Text style={{ color: colors.textPrimary, fontSize: 12, fontWeight: '600', flex: 1 }}>
                      Hide like counts
                    </Text>
                    <Switch value={hideLikes} onValueChange={setHideLikes} trackColor={{ false: '#52525B', true: COLORS.gold }} thumbColor="#FFF" />
                  </View>

                  <View style={[styles.toggleRow, { borderTopColor: colors.glassBorder }]}>
                    <Text style={{ color: colors.textPrimary, fontSize: 12, fontWeight: '600', flex: 1 }}>
                      Turn off commenting
                    </Text>
                    <Switch value={turnOffComments} onValueChange={setTurnOffComments} trackColor={{ false: '#52525B', true: COLORS.gold }} thumbColor="#FFF" />
                  </View>
                </ScrollView>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </FluidBackground>
  );
}

const styles = StyleSheet.create({
  innerWrap: {
    flex: 1,
    width: '100%',
    ...Platform.select({ web: { maxWidth: 820, alignSelf: 'center' } }),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 54 : 24,
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.8 },
  title: { fontSize: 26, fontWeight: '900', letterSpacing: -0.3 },
  newPostBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999 },
  newPostText: { color: '#09090B', fontWeight: '900', fontSize: 12 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 100 },
  searchCard: { padding: 12, marginBottom: 14 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 42, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12 },
  searchInput: { flex: 1, fontSize: 13 },
  userRow: { flexDirection: 'row', alignItems: 'center', paddingTop: 10, marginTop: 10, borderTopWidth: 1 },
  smallAvatar: { width: 38, height: 38, borderRadius: 19 },
  followBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  tabsRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  tabBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 14, borderWidth: 1 },
  emptyCard: { alignItems: 'center', padding: 36 },
  emptyTitle: { fontSize: 17, fontWeight: '800', marginTop: 10 },
  emptySub: { fontSize: 13, textAlign: 'center', marginTop: 4 },
  postCard: { padding: 14, marginBottom: 16 },
  postHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  postImage: { width: '100%', height: 340, borderRadius: 16, marginBottom: 10, backgroundColor: '#18181B' },
  videoPlaceholder: { width: '100%', height: 220, borderRadius: 16, borderWidth: 1, marginBottom: 10, backgroundColor: '#111115', alignItems: 'center', justifyContent: 'center', padding: 16 },
  caption: { fontSize: 14, lineHeight: 20, marginBottom: 10 },
  actionBar: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', borderTopWidth: 1, paddingTop: 10 },
  actionItem: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 4 },
  commentsWrap: { marginTop: 10, borderTopWidth: 1, paddingTop: 10 },
  commentInput: { flex: 1, height: 40, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, fontSize: 13 },
  sendBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  studioCard: { width: '100%', maxWidth: 820, borderRadius: 24, borderWidth: 1, overflow: 'hidden', maxHeight: '90%' },
  studioTopBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  studioBody: { flexDirection: Platform.OS === 'web' ? 'row' : 'column', flexWrap: 'wrap', minHeight: Platform.OS === 'web' ? 430 : undefined },
  studioMediaPane: { flex: 1.15, minWidth: 280, minHeight: 280, justifyContent: 'center', alignItems: 'center', borderRightWidth: Platform.OS === 'web' ? StyleSheet.hairlineWidth : 0 },
  studioMetaPane: { flex: 1, minWidth: 280, padding: 16, maxHeight: 460 },
  dropIconCircle: { width: 72, height: 72, borderRadius: 36, borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  selectDeviceBtn: { paddingHorizontal: 20, paddingVertical: 11, borderRadius: 12 },
  changeMediaPill: { position: 'absolute', top: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(0,0,0,0.68)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  studioCaption: { borderWidth: 1, borderRadius: 12, padding: 12, fontSize: 13, minHeight: 88, textAlignVertical: 'top' },
  emojiBtn: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  metaRow: { flexDirection: 'row', alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 10 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 10 },
  modalCard: { width: '100%', maxWidth: 460, borderRadius: 24, borderWidth: 1, padding: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  pickBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: 14, borderWidth: 1, marginBottom: 12 },
  modalInput: { borderWidth: 1, borderRadius: 12, padding: 12, fontSize: 13, marginBottom: 12 },
  pill: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  submitBtn: { alignItems: 'center', paddingVertical: 14, borderRadius: 14 },
});
