import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image,
  Dimensions,
  Alert,
  Share,
  TextInput,
  Platform,
  Modal,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Icon from 'react-native-vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { MotiView, AnimatePresence } from 'moti';
import useAuthStore from '../../store/authStore';
import { useAppTheme } from '../../store/themeStore';
import { COLORS, SHADOWS, ANIMATION } from '../../theme/designSystem';
import {
  AURA_OPTIONS,
  INTENT_OPTIONS,
  MOOD_OPTIONS,
  STYLE_OPTIONS,
  THINKING_OPTIONS,
  PERSONALITY_OPTIONS,
  LIKES_OPTIONS,
  DISLIKES_OPTIONS,
  PLACE_OPTIONS,
  FOOD_OPTIONS,
  getSafePhotoUri,
} from '../../config/profileOptions';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import RoyalBadge from '../../components/ui/RoyalBadge';
import PhotoEditorModal from '../../components/ui/PhotoEditorModal';
import PermissionsModal from '../../components/ui/PermissionsModal';
import SelectDropdown from '../../components/ui/SelectDropdown';
import SoundService from '../../services/SoundService';
import ThemeToggle from '../../components/ui/ThemeToggle';
import LanguageToggle from '../../components/ui/LanguageToggle';
import api from '../../config/api';
import HapticService from '../../services/HapticService';

const { width } = Dimensions.get('window');

const formatUniversity = (uni = '') =>
  String(uni).replace(/\buniversity\s+university\b/gi, 'University').trim();

export default function ProfileScreen({ navigation }) {
  const { user, logout, updateUser, setPassword } = useAuthStore();
  const { colors, isDark } = useAppTheme();

  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditingVibe, setIsEditingVibe] = useState(false);
  const [tempAura, setTempAura] = useState(user?.auraType || 'Midnight Gold');
  const [tempIntent, setTempIntent] = useState(user?.romanticIntent || 'Campus Soulmate');
  const [rawPhotoUri, setRawPhotoUri] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [savingTraits, setSavingTraits] = useState(false);
  const [privacy, setPrivacy] = useState({
    profileVisibility: user?.privacySettings?.profileVisibility || (user?.isPrivateProfile ? 'followers' : 'public'),
    postsVisibility: user?.privacySettings?.postsVisibility || 'public',
  });
  const [savingPrivacy, setSavingPrivacy] = useState(false);
  const [connections, setConnections] = useState({ followers: [], following: [] });
  const [connectionTab, setConnectionTab] = useState('followers'); // 'followers' | 'following'
  const [myPosts, setMyPosts] = useState([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [permissionsOpen, setPermissionsOpen] = useState(false);
  const [openSettingSection, setOpenSettingSection] = useState(null); // null | 'account' | 'express' | 'privacy' | 'security' | 'appearance'

  const toggleSettingSection = (id) => {
    setOpenSettingSection((prev) => (prev === id ? null : id));
  };

  const INVITE_MESSAGES = [
    (name, url) => `${name} invited you to Flayra! Your campus has a secret society for real friends, anonymous Echo Wall hype & live hangouts. Join before your whole class does: ${url}`,
    (name, url) => `Stop missing out — ${name} wants you inside Flayra. Meet classmates, share Vibes & chat privately with your verified campus circle: ${url}`,
    (name, url) => `Hey! ${name} just sent you a private campus pass to Flayra. Find your class gang, drop thoughts anonymously & spark real connections: ${url}`,
    (name, url) => `Campus life hits different on Flayra. ${name} invited you to unlock Pulse, Echo Wall, Orbit hangouts & encrypted Whispers: ${url}`,
    (name, url) => `${name} saved you a spot on Flayra! One sleek app built exclusively for verified college students. Tap to claim your username: ${url}`,
  ];

  const handleInviteFriends = async () => {
    SoundService.playTap();
    const cleanFirst = String(user?.firstName || 'A classmate').trim().split(/\s+/)[0].slice(0, 24);
    const first = encodeURIComponent(cleanFirst);
    const handle = encodeURIComponent(String(cleanHandle || user?.nickname || 'student').trim().slice(0, 32));
    // Put link on its own line AFTER the message so browsers/WhatsApp never merge text into query params
    const inviteUrl = `https://flayra-app.onrender.com/welcome?ref=${handle}&name=${first}`;
    const picker = INVITE_MESSAGES[Math.floor(Math.random() * INVITE_MESSAGES.length)];
    const textOnly = picker(cleanFirst, '').replace(/:\s*$/, '').trim();
    const message = `${textOnly}\n\n${inviteUrl}`;
    try {
      await Share.share({
        title: 'Join me on Flayra',
        message,
      });
    } catch {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
        navigator.clipboard.writeText(message).catch(() => {});
        Alert.alert('Invite Copied', 'Paste your invite message on WhatsApp, Instagram, or Email!');
      }
    }
  };
  const [traits, setTraits] = useState({
    mood: user?.mood || '',
    style: Array.isArray(user?.style) ? user.style : [],
    thinkingWay: Array.isArray(user?.thinkingWay) ? user.thinkingWay : [],
    personality: Array.isArray(user?.personality) ? user.personality : [],
    likes: Array.isArray(user?.likes) ? user.likes : [],
    dislikes: Array.isArray(user?.dislikes) ? user.dislikes : [],
    favPlaces: Array.isArray(user?.favPlaces) ? user.favPlaces : [],
    favFood: Array.isArray(user?.favFood) ? user.favFood : [],
  });

  const safeAvatarUri = getSafePhotoUri(user?.profilePhotos);

  const handlePickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: Platform.OS !== 'web',
      aspect: [1, 1],
      quality: 0.9,
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      setRawPhotoUri(result.assets[0].uri);
      setEditorOpen(true);
    }
  };

  const handleSavePhoto = async (editedUri) => {
    setEditorOpen(false);
    try {
      const res = await api.put('/user/update', { profilePhotos: [editedUri] });
      if (res.data) updateUser(res.data);
      Alert.alert('Photo Updated', 'Your new profile photo is live across Flayra!');
    } catch {
      Alert.alert('Error', 'Could not save your photo. Please try again.');
    }
  };

  const handleSaveTraits = async () => {
    setSavingTraits(true);
    try {
      const res = await api.put('/user/update', traits);
      if (res.data) updateUser(res.data);
      Alert.alert('Saved', 'Your expression profile has been updated!');
    } catch {
      Alert.alert('Error', 'Could not save traits right now.');
    } finally {
      setSavingTraits(false);
    }
  };

  useEffect(() => {
    const loadProfileExtras = async () => {
      try {
        const [cRes, pRes] = await Promise.all([
          api.get('/user/connections').catch(() => ({ data: { followers: [], following: [] } })),
          api.get('/posts?scope=mine').catch(() => ({ data: [] })),
        ]);
        setConnections({
          followers: Array.isArray(cRes.data?.followers) ? cRes.data.followers : [],
          following: Array.isArray(cRes.data?.following) ? cRes.data.following : [],
        });
        setMyPosts(Array.isArray(pRes.data) ? pRes.data : []);
      } catch {
        // Ignore
      }
    };
    loadProfileExtras();
  }, []);

  const handleToggleFollowInProfile = async (targetUserId) => {
    try {
      const res = await api.post(`/user/${targetUserId}/follow`);
      setConnections((prev) => ({
        followers: prev.followers.map((u) =>
          u._id === targetUserId ? { ...u, isFollowing: res.data.isFollowing } : u
        ),
        following: res.data.isFollowing
          ? prev.following
          : prev.following.filter((u) => u._id !== targetUserId),
      }));
      if (updateUser) updateUser({ followingCount: res.data.myFollowingCount });
    } catch {
      // Ignore
    }
  };

  const handleUpdatePrivacy = async (key, value) => {
    const next = { ...privacy, [key]: value };
    setPrivacy(next);
    setSavingPrivacy(true);
    try {
      const res = await api.put('/user/privacy', next);
      if (updateUser) updateUser({ privacySettings: res.data.privacySettings, isPrivateProfile: res.data.isPrivateProfile });
    } catch {
      Alert.alert('Error', 'Could not update privacy settings.');
    } finally {
      setSavingPrivacy(false);
    }
  };

  const goldText = isDark ? COLORS.goldLight : '#6E520B';
  const surfaceCardBg = isDark ? 'rgba(22, 20, 26, 0.9)' : '#FFFFFF';
  const borderSubtle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(17,17,21,0.10)';

  useEffect(() => {
    const loadProfileAndAnalytics = async () => {
      try {
        const [profileRes, analyticsRes] = await Promise.allSettled([
          api.get('/user/profile'),
          api.get('/user/analytics'),
        ]);
        if (profileRes.status === 'fulfilled' && profileRes.value?.data) {
          updateUser(profileRes.value.data);
        }
        if (analyticsRes.status === 'fulfilled' && analyticsRes.value?.data) {
          setAnalytics(analyticsRes.value.data);
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    };
    loadProfileAndAnalytics();
  }, [updateUser]);

  const handleSaveVibe = async () => {
    try {
      HapticService.heavyImpact();
      SoundService.playTap();
      setLoading(true);
      const res = await api.put('/user/update', {
        auraType: tempAura,
        romanticIntent: tempIntent,
      });
      if (updateUser && res.data) updateUser(res.data);
      setIsEditingVibe(false);
      Alert.alert('Updated', 'Your Aura & Intent have been saved.');
    } catch (e) {
      console.error('Failed to update vibe:', e);
      Alert.alert('Error', 'Could not update your vibe right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleSavePassword = async () => {
    if (newPassword.length < 6) {
      Alert.alert('Too Short', 'Password must be at least 6 characters.');
      return;
    }
    setSavingPassword(true);
    const result = await setPassword(newPassword);
    setSavingPassword(false);
    if (result.success) {
      setNewPassword('');
      Alert.alert('Password Saved', 'You can now sign in with your password anytime.');
    } else {
      Alert.alert('Error', result.error || 'Could not save password.');
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your profile, matches, messages, reels, and votes. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Forever',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete('/user/account');
              logout();
            } catch {
              Alert.alert('Error', 'Could not delete account right now. Please try again.');
            }
          },
        },
      ]
    );
  };

  const userInitial = (user?.firstName || user?.nickname || 'F').charAt(0).toUpperCase();
  const cleanHandle = String(user?.nickname || user?.username || 'not_set')
    .replace(/^@+/, '')
    .replace(/@+/g, '.');

  return (
    <View style={[styles.fullScreenWrap, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={
          isDark
            ? ['#141118', '#0A0A0D', '#09090B']
            : ['#FAF8F3', '#F4EFE4', '#F7F6F2']
        }
        style={StyleSheet.absoluteFillObject}
      />

      <View style={styles.fullInnerWrap}>
        {/* Top Bar */}
        <View style={[styles.topBar, { borderBottomColor: borderSubtle }]}>
          <TouchableOpacity
            onPress={() => {
              SoundService.playTap();
              navigation.goBack();
            }}
            style={[
              styles.closeBtn,
              {
                backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#FFFFFF',
                borderColor: borderSubtle,
              },
            ]}
          >
            <Icon name="chevron-back" size={20} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={[styles.topBarTitle, { color: colors.textPrimary }]}>My Profile</Text>
          <TouchableOpacity
            onPress={() => {
              SoundService.playTap();
              setSettingsOpen(true);
            }}
            style={[
              styles.closeBtn,
              {
                backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#FFFFFF',
                borderColor: borderSubtle,
              },
            ]}
          >
            <Icon name="settings-outline" size={20} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Avatar + Identity */}
          <View style={styles.header}>
            <TouchableOpacity activeOpacity={0.85} onPress={handlePickPhoto} style={{ position: 'relative' }}>
              <View style={[styles.avatarRing, { borderColor: colors.gold }]}>
                {safeAvatarUri ? (
                  <Image source={{ uri: safeAvatarUri }} style={styles.avatarImage} />
                ) : (
                  <LinearGradient
                    colors={['#F5E298', '#B89228']}
                    style={styles.avatarFallback}
                  >
                    <Text style={styles.avatarInitial}>{userInitial}</Text>
                  </LinearGradient>
                )}
              </View>
              <View style={[styles.avatarEditBadge, { backgroundColor: colors.gold, borderColor: colors.background }]}>
                <Icon name="camera" size={14} color="#09090B" />
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={handlePickPhoto} style={{ marginTop: -4, marginBottom: 8 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: goldText }}>
                {safeAvatarUri ? 'Change Photo' : 'Add Profile Photo'}
              </Text>
            </TouchableOpacity>

            <Text style={[styles.name, { color: colors.textPrimary }]}>
              {user?.firstName} {user?.lastName}
            </Text>
            <Text style={[styles.handle, { color: goldText }]}>✦ {cleanHandle}</Text>
            {user?.university ? (
              <RoyalBadge
                title={formatUniversity(user.university)}
                icon="school-outline"
                variant="gold"
                size="small"
                style={{ marginTop: 10 }}
              />
            ) : null}
          </View>

          {/* Stats Row */}
          <View
            style={[
              styles.statsCard,
              { backgroundColor: surfaceCardBg, borderColor: colors.goldBorder },
            ]}
          >
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.textPrimary }]}>
                {user?.crushhVotes || 0}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>CRUSHH</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: borderSubtle }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.textPrimary }]}>
                {user?.blindDateCount || 0}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>BLIND DATES</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: borderSubtle }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.textPrimary }]}>
                {user?.mutualCount || 0}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>MUTUALS</Text>
            </View>
          </View>

          {/* Secret Crushh Enclave Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.crushhBtn, { borderColor: colors.goldBorder }]}
            onPress={() => {
              HapticService.mediumImpact();
              SoundService.playTap();
              navigation.navigate('MyCrushhList');
            }}
          >
            <LinearGradient
              colors={
                isDark
                  ? ['rgba(212,175,55,0.22)', 'rgba(255,42,94,0.16)']
                  : ['rgba(212,175,55,0.25)', 'rgba(255,42,94,0.10)']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
            <Icon name="lock-closed" size={18} color={isDark ? COLORS.gold : '#8C6A11'} />
            <Text style={[styles.crushhBtnText, { color: colors.textPrimary }]}>
              My Secret Crushh List
            </Text>
            <Icon name="chevron-forward" size={18} color={goldText} style={{ marginLeft: 'auto' }} />
          </TouchableOpacity>

          {/* Aura Vibe */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Personal Aura Vibe</Text>
            <TouchableOpacity
              onPress={() => {
                SoundService.playTap();
                setIsEditingVibe(!isEditingVibe);
              }}
              style={[
                styles.editVibeBtn,
                {
                  backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(17,17,21,0.06)',
                  borderColor: borderSubtle,
                },
              ]}
            >
              <Text style={[styles.editVibeText, { color: colors.textPrimary }]}>
                {isEditingVibe ? 'Cancel' : 'Edit Vibe'}
              </Text>
            </TouchableOpacity>
          </View>

          <AnimatePresence>
            {isEditingVibe ? (
              <MotiView
                key="edit"
                from={{ opacity: 0, translateY: -6 }}
                animate={{ opacity: 1, translateY: 0 }}
                exit={{ opacity: 0 }}
                transition={ANIMATION.timing.fast}
              >
                <AnimatedGlassCard variant="royal" style={styles.vibeCard}>
                  <Text style={[styles.editLabel, { color: colors.textMuted }]}>
                    SELECT YOUR AURA (your energy badge used for vibe matching)
                  </Text>
                  <View style={styles.editGrid}>
                    {AURA_OPTIONS.map((aura) => {
                      const active = tempAura === aura.id;
                      return (
                        <TouchableOpacity
                          key={aura.id}
                          style={[
                            styles.editTag,
                            {
                              borderColor: active ? aura.color : borderSubtle,
                              backgroundColor: active
                                ? `${aura.color}22`
                                : isDark
                                  ? 'rgba(255,255,255,0.04)'
                                  : '#F5F4F0',
                            },
                          ]}
                          onPress={() => {
                            HapticService.lightImpact();
                            SoundService.playTap();
                            setTempAura(aura.id);
                          }}
                        >
                          <Text
                            style={[
                              styles.editTagText,
                              { color: active ? (isDark ? '#FFFFFF' : '#111115') : colors.textSecondary },
                            ]}
                          >
                            ● {aura.id}
                          </Text>
                          <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 2 }}>
                            {aura.desc}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <Text style={[styles.editLabel, { color: colors.textMuted, marginTop: 12 }]}>
                    RELATIONSHIP INTENT
                  </Text>
                  <View style={styles.editGrid}>
                    {INTENT_OPTIONS.map((intent) => {
                      const active = tempIntent === intent;
                      return (
                        <TouchableOpacity
                          key={intent}
                          style={[
                            styles.editTag,
                            {
                              borderColor: active ? colors.primary : borderSubtle,
                              backgroundColor: active
                                ? 'rgba(255,42,94,0.14)'
                                : isDark
                                  ? 'rgba(255,255,255,0.04)'
                                  : '#F5F4F0',
                            },
                          ]}
                          onPress={() => {
                            HapticService.lightImpact();
                            SoundService.playTap();
                            setTempIntent(intent);
                          }}
                        >
                          <Text
                            style={[
                              styles.editTagText,
                              { color: active ? (isDark ? '#FFA0B4' : '#9F1239') : colors.textSecondary },
                            ]}
                          >
                            {intent}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <TouchableOpacity style={styles.saveVibeBtn} onPress={handleSaveVibe}>
                    <LinearGradient
                      colors={['#F5E298', '#D4AF37']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={StyleSheet.absoluteFill}
                    />
                    <Text style={styles.saveVibeText}>Save My Vibe</Text>
                  </TouchableOpacity>
                </AnimatedGlassCard>
              </MotiView>
            ) : (
              <MotiView key="view" from={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <AnimatedGlassCard variant="royal" style={styles.vibeCard}>
                  <View style={styles.vibeContainer}>
                    <View
                      style={[
                        styles.vibeTag,
                        { borderColor: COLORS.accentPurple, backgroundColor: 'rgba(139,92,246,0.12)' },
                      ]}
                    >
                      <Icon name="color-palette" size={13} color={COLORS.accentPurple} style={{ marginRight: 5 }} />
                      <Text style={[styles.vibeTagText, { color: isDark ? '#DDD6FE' : '#5B21B6' }]}>
                        {user?.auraType || 'Midnight Gold'}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.vibeTag,
                        { borderColor: COLORS.rose, backgroundColor: 'rgba(255,42,94,0.10)' },
                      ]}
                    >
                      <Icon name="heart-half" size={13} color={COLORS.rose} style={{ marginRight: 5 }} />
                      <Text style={[styles.vibeTagText, { color: isDark ? '#FDA4AF' : '#9F1239' }]}>
                        {user?.romanticIntent || 'Campus Soulmate'}
                      </Text>
                    </View>
                  </View>
                </AnimatedGlassCard>
              </MotiView>
            )}
          </AnimatePresence>

          {/* Connections (Followers / Following) — placed right above Vibes */}
          <View style={[styles.passwordCard, { backgroundColor: surfaceCardBg, borderColor: colors.goldBorder, marginBottom: 16 }]}>
            <Text style={[styles.passwordTitle, { color: colors.textPrimary }]}>
              Connections
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
              {[
                { id: 'followers', label: `Followers (${connections.followers.length})` },
                { id: 'following', label: `Following (${connections.following.length})` },
              ].map((tab) => {
                const active = connectionTab === tab.id;
                return (
                  <TouchableOpacity
                    key={tab.id}
                    onPress={() => setConnectionTab(tab.id)}
                    style={{
                      flex: 1,
                      paddingVertical: 9,
                      borderRadius: 12,
                      borderWidth: 1,
                      alignItems: 'center',
                      borderColor: active ? COLORS.gold : borderSubtle,
                      backgroundColor: active ? 'rgba(212,175,55,0.18)' : 'transparent',
                    }}
                  >
                    <Text style={{ color: active ? goldText : colors.textSecondary, fontWeight: '800', fontSize: 12 }}>
                      {tab.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {(connectionTab === 'followers' ? connections.followers : connections.following).length === 0 ? (
              <Text style={{ color: colors.textMuted, fontSize: 12, textAlign: 'center', paddingVertical: 10 }}>
                {connectionTab === 'followers'
                  ? 'No followers yet — search & connect with students on Pulse!'
                  : 'You are not following anyone yet — find friends on Pulse!'}
              </Text>
            ) : (
              (connectionTab === 'followers' ? connections.followers : connections.following).map((u) => {
                const pic = getSafePhotoUri(u.profilePhotos);
                const h = String(u.nickname || '').replace(/^@+/, '').replace(/@+/g, '.');
                return (
                  <View key={u._id} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: borderSubtle }}>
                    {pic ? (
                      <Image source={{ uri: pic }} style={{ width: 34, height: 34, borderRadius: 17 }} />
                    ) : (
                      <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.gold, alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: '#09090B', fontWeight: '900' }}>{(u.firstName?.charAt(0) || 'S').toUpperCase()}</Text>
                      </View>
                    )}
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 13 }}>
                        {u.firstName} {u.lastName}
                      </Text>
                      <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                        ✦ {h} • {u.university}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleToggleFollowInProfile(u._id)}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 5,
                        borderRadius: 999,
                        borderWidth: 1,
                        borderColor: COLORS.gold,
                        backgroundColor: u.isFollowing ? 'transparent' : COLORS.gold,
                      }}
                    >
                      <Text style={{ color: u.isFollowing ? goldText : '#09090B', fontSize: 11, fontWeight: '800' }}>
                        {u.isFollowing ? 'Following' : 'Follow'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </View>

          {/* Instagram-style Vibes Grid directly on Profile */}
          <View style={[styles.passwordCard, { backgroundColor: surfaceCardBg, borderColor: colors.goldBorder, marginBottom: 18 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Icon name="grid-outline" size={16} color={goldText} />
                <Text style={[styles.passwordTitle, { color: colors.textPrimary, marginBottom: 0 }]}>
                  Vibes ({myPosts.length})
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => navigation.navigate('PostsFeed')}
                style={{ paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, backgroundColor: COLORS.gold, flexDirection: 'row', alignItems: 'center', gap: 4 }}
              >
                <Icon name="add" size={14} color="#09090B" />
                <Text style={{ color: '#09090B', fontSize: 12, fontWeight: '900' }}>New Vibe</Text>
              </TouchableOpacity>
            </View>
            {myPosts.length === 0 ? (
              <TouchableOpacity
                onPress={() => navigation.navigate('PostsFeed')}
                style={{ alignItems: 'center', paddingVertical: 28, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.goldBorder }}
              >
                <Icon name="camera-outline" size={32} color={goldText} />
                <Text style={{ color: colors.textPrimary, fontSize: 14, fontWeight: '800', marginTop: 8 }}>
                  Share Your First Vibe
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2 }}>
                  Your photos and videos appear here in a clean gallery grid.
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {myPosts.map((p) => (
                  <TouchableOpacity
                    key={p._id}
                    activeOpacity={0.85}
                    onPress={() => navigation.navigate('PostsFeed')}
                    {...(Platform.OS === 'web' ? { className: 'flayra-card-hover' } : {})}
                    style={{ width: '32%', aspectRatio: 1, borderRadius: 12, overflow: 'hidden', backgroundColor: '#18181B', borderWidth: 1, borderColor: borderSubtle }}
                  >
                    <Image source={{ uri: p.mediaUrl }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

        </ScrollView>
      </View>

      {/* Dedicated Settings Sidebar Drawer (Privacy + Password + Appearance + Account) */}
      <Modal
        visible={settingsOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSettingsOpen(false)}
      >
        <View style={{ flex: 1, flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.58)' }}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setSettingsOpen(false)} />
          <MotiView
            from={{ translateX: 360 }}
            animate={{ translateX: 0 }}
            transition={{ type: 'timing', duration: 220 }}
            style={{
              width: Platform.OS === 'web' ? 380 : '86%',
              maxWidth: 400,
              height: '100%',
              backgroundColor: colors.background,
              borderLeftWidth: 1,
              borderLeftColor: colors.goldBorder,
              padding: 20,
              paddingTop: Platform.OS === 'ios' ? 54 : 24,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <Text style={{ color: colors.textPrimary, fontSize: 20, fontWeight: '900' }}>Settings</Text>
              <TouchableOpacity onPress={() => setSettingsOpen(false)} style={{ padding: 6 }}>
                <Icon name="close" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
              {/* Prominent Invite Friends Card */}
              <TouchableOpacity
                activeOpacity={0.88}
                onPress={handleInviteFriends}
                style={{
                  borderRadius: 16,
                  overflow: 'hidden',
                  marginBottom: 14,
                }}
              >
                <LinearGradient
                  colors={['#8B5CF6', '#EC4899', '#F43F5E']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{ flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 }}
                >
                  <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="share-social" size={20} color="#FFFFFF" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '900' }}>Invite Campus Friends</Text>
                    <Text style={{ color: 'rgba(255,255,255,0.86)', fontSize: 11, fontWeight: '600' }}>
                      Share via WhatsApp, Email & more
                    </Text>
                  </View>
                  <Icon name="chevron-forward" size={18} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>

              {/* Concise Collapsible Accordion Headers */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => toggleSettingSection('insights')}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 13,
                  paddingHorizontal: 14,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: openSettingSection === 'insights' ? '#8B5CF6' : borderSubtle,
                  backgroundColor: surfaceCardBg,
                  marginBottom: openSettingSection === 'insights' ? 8 : 10,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Icon name="trending-up-outline" size={18} color={goldText} />
                  <View>
                    <Text style={{ color: colors.textPrimary, fontSize: 14, fontWeight: '800' }}>Social Insights</Text>
                    <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                      {analytics?.socialTier || 'Seedling'} • {analytics?.stats?.discoveryRate || '85%'} Discovery Rate
                    </Text>
                  </View>
                </View>
                <Icon name={openSettingSection === 'insights' ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
              </TouchableOpacity>
              {openSettingSection === 'insights' && (
                <AnimatedGlassCard variant="royal" style={[styles.insightsCard, { marginBottom: 14 }]}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 13 }}>Tier Status</Text>
                    <RoyalBadge title={analytics?.socialTier || 'Seedling'} icon="trophy" variant="gold" size="small" />
                  </View>
                  {loading ? (
                    <ActivityIndicator color={colors.gold} style={{ marginVertical: 14 }} />
                  ) : (
                    <>
                      <View style={styles.insightRow}>
                        <View style={styles.insightItem}>
                          <Icon name="trending-up" size={20} color={COLORS.success} />
                          <Text style={[styles.insightValue, { color: colors.textPrimary }]}>
                            {analytics?.stats?.discoveryRate || '85%'}
                          </Text>
                          <Text style={[styles.insightLabel, { color: colors.textMuted }]}>Discovery Rate</Text>
                        </View>
                        <View style={[styles.insightVDivider, { backgroundColor: borderSubtle }]} />
                        <View style={styles.insightItem}>
                          <Icon name="shield-checkmark" size={20} color={COLORS.primary} />
                          <Text style={[styles.insightValue, { color: colors.textPrimary }]}>
                            {analytics?.stats?.matchQuality || 'High'}
                          </Text>
                          <Text style={[styles.insightLabel, { color: colors.textMuted }]}>Match Quality</Text>
                        </View>
                      </View>
                      {Array.isArray(analytics?.recommendations) && analytics.recommendations.length > 0 && (
                        <>
                          <View style={[styles.divider, { backgroundColor: borderSubtle }]} />
                          <Text style={[styles.recTitle, { color: colors.textPrimary }]}>Optimization Tips</Text>
                          {analytics.recommendations.map((rec, i) => (
                            <View key={i} style={styles.recItem}>
                              <Icon name="sparkles" size={14} color={COLORS.accentPurple} style={{ marginRight: 8 }} />
                              <Text style={[styles.recText, { color: colors.textSecondary }]}>{rec}</Text>
                            </View>
                          ))}
                        </>
                      )}
                    </>
                  )}
                </AnimatedGlassCard>
              )}

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => toggleSettingSection('account')}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 13,
                  paddingHorizontal: 14,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: openSettingSection === 'account' ? '#8B5CF6' : borderSubtle,
                  backgroundColor: surfaceCardBg,
                  marginBottom: openSettingSection === 'account' ? 8 : 10,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Icon name="person-outline" size={18} color={goldText} />
                  <View>
                    <Text style={{ color: colors.textPrimary, fontSize: 14, fontWeight: '800' }}>Account Details</Text>
                    <Text style={{ color: colors.textMuted, fontSize: 11 }}>✦ {cleanHandle}</Text>
                  </View>
                </View>
                <Icon name={openSettingSection === 'account' ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
              </TouchableOpacity>
              {openSettingSection === 'account' && (
              <View style={[styles.infoCard, { backgroundColor: surfaceCardBg, borderColor: borderSubtle, marginBottom: 14 }]}>
                <View style={styles.infoRow}>
                  <Icon name="sparkles-outline" size={18} color={goldText} style={{ marginRight: 10 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>HANDLE</Text>
                    <Text style={[styles.infoValue, { color: colors.textPrimary }]}>✦ {cleanHandle}</Text>
                  </View>
                </View>
                <View style={[styles.divider, { backgroundColor: borderSubtle, marginVertical: 10 }]} />
                <View style={styles.infoRow}>
                  <Icon name="mail-outline" size={18} color={goldText} style={{ marginRight: 10 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.infoLabel, { color: colors.textMuted }]}>EMAIL ADDRESS</Text>
                    <Text style={[styles.infoValue, { color: colors.textPrimary }]} numberOfLines={1}>
                      {user?.email}
                    </Text>
                  </View>
                </View>
              </View>
              )}

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => toggleSettingSection('express')}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 13,
                  paddingHorizontal: 14,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: openSettingSection === 'express' ? '#8B5CF6' : borderSubtle,
                  backgroundColor: surfaceCardBg,
                  marginBottom: openSettingSection === 'express' ? 8 : 10,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Icon name="color-palette-outline" size={18} color={goldText} />
                  <View>
                    <Text style={{ color: colors.textPrimary, fontSize: 14, fontWeight: '800' }}>Express Yourself</Text>
                    <Text style={{ color: colors.textMuted, fontSize: 11 }}>Mood, style, likes, food & vibe</Text>
                  </View>
                </View>
                <Icon name={openSettingSection === 'express' ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
              </TouchableOpacity>
              {openSettingSection === 'express' && (
              <AnimatedGlassCard variant="royal" style={[styles.vibeCard, { marginBottom: 14 }]}>
                <SelectDropdown
                  label="Current Mood"
                  icon="happy-outline"
                  placeholder="How are you feeling today?"
                  options={MOOD_OPTIONS}
                  value={traits.mood}
                  searchable={false}
                  onSelect={(v) => setTraits((prev) => ({ ...prev, mood: v }))}
                />
                <SelectDropdown
                  label="Your Style"
                  icon="shirt-outline"
                  placeholder="Pick your personal styles"
                  options={STYLE_OPTIONS}
                  value={traits.style}
                  multiple
                  maxSelect={4}
                  allowCustom
                  onSelect={(v) => setTraits((prev) => ({ ...prev, style: v }))}
                />
                <SelectDropdown
                  label="Way of Thinking"
                  icon="bulb-outline"
                  placeholder="How do you think?"
                  options={THINKING_OPTIONS}
                  value={traits.thinkingWay}
                  multiple
                  maxSelect={4}
                  onSelect={(v) => setTraits((prev) => ({ ...prev, thinkingWay: v }))}
                />
                <SelectDropdown
                  label="Personality & Actions"
                  icon="people-outline"
                  placeholder="How do friends describe you?"
                  options={PERSONALITY_OPTIONS}
                  value={traits.personality}
                  multiple
                  maxSelect={5}
                  onSelect={(v) => setTraits((prev) => ({ ...prev, personality: v }))}
                />
                <SelectDropdown
                  label="Things You Like"
                  icon="heart-outline"
                  placeholder="Pick what makes you smile"
                  options={LIKES_OPTIONS}
                  value={traits.likes}
                  multiple
                  maxSelect={6}
                  allowCustom
                  onSelect={(v) => setTraits((prev) => ({ ...prev, likes: v }))}
                />
                <SelectDropdown
                  label="Dislikes / Pet Peeves"
                  icon="close-circle-outline"
                  placeholder="What turns you off?"
                  options={DISLIKES_OPTIONS}
                  value={traits.dislikes}
                  multiple
                  maxSelect={5}
                  allowCustom
                  onSelect={(v) => setTraits((prev) => ({ ...prev, dislikes: v }))}
                />
                <SelectDropdown
                  label="Favourite Places"
                  icon="location-outline"
                  placeholder="Where do you love hanging out?"
                  options={PLACE_OPTIONS}
                  value={traits.favPlaces}
                  multiple
                  maxSelect={5}
                  allowCustom
                  onSelect={(v) => setTraits((prev) => ({ ...prev, favPlaces: v }))}
                />
                <SelectDropdown
                  label="Favourite Food"
                  icon="restaurant-outline"
                  placeholder="Pick your go-to cravings"
                  options={FOOD_OPTIONS}
                  value={traits.favFood}
                  multiple
                  maxSelect={5}
                  allowCustom
                  onSelect={(v) => setTraits((prev) => ({ ...prev, favFood: v }))}
                />
                <TouchableOpacity disabled={savingTraits} style={styles.saveVibeBtn} onPress={handleSaveTraits}>
                  <LinearGradient
                    colors={['#F5E298', '#D4AF37']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={StyleSheet.absoluteFill}
                  />
                  <Text style={styles.saveVibeText}>
                    {savingTraits ? 'Saving...' : 'Save Expression Profile'}
                  </Text>
                </TouchableOpacity>
              </AnimatedGlassCard>
              )}

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => toggleSettingSection('privacy')}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 13,
                  paddingHorizontal: 14,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: openSettingSection === 'privacy' ? '#8B5CF6' : borderSubtle,
                  backgroundColor: surfaceCardBg,
                  marginBottom: openSettingSection === 'privacy' ? 8 : 10,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Icon name="shield-checkmark-outline" size={18} color={goldText} />
                  <View>
                    <Text style={{ color: colors.textPrimary, fontSize: 14, fontWeight: '800' }}>Privacy Settings</Text>
                    <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                      Profile: {privacy.profileVisibility === 'followers' ? 'Followers' : 'Public'}
                    </Text>
                  </View>
                </View>
                <Icon name={openSettingSection === 'privacy' ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
              </TouchableOpacity>
              {openSettingSection === 'privacy' && (
              <View style={[styles.passwordCard, { backgroundColor: surfaceCardBg, borderColor: colors.goldBorder, marginBottom: 14 }]}>
                <Text style={{ color: colors.textSecondary, fontSize: 12, marginBottom: 10 }}>
                  Choose who can view your profile & posts ({savingPrivacy ? 'saving...' : 'auto-saved'}).
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '800', marginBottom: 6 }}>
                  PROFILE VISIBILITY
                </Text>
                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                  {[
                    { id: 'public', label: 'Public' },
                    { id: 'followers', label: 'Followers & Friends' },
                  ].map((opt) => (
                    <TouchableOpacity
                      key={opt.id}
                      onPress={() => handleUpdatePrivacy('profileVisibility', opt.id)}
                      style={{
                        flex: 1,
                        paddingVertical: 9,
                        borderRadius: 12,
                        borderWidth: 1,
                        alignItems: 'center',
                        borderColor: privacy.profileVisibility === opt.id ? COLORS.gold : borderSubtle,
                        backgroundColor: privacy.profileVisibility === opt.id ? 'rgba(212,175,55,0.18)' : 'transparent',
                      }}
                    >
                      <Text style={{ color: privacy.profileVisibility === opt.id ? goldText : colors.textSecondary, fontWeight: '700', fontSize: 11 }}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '800', marginBottom: 6 }}>
                  DEFAULT POSTS VISIBILITY
                </Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {[
                    { id: 'public', label: 'Public' },
                    { id: 'followers', label: 'Followers & Friends' },
                  ].map((opt) => (
                    <TouchableOpacity
                      key={opt.id}
                      onPress={() => handleUpdatePrivacy('postsVisibility', opt.id)}
                      style={{
                        flex: 1,
                        paddingVertical: 9,
                        borderRadius: 12,
                        borderWidth: 1,
                        alignItems: 'center',
                        borderColor: privacy.postsVisibility === opt.id ? COLORS.gold : borderSubtle,
                        backgroundColor: privacy.postsVisibility === opt.id ? 'rgba(212,175,55,0.18)' : 'transparent',
                      }}
                    >
                      <Text style={{ color: privacy.postsVisibility === opt.id ? goldText : colors.textSecondary, fontWeight: '700', fontSize: 11 }}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              )}

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => toggleSettingSection('security')}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 13,
                  paddingHorizontal: 14,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: openSettingSection === 'security' ? '#8B5CF6' : borderSubtle,
                  backgroundColor: surfaceCardBg,
                  marginBottom: openSettingSection === 'security' ? 8 : 10,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Icon name="lock-closed-outline" size={18} color={goldText} />
                  <View>
                    <Text style={{ color: colors.textPrimary, fontSize: 14, fontWeight: '800' }}>Security & Password</Text>
                    <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                      {user?.hasPassword ? 'Password set' : 'Set login password'}
                    </Text>
                  </View>
                </View>
                <Icon name={openSettingSection === 'security' ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
              </TouchableOpacity>
              {openSettingSection === 'security' && (
              <View style={[styles.passwordCard, { backgroundColor: surfaceCardBg, borderColor: colors.goldBorder, marginBottom: 14 }]}>
                <Text style={[styles.passwordTitle, { color: colors.textPrimary }]}>
                  {user?.hasPassword ? 'Update Login Password' : 'Create Login Password'}
                </Text>
                <Text style={[styles.passwordSub, { color: colors.textSecondary }]}>
                  Sign in instantly without waiting for an email OTP.
                </Text>
                <View style={styles.passwordRow}>
                  <TextInput
                    placeholder="Min 6 characters"
                    placeholderTextColor={colors.textMuted}
                    secureTextEntry
                    value={newPassword}
                    onChangeText={setNewPassword}
                    style={[
                      styles.passwordInput,
                      {
                        backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#F5F4F0',
                        borderColor: borderSubtle,
                        color: colors.textPrimary,
                      },
                    ]}
                  />
                  <TouchableOpacity
                    activeOpacity={0.85}
                    disabled={savingPassword}
                    style={[styles.passwordSaveBtn, { backgroundColor: colors.gold }]}
                    onPress={handleSavePassword}
                  >
                    <Text style={styles.passwordSaveText}>{savingPassword ? '...' : 'Save'}</Text>
                  </TouchableOpacity>
                </View>
              </View>
              )}

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => toggleSettingSection('appearance')}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 13,
                  paddingHorizontal: 14,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: openSettingSection === 'appearance' ? '#8B5CF6' : borderSubtle,
                  backgroundColor: surfaceCardBg,
                  marginBottom: openSettingSection === 'appearance' ? 10 : 18,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Icon name="contrast-outline" size={18} color={goldText} />
                  <View>
                    <Text style={{ color: colors.textPrimary, fontSize: 14, fontWeight: '800' }}>Appearance</Text>
                    <Text style={{ color: colors.textMuted, fontSize: 11 }}>Dark, System, or Light mode</Text>
                  </View>
                </View>
                <Icon name={openSettingSection === 'appearance' ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
              </TouchableOpacity>
              {openSettingSection === 'appearance' && (
              <View style={{ marginBottom: 18, gap: 10 }}>
                <ThemeToggle />
                <LanguageToggle />
              </View>
              )}

              <TouchableOpacity
                onPress={() => {
                  SoundService.playTap();
                  setPermissionsOpen(true);
                }}
                activeOpacity={0.8}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 12,
                  paddingHorizontal: 14,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: borderSubtle,
                  backgroundColor: surfaceCardBg,
                  marginBottom: 10,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Icon name="lock-closed-outline" size={18} color="#8B5CF6" />
                  <View>
                    <Text style={{ color: colors.textPrimary, fontSize: 14, fontWeight: '800' }}>
                      Permissions & Notifications
                    </Text>
                    <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                      Camera, mic, photos, location & push alerts
                    </Text>
                  </View>
                </View>
                <Icon name="chevron-forward" size={18} color={colors.textMuted} />
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.logoutButton,
                  {
                    backgroundColor: isDark ? 'rgba(244,63,94,0.12)' : 'rgba(225,29,72,0.08)',
                    borderColor: isDark ? 'rgba(244,63,94,0.3)' : 'rgba(225,29,72,0.25)',
                  },
                ]}
                onPress={() => {
                  SoundService.playTap();
                  setSettingsOpen(false);
                  logout();
                }}
              >
                <Icon name="log-out-outline" size={20} color={isDark ? '#FDA4AF' : '#BE123C'} style={{ marginRight: 8 }} />
                <Text style={[styles.logoutText, { color: isDark ? '#FDA4AF' : '#BE123C' }]}>Logout</Text>
              </TouchableOpacity>

              <View style={styles.legalRow}>
                <TouchableOpacity
                  onPress={() => {
                    setSettingsOpen(false);
                    navigation.navigate('Legal', { tab: 'privacy' });
                  }}
                >
                  <Text style={[styles.legalLink, { color: goldText }]}>Privacy Policy</Text>
                </TouchableOpacity>
                <Text style={{ color: colors.textMuted }}>•</Text>
                <TouchableOpacity
                  onPress={() => {
                    setSettingsOpen(false);
                    navigation.navigate('Legal', { tab: 'terms' });
                  }}
                >
                  <Text style={[styles.legalLink, { color: goldText }]}>Terms of Service</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity activeOpacity={0.7} style={styles.deleteAccountBtn} onPress={handleDeleteAccount}>
                <Icon name="trash-outline" size={15} color={colors.textMuted} style={{ marginRight: 6 }} />
                <Text style={[styles.deleteAccountText, { color: colors.textMuted }]}>Delete Account</Text>
              </TouchableOpacity>
            </ScrollView>
          </MotiView>
        </View>
      </Modal>

      <PhotoEditorModal
        visible={editorOpen}
        uri={rawPhotoUri || safeAvatarUri}
        onCancel={() => setEditorOpen(false)}
        onSave={handleSavePhoto}
      />

      <PermissionsModal
        visible={permissionsOpen}
        onClose={() => setPermissionsOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreenWrap: { flex: 1 },
  fullInnerWrap: {
    flex: 1,
    width: '100%',
    ...Platform.select({ web: { maxWidth: 920, alignSelf: 'center' } }),
  },
  modalOverlay: { flex: 1, flexDirection: 'row', backgroundColor: 'transparent' },
  closeArea: { flex: 1, height: '100%' },
  drawerContainer: {
    height: '100%',
    borderLeftWidth: 1,
    overflow: 'hidden',
    ...SHADOWS.royalCard,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'ios' ? 54 : 18,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: { fontSize: 16, fontWeight: '800', letterSpacing: 0.3 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 22 },
  header: { alignItems: 'center', marginBottom: 22 },
  avatarRing: {
    width: 102,
    height: 102,
    borderRadius: 51,
    padding: 3,
    borderWidth: 2,
    marginBottom: 12,
  },
  avatarImage: { width: '100%', height: '100%', borderRadius: 48 },
  avatarFallback: {
    width: '100%',
    height: '100%',
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: { fontSize: 40, fontWeight: '900', color: '#09090B' },
  avatarEditBadge: {
    position: 'absolute',
    bottom: 14,
    right: 2,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: 24, fontWeight: '900', marginBottom: 2 },
  handle: { fontSize: 14, fontWeight: '700' },
  statsCard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 14,
  },
  statItem: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 20, fontWeight: '900' },
  statLabel: { fontSize: 10, fontWeight: '800', marginTop: 3, letterSpacing: 0.8 },
  statDivider: { width: 1, height: 28 },
  crushhBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 22,
    overflow: 'hidden',
  },
  crushhBtnText: { fontSize: 15, fontWeight: '800', marginLeft: 10 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', letterSpacing: 0.3 },
  insightsCard: { padding: 18, borderRadius: 18, marginBottom: 20 },
  insightRow: { flexDirection: 'row', alignItems: 'center' },
  insightItem: { flex: 1, alignItems: 'center' },
  insightVDivider: { width: 1, height: 46 },
  insightValue: { fontSize: 18, fontWeight: '900', marginVertical: 4 },
  insightLabel: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6 },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 14 },
  recTitle: { fontSize: 13, fontWeight: '800', marginBottom: 8 },
  recItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  recText: { fontSize: 13, fontWeight: '500', flex: 1 },
  vibeCard: { padding: 16, borderRadius: 18, marginBottom: 20 },
  vibeContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  vibeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  vibeTagText: { fontWeight: '700', fontSize: 12 },
  editVibeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  editVibeText: { fontSize: 11, fontWeight: '700' },
  editLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1, marginBottom: 8 },
  editGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  editTag: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  editTagText: { fontSize: 12, fontWeight: '700' },
  saveVibeBtn: {
    marginTop: 12,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    overflow: 'hidden',
  },
  saveVibeText: { color: '#09090B', fontWeight: '900', fontSize: 14 },
  infoCard: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 18,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center' },
  infoLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1, marginBottom: 2 },
  infoValue: { fontSize: 14, fontWeight: '700' },
  passwordCard: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 18,
  },
  passwordTitle: { fontSize: 14, fontWeight: '800', marginBottom: 4 },
  passwordSub: { fontSize: 12, marginBottom: 12, lineHeight: 18 },
  passwordRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  passwordInput: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    fontSize: 14,
    ...Platform.select({ web: { outlineStyle: 'none', outlineWidth: 0 } }),
  },
  passwordSaveBtn: {
    paddingHorizontal: 20,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  passwordSaveText: { color: '#09090B', fontWeight: '800', fontSize: 13 },
  logoutButton: {
    height: 50,
    flexDirection: 'row',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    borderWidth: 1,
  },
  logoutText: { fontSize: 14, fontWeight: '800', letterSpacing: 0.6 },
  legalRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  legalLink: { fontSize: 12, fontWeight: '700' },
  deleteAccountBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
  },
  deleteAccountText: { fontSize: 12, fontWeight: '600', textDecorationLine: 'underline' },
});
