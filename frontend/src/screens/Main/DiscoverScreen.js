// Flayra Discover Screen - Premium Social Discovery
import React, { useEffect, useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  Dimensions, 
  Alert, 
  TouchableOpacity,
  Pressable,
  Platform,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Modal,
  useWindowDimensions
} from 'react-native';
import Swiper from 'react-native-deck-swiper';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView } from 'moti';
import api from '../../config/api';
import useAuthStore from '../../store/authStore';
import { useAppTheme } from '../../store/themeStore';
import { DEFAULT_AVATAR } from '../../config/constants';
import { getSafePhotoUri } from '../../config/profileOptions';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, SPACING, SIZES, TYPOGRAPHY, SHADOWS, ANIMATION } from '../../theme/designSystem';
import FluidBackground from '../../components/ui/FluidBackground';
import PageTransition from '../../components/ui/PageTransition';
import ShimmerSkeleton from '../../components/ui/ShimmerSkeleton';
import FlameMatchOverlay from '../../components/ui/FlameMatchOverlay';
import NotificationsModal from '../../components/ui/NotificationsModal';
import SelectDropdown from '../../components/ui/SelectDropdown';
import SoundService from '../../services/SoundService';
import HapticService from '../../services/HapticService';
import RoyalBadge from '../../components/ui/RoyalBadge';
import ConfettiOverlay from '../../components/ui/ConfettiOverlay';

const { width, height } = Dimensions.get('window');
const webClass = (cls) => (Platform.OS === 'web' ? { className: cls } : {});

// Helper for glass tags
const GlassBadge = ({ children, style, color = 'rgba(255,255,255,0.06)' }) => (
  <View style={[
    {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: SIZES.radiusMedium,
      backgroundColor: color,
      borderWidth: 1,
      borderColor: COLORS.glassBorder,
    },
    style
  ]}>
    {children}
  </View>
);

export default function DiscoverScreen({ navigation }) {
  const { user } = useAuthStore();
  const { colors, isDark } = useAppTheme();
  const { width: winWidth } = useWindowDimensions();
  const showRightRail = Platform.OS === 'web' && winWidth >= 1080;
  const goldText = isDark ? COLORS.goldLight : '#7A5C12';
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matchedUser, setMatchedUser] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [midnightMode, setMidnightMode] = useState(false);
  const [refreshNote, setRefreshNote] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [searchFilters, setSearchFilters] = useState({
    university: '',
    place: '',
    branch: '',
    className: '',
    academicYear: '',
  });
  const [facets, setFacets] = useState({
    myUniversity: '',
    universities: [],
    branches: [],
    classes: [],
    years: [],
    places: [],
  });
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const swiperRef = useRef(null);

  useEffect(() => {
    fetchProfiles(false);
    api.get('/notifications')
      .then((res) => setUnreadCount(res.data?.unreadCount || 0))
      .catch(() => {});
    api.get('/user/search/facets')
      .then((res) => {
        if (res.data) setFacets(res.data);
      })
      .catch(() => {});
    api.get('/user/search')
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data.filter((u) => !u.isMe).slice(0, 5) : [];
        setSuggestedUsers(list);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    const hasFilter = Object.values(searchFilters).some((v) => v && v.trim());
    if (!q && !hasFilter) {
      setSearchResults([]);
      return;
    }
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const params = new URLSearchParams();
        if (q) params.set('q', q);
        if (searchFilters.university.trim()) params.set('university', searchFilters.university.trim());
        if (searchFilters.place.trim()) params.set('place', searchFilters.place.trim());
        if (searchFilters.branch.trim()) params.set('branch', searchFilters.branch.trim());
        if (searchFilters.className.trim()) params.set('className', searchFilters.className.trim());
        if (searchFilters.academicYear.trim()) params.set('academicYear', searchFilters.academicYear.trim());
        const res = await api.get(`/user/search?${params.toString()}`);
        setSearchResults(Array.isArray(res.data) ? res.data : []);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 240);
    return () => clearTimeout(t);
  }, [searchQuery, searchFilters]);

  const handleToggleFollow = async (targetUserId) => {
    try {
      const res = await api.post(`/user/${targetUserId}/follow`);
      setSearchResults((prev) =>
        prev.map((u) =>
          u._id === targetUserId
            ? { ...u, isFollowing: res.data.isFollowing, followersCount: res.data.followersCount }
            : u
        )
      );
    } catch {
      // Ignore
    }
  };

  const fetchProfiles = async (isLateNight = false, isManualRefresh = false) => {
    try {
      setLoading(true);
      setRefreshNote('');
      setMidnightMode(isLateNight);
      const endpoint = isLateNight ? '/users?intent=Late+Night+Vibes' : '/users';
      const response = await api.get(endpoint);
      const filtered = (Array.isArray(response.data) ? response.data : []).filter(
        p => p._id !== (user?.id || user?._id)
      );
      setProfiles(filtered);
      setCurrentIndex(0);
      if (isManualRefresh && filtered.length === 0) {
        setRefreshNote('No new students available right now — you are all caught up!');
      }
    } catch (e) {
      console.error("Error fetching profiles:", e);
      Alert.alert("Error", "Could not load profiles");
    } finally {
      setLoading(false);
    }
  };

  const handleCrushhVote = async () => {
    if (currentIndex >= profiles.length) return;
    const targetUser = profiles[currentIndex];
    
    HapticService.heavyImpact();
    SoundService.playCrushh();

    try {
      await api.post('/crushh/vote', { targetId: targetUser._id });
      HapticService.success();
      Alert.alert("Secret Crushh Bestowed 👑", `You anointed ${targetUser.firstName} with your Royal Crushh!`);
      swiperRef.current.swipeRight(); 
    } catch (e) {
      HapticService.error();
      Alert.alert("Notice", e?.response?.data?.error || "Could not submit vote");
    }
  };

  const handleSwipe = async (index, type) => {
    setCurrentIndex(index + 1);
    if (index >= profiles.length) return;
    const targetUser = profiles[index];

    if (type === 'right') {
      HapticService.mediumImpact();
      SoundService.playSwipeRight();
      try {
        const response = await api.post('/swipe', {
          swipedOnId: targetUser._id,
          type: 'right'
        });
        if (response.data.matchStatus || response.data.match) {
          HapticService.success();
          SoundService.playMatch();
          setMatchedUser(targetUser);
        }
      } catch (err) {
        console.error("Error swiping right:", err);
      }
    } else {
      HapticService.lightImpact();
      SoundService.playSwipeLeft();
      try {
        await api.post('/swipe', {
          swipedOnId: targetUser._id,
          type: 'left'
        });
      } catch (err) {
        console.error("Error swiping left:", err);
      }
    }
  };

  const renderCard = (card) => {
    if (!card) return <View style={styles.card} />;

    const chemScore = parseFloat(card.auraChemistry) || 0;
    const isHighAura = chemScore > 80;

    return (
      <View style={[styles.card, isHighAura && styles.auraGlowBorder]}>
        {/* Tarot Gilded Inner Hairline */}
        <View style={styles.cardTarotFrame} pointerEvents="none" />

        {isHighAura && (
          <MotiView 
            from={{ opacity: 0.2 }}
            animate={{ opacity: 0.7 }}
            transition={{ loop: true, type: 'timing', duration: 2400, repeatReverse: true }}
            style={styles.auraPulseOverlay} 
          />
        )}
        <Image
          source={getSafePhotoUri(card.profilePhotos) ? { uri: getSafePhotoUri(card.profilePhotos) } : DEFAULT_AVATAR}
          style={styles.cardImage}
        />
        <LinearGradient
          colors={['transparent', 'rgba(7,7,9,0.3)', 'rgba(7,7,9,0.85)', '#070709']}
          style={styles.cardGradient}
        >
          <View style={styles.cardInfo}>
            <View style={styles.badgeRow}>
              {card.auraChemistry && (
                <RoyalBadge 
                  title={`${card.auraChemistry}% AURA`} 
                  icon="sparkles" 
                  variant={isHighAura ? 'gold' : 'rose'} 
                  size="small" 
                />
              )}

              {card.mutualCount > 0 && (
                <RoyalBadge 
                  title={`${card.mutualCount} MUTUALS`} 
                  icon="people" 
                  variant="obsidian" 
                  size="small" 
                />
              )}

              {card.globalScore > 500 && (
                <RoyalBadge 
                  title="ROYAL ELITE" 
                  icon="trophy" 
                  variant="crown" 
                  size="small" 
                />
              )}
            </View>

            <View style={styles.nameRow}>
              <Text style={styles.cardName}>{card.firstName}, {card.age}</Text>
              {card.isVerified && (
                <Icon name="shield-checkmark" size={22} color={COLORS.gold} style={{marginLeft: 8}} />
              )}
            </View>
            
            <View style={styles.uniRow}>
              <Icon name="school-outline" size={14} color={COLORS.gold} />
              <Text style={styles.cardUniversity}>{card.branch || 'Scholar'} • {card.university}</Text>
            </View>
            
            {card.bio ? <Text style={styles.cardBio} numberOfLines={2}>{card.bio}</Text> : null}

            <View style={styles.tagsContainer}>
              {card.interests && card.interests.slice(0, 3).map((interest, idx) => (
                <GlassBadge key={idx} style={styles.tag}>
                  <Text style={styles.tagText}>{interest}</Text>
                </GlassBadge>
              ))}
              {card.hobbies && card.hobbies.length > 0 && (
                <GlassBadge style={styles.tagHint}>
                  <Text style={styles.tagHintText}>+{card.hobbies.length}</Text>
                </GlassBadge>
              )}
            </View>
          </View>
        </LinearGradient>
      </View>
    );
  };

  if (loading) {
    return (
      <FluidBackground variant="dark">
        <View style={styles.header}>
           <ShimmerSkeleton width={150} height={40} borderRadius={10} color={COLORS.surfaceElevated} />
           <ShimmerSkeleton width={50} height={50} borderRadius={25} color={COLORS.surfaceElevated} />
        </View>
        <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
           <ShimmerSkeleton width={width - 40} height={height * 0.65} borderRadius={SIZES.radiusLarge} color={COLORS.surfaceElevated} />
           <View style={{ flexDirection: 'row', justifyContent: 'space-evenly', marginTop: 30 }}>
              <ShimmerSkeleton width={70} height={70} borderRadius={35} color={COLORS.surfaceElevated} />
              <ShimmerSkeleton width={70} height={70} borderRadius={35} color={COLORS.surfaceElevated} />
              <ShimmerSkeleton width={70} height={70} borderRadius={35} color={COLORS.surfaceElevated} />
           </View>
        </View>
      </FluidBackground>
    );
  }

  return (
    <FluidBackground variant="royal">
      <ConfettiOverlay visible={!!matchedUser} duration={4000} />

      <View style={[styles.desktopGrid, showRightRail && { maxWidth: 1120 }]}>
        <View style={styles.centerColumn}>
          {/* Header (slim & modern) */}
          <PageTransition distance={10} duration={200} style={styles.header}>
            <TouchableOpacity 
              activeOpacity={0.8}
              onPress={() => { SoundService.playTap(); navigation.navigate('Profile'); }}
              {...webClass('flayra-btn-hover')}
              style={[styles.avatarBtn, { borderColor: colors.gold }]}
            >
              {getSafePhotoUri(user?.profilePhotos) ? (
                <Image source={{ uri: getSafePhotoUri(user?.profilePhotos) }} style={styles.profileIcon} />
              ) : (
                <View style={[styles.profileIcon, { backgroundColor: COLORS.gold, justifyContent: 'center', alignItems: 'center' }]}>
                   <Text style={styles.avatarInitial}>{(user?.firstName?.charAt(0) || 'F').toUpperCase()}</Text>
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.titleContainer}>
              <Text style={[styles.royalLabelText, { color: goldText }]}>{midnightMode ? 'AFTERGLOW' : 'CAMPUS PULSE'}</Text>
              <Text style={[styles.titleText, { color: colors.textPrimary }]}>Pulse</Text>
            </View>

            <View style={styles.headerActions}>
              <TouchableOpacity
                activeOpacity={0.8}
                {...webClass('flayra-btn-hover')}
                style={[styles.headerIconBtn, { backgroundColor: isDark ? 'rgba(212,175,55,0.1)' : '#FFFFFF', borderColor: colors.goldBorder }]}
                onPress={() => { SoundService.playTap(); setSearchOpen(true); }}
              >
                <Icon name="search-outline" size={18} color={goldText} />
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                {...webClass('flayra-btn-hover')}
                style={[styles.headerIconBtn, { backgroundColor: isDark ? 'rgba(212,175,55,0.1)' : '#FFFFFF', borderColor: colors.goldBorder }]}
                onPress={() => { SoundService.playTap(); setNotifOpen(true); }}
              >
                <Icon name="notifications-outline" size={18} color={goldText} />
                {unreadCount > 0 && (
                  <View style={styles.notifBadge}>
                    <Text style={styles.notifBadgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                  </View>
                )}
              </TouchableOpacity>

              <TouchableOpacity 
                activeOpacity={0.8}
                {...webClass('flayra-btn-hover')}
                style={[styles.labeledHeaderBtn, { backgroundColor: isDark ? 'rgba(212,175,55,0.14)' : '#FDF8E7', borderColor: colors.goldBorder }]}
                onPress={() => { SoundService.playTap(); navigation.navigate('CampusWall'); }}
              >
                <Icon name="megaphone-outline" size={14} color={goldText} />
                <Text style={[styles.labeledHeaderText, { color: goldText }]}>Echo Wall</Text>
              </TouchableOpacity>
            </View>
          </PageTransition>

          {/* Glowing Campus Mode Rings (hover lift micro-animation) */}
          <PageTransition delay={40} distance={8} duration={200} style={styles.ringsWrap}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.ringsContent}
            >
              {[
                { key: 'afterglow', title: midnightMode ? 'Active' : 'Afterglow', icon: 'moon', grad: ['#A78BFA', '#6D28D9'], onPress: () => { SoundService.playTap(); fetchProfiles(!midnightMode); } },
                { key: 'orbit', title: 'Orbit', icon: 'compass', grad: ['#38BDF8', '#0284C7'], onPress: () => { SoundService.playTap(); navigation.navigate('Map'); } },
                { key: 'veil', title: 'Veil Date', icon: 'heart', grad: ['#FB7185', '#E11D48'], onPress: () => { SoundService.playTap(); navigation.navigate('BlindDateMatch'); } },
                { key: 'spark', title: 'Spark Live', icon: 'videocam', grad: ['#F5E298', '#D4AF37'], onPress: () => { SoundService.playTap(); navigation.navigate('RandomCall'); } },
                { key: 'crown', title: 'Crownboard', icon: 'trophy', grad: ['#FBBF24', '#B45309'], onPress: () => { SoundService.playTap(); navigation.navigate('CrushhLeaderboard'); } },
                { key: 'vibes', title: 'Vibes', icon: 'images', grad: ['#34D399', '#059669'], onPress: () => { SoundService.playTap(); navigation.navigate('PostsFeed'); } },
              ].map((ring) => (
                <Pressable
                  key={ring.key}
                  onPress={ring.onPress}
                  style={({ hovered, pressed }) => [
                    styles.ringItem,
                    {
                      transform: [{ translateY: hovered ? -5 : 0 }, { scale: pressed ? 0.94 : hovered ? 1.07 : 1 }],
                    },
                    Platform.OS === 'web' && { transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)', cursor: 'pointer' },
                  ]}
                >
                  <LinearGradient colors={ring.grad} style={styles.ringOuter}>
                    <View style={[styles.ringInner, { backgroundColor: isDark ? '#14131A' : '#FFFDF8' }]}>
                      <Icon name={ring.icon} size={22} color={ring.grad[1]} />
                    </View>
                  </LinearGradient>
                  <Text style={[styles.ringLabel, { color: colors.textSecondary }]} numberOfLines={1}>
                    {ring.title}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </PageTransition>

        {profiles.length > 0 ? (
          <View style={styles.mainContent}>
            <View style={styles.swiperContainer}>
              <Swiper
                ref={swiperRef}
                cards={profiles}
                renderCard={renderCard}
                onSwipedLeft={(index) => handleSwipe(index, 'left')}
                onSwipedRight={(index) => handleSwipe(index, 'right')}
                stackSize={3}
                backgroundColor="transparent"
                cardIndex={0}
                animateCardOpacity
                containerStyle={styles.swiperWrapper}
                cardVerticalMargin={10}
                overlayLabels={{
                  left: {
                    title: 'PASS',
                    style: {
                      label: { backgroundColor: 'rgba(239, 68, 68, 0.9)', color: COLORS.white, fontSize: 26, fontWeight: '900', paddingHorizontal: 16, paddingVertical: 8, borderRadius: SIZES.radiusMedium, transform: [{ rotate: '15deg' }] },
                      wrapper: { flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'flex-start', marginTop: 40, marginLeft: -30 }
                    }
                  },
                  right: {
                    title: 'SPARK',
                    style: {
                      label: { backgroundColor: COLORS.gold, color: '#070709', fontSize: 26, fontWeight: '900', paddingHorizontal: 16, paddingVertical: 8, borderRadius: SIZES.radiusMedium, transform: [{ rotate: '-15deg' }] },
                      wrapper: { flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', marginTop: 40, marginLeft: 30 }
                    }
                  }
                }}
              />
            </View>
            
            <MotiView 
              from={{ opacity: 0, translateY: 30 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ ...ANIMATION.spring.royal, delay: 250 }}
              style={styles.buttonContainer}
            >
              <TouchableOpacity 
                activeOpacity={0.8}
                style={[styles.actionButton, styles.nopeButton]} 
                onPress={() => {
                  SoundService.playSwipeLeft();
                  swiperRef.current.swipeLeft();
                }}
              >
                <Icon name="close" size={26} color={COLORS.textSecondary} />
              </TouchableOpacity>

              <TouchableOpacity 
                activeOpacity={0.85}
                style={[styles.actionButton, styles.crushhButton]} 
                onPress={handleCrushhVote}
              >
                <LinearGradient
                  colors={[COLORS.goldLight, COLORS.gold, COLORS.goldDark]}
                  style={StyleSheet.absoluteFillObject}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
                <Icon name="star" size={32} color="#070709" />
              </TouchableOpacity>
              
              <TouchableOpacity 
                activeOpacity={0.8}
                style={[styles.actionButton, styles.likeButton]} 
                onPress={() => {
                  SoundService.playSwipeRight();
                  swiperRef.current.swipeRight();
                }}
              >
                <LinearGradient
                  colors={[COLORS.primaryLight, COLORS.primary, COLORS.primaryDark]}
                  style={StyleSheet.absoluteFillObject}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
                <Icon name="flame" size={28} color={COLORS.white} />
              </TouchableOpacity>
            </MotiView>
          </View>
        ) : (
          <MotiView 
            from={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            style={styles.emptyContainer}
          >
            <View style={[styles.emptyIconCircle, { backgroundColor: isDark ? 'rgba(139, 92, 246, 0.16)' : 'rgba(139, 92, 246, 0.10)', borderColor: 'rgba(139, 92, 246, 0.35)' }]}>
              <Icon name="sparkles" size={48} color="#8B5CF6" />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>{midnightMode ? 'Afterglow is Quiet' : 'All Caught Up'}</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              {refreshNote
                ? refreshNote
                : midnightMode
                  ? 'No students in Afterglow right now. Tap below to view everyone.'
                  : 'You have explored all campus profiles for now.'}
            </Text>
            <TouchableOpacity 
              activeOpacity={0.88}
              style={[styles.refreshButton, { overflow: 'hidden' }]} 
              onPress={() => { SoundService.playTap(); fetchProfiles(false, true); }}
            >
              <LinearGradient
                colors={['#8B5CF6', '#EC4899', '#F43F5E']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
              <Text style={styles.refreshButtonText}>{midnightMode ? 'Back to Pulse' : 'Seek New Connections'}</Text>
            </TouchableOpacity>
          </MotiView>
        )}

        {matchedUser && (
          <FlameMatchOverlay 
            currentUser={user} 
            matchedUser={matchedUser} 
            onClose={() => setMatchedUser(null)}
            onMessageFlow={() => {
              setMatchedUser(null);
              navigation.navigate('Chat', { matchId: matchedUser._id });
            }}
          />
        )}
        </View>

        {/* Right Contextual Rail (Desktop >= 1080px) */}
        {showRightRail && (
          <PageTransition delay={80} distance={10} duration={220} style={styles.rightRail}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Profile')}
              {...webClass('flayra-card-hover')}
              style={[
                styles.railCard,
                {
                  backgroundColor: isDark ? 'rgba(22, 20, 28, 0.85)' : '#FFFFFF',
                  borderColor: colors.goldBorder,
                },
              ]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {getSafePhotoUri(user?.profilePhotos) ? (
                  <Image source={{ uri: getSafePhotoUri(user?.profilePhotos) }} style={styles.railAvatar} />
                ) : (
                  <View style={[styles.railAvatar, { backgroundColor: COLORS.gold, alignItems: 'center', justifyContent: 'center' }]}>
                    <Text style={{ color: '#09090B', fontWeight: '900', fontSize: 16 }}>
                      {(user?.firstName?.charAt(0) || 'F').toUpperCase()}
                    </Text>
                  </View>
                )}
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={{ color: colors.textPrimary, fontSize: 14, fontWeight: '800' }} numberOfLines={1}>
                    {user?.firstName} {user?.lastName}
                  </Text>
                  <Text style={{ color: goldText, fontSize: 12, fontWeight: '600' }} numberOfLines={1}>
                    ✦ {String(user?.nickname || 'student').replace(/^@+/, '').replace(/@+/g, '.')}
                  </Text>
                </View>
                <Text style={{ color: goldText, fontSize: 12, fontWeight: '800' }}>View</Text>
              </View>
            </TouchableOpacity>

            <View
              style={[
                styles.railCard,
                {
                  backgroundColor: isDark ? 'rgba(22, 20, 28, 0.85)' : '#FFFFFF',
                  borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(17,17,21,0.09)',
                  marginTop: 14,
                },
              ]}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <Text style={{ color: colors.textSecondary, fontSize: 13, fontWeight: '800' }}>
                  Suggested for you
                </Text>
                <TouchableOpacity onPress={() => setSearchOpen(true)}>
                  <Text style={{ color: goldText, fontSize: 12, fontWeight: '800' }}>See all</Text>
                </TouchableOpacity>
              </View>

              {suggestedUsers.length === 0 ? (
                <Text style={{ color: colors.textMuted, fontSize: 12, lineHeight: 18 }}>
                  Invite classmates to join Flayra and grow your campus circle.
                </Text>
              ) : (
                suggestedUsers.map((s) => {
                  const pic = getSafePhotoUri(s.profilePhotos);
                  const h = String(s.nickname || '').replace(/^@+/, '').replace(/@+/g, '.');
                  return (
                    <View key={s._id} style={styles.suggestRow}>
                      {pic ? (
                        <Image source={{ uri: pic }} style={styles.suggestAvatar} />
                      ) : (
                        <View style={[styles.suggestAvatar, { backgroundColor: COLORS.gold, alignItems: 'center', justifyContent: 'center' }]}>
                          <Text style={{ color: '#09090B', fontWeight: '900', fontSize: 12 }}>
                            {(s.firstName?.charAt(0) || 'S').toUpperCase()}
                          </Text>
                        </View>
                      )}
                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text style={{ color: colors.textPrimary, fontSize: 13, fontWeight: '700' }} numberOfLines={1}>
                          {s.firstName} {s.lastName}
                        </Text>
                        <Text style={{ color: colors.textMuted, fontSize: 11 }} numberOfLines={1}>
                          ✦ {h}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={async () => {
                          try {
                            const res = await api.post(`/user/${s._id}/follow`);
                            setSuggestedUsers((prev) =>
                              prev.map((u) => (u._id === s._id ? { ...u, isFollowing: res.data.isFollowing } : u))
                            );
                          } catch {}
                        }}
                      >
                        <Text style={{ color: s.isFollowing ? colors.textMuted : goldText, fontSize: 12, fontWeight: '800' }}>
                          {s.isFollowing ? 'Following' : 'Follow'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  );
                })
              )}
            </View>

            <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 16, paddingHorizontal: 4, lineHeight: 17 }}>
              Flayra Campus Society • Private & Verified{'\n'}Echo Wall • Orbit • Veil Date • Spark Live
            </Text>
          </PageTransition>
        )}
      </View>

        {/* Sleek Floating Filterable Search Students Modal */}
        <Modal visible={searchOpen} transparent animationType="fade" onRequestClose={() => setSearchOpen(false)}>
          <View style={styles.searchModalBackdrop}>
            <View style={[styles.searchModalCard, { backgroundColor: isDark ? '#121218' : '#FFFFFF', borderColor: colors.goldBorder }]}>
              <View style={styles.searchModalHeader}>
                <Text style={[styles.searchModalTitle, { color: colors.textPrimary }]}>Find Students</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <TouchableOpacity
                    onPress={() => setShowFilters((s) => !s)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 4,
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 999,
                      borderWidth: 1,
                      borderColor: showFilters ? COLORS.gold : colors.glassBorder,
                      backgroundColor: showFilters ? 'rgba(212,175,55,0.16)' : 'transparent',
                    }}
                  >
                    <Icon name="options-outline" size={14} color={goldText} />
                    <Text style={{ color: goldText, fontSize: 11, fontWeight: '800' }}>Filters</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setSearchOpen(false)} style={{ padding: 4 }}>
                    <Icon name="close" size={22} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={[styles.searchBox, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#F5F2E8', borderColor: colors.goldBorder }]}>
                <Icon name="search-outline" size={16} color={COLORS.gold} />
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  autoFocus
                  placeholder="Name, handle, college, or branch..."
                  placeholderTextColor={colors.textMuted}
                  style={[styles.searchInput, { color: colors.textPrimary }]}
                />
                {searching ? (
                  <ActivityIndicator size="small" color={COLORS.gold} />
                ) : searchQuery ? (
                  <TouchableOpacity onPress={() => setSearchQuery('')}>
                    <Icon name="close-circle" size={16} color={colors.textMuted} />
                  </TouchableOpacity>
                ) : null}
              </View>

              {showFilters && (
                <View style={{ marginTop: 12 }}>
                  <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
                    {[
                      { label: 'All Colleges', value: '' },
                      { label: 'My College', value: facets.myUniversity || user?.university || '' },
                    ].map((opt) => {
                      const active = searchFilters.university === opt.value;
                      return (
                        <TouchableOpacity
                          key={opt.label}
                          onPress={() => setSearchFilters((p) => ({ ...p, university: opt.value }))}
                          style={{
                            flex: 1,
                            paddingVertical: 8,
                            borderRadius: 10,
                            borderWidth: 1,
                            alignItems: 'center',
                            borderColor: active ? COLORS.gold : colors.glassBorder,
                            backgroundColor: active ? 'rgba(212,175,55,0.18)' : 'transparent',
                          }}
                        >
                          <Text style={{ color: active ? goldText : colors.textSecondary, fontSize: 12, fontWeight: '800' }}>
                            {opt.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <SelectDropdown
                    label="College / University"
                    icon="school-outline"
                    placeholder="All colleges"
                    options={['All', ...facets.universities]}
                    value={searchFilters.university || 'All'}
                    allowCustom
                    onSelect={(v) => setSearchFilters((p) => ({ ...p, university: v === 'All' ? '' : v }))}
                  />
                  <SelectDropdown
                    label="Branch / Department"
                    icon="git-branch-outline"
                    placeholder="All branches"
                    options={['All', ...facets.branches]}
                    value={searchFilters.branch || 'All'}
                    allowCustom
                    onSelect={(v) => setSearchFilters((p) => ({ ...p, branch: v === 'All' ? '' : v }))}
                  />
                  <SelectDropdown
                    label="Class / Section"
                    icon="book-outline"
                    placeholder="All classes"
                    options={['All', ...facets.classes]}
                    value={searchFilters.className || 'All'}
                    allowCustom
                    onSelect={(v) => setSearchFilters((p) => ({ ...p, className: v === 'All' ? '' : v }))}
                  />
                  <SelectDropdown
                    label="Place / City"
                    icon="location-outline"
                    placeholder="All places"
                    options={['All', ...facets.places]}
                    value={searchFilters.place || 'All'}
                    allowCustom
                    onSelect={(v) => setSearchFilters((p) => ({ ...p, place: v === 'All' ? '' : v }))}
                  />
                  <SelectDropdown
                    label="Academic Year"
                    icon="calendar-outline"
                    placeholder="All years"
                    options={['All', ...new Set(['1st Year', '2nd Year', '3rd Year', '4th Year', ...facets.years])]}
                    value={searchFilters.academicYear || 'All'}
                    searchable={false}
                    onSelect={(v) => setSearchFilters((p) => ({ ...p, academicYear: v === 'All' ? '' : v }))}
                  />
                  <TouchableOpacity
                    onPress={() => setSearchFilters({ university: '', place: '', branch: '', className: '', academicYear: '' })}
                    style={{ alignSelf: 'flex-end', marginTop: 2 }}
                  >
                    <Text style={{ color: goldText, fontSize: 12, fontWeight: '800' }}>Clear Filters</Text>
                  </TouchableOpacity>
                </View>
              )}

              <ScrollView style={{ maxHeight: 340, marginTop: 12 }} showsVerticalScrollIndicator={false}>
                {!searchQuery.trim() && !Object.values(searchFilters).some((v) => v.trim()) ? (
                  <Text style={[styles.searchHint, { color: colors.textMuted }]}>Search by name, handle, or open Filters for college, place, branch, class & year.</Text>
                ) : !searching && searchResults.length === 0 ? (
                  <Text style={[styles.searchHint, { color: colors.textMuted }]}>No matching students found.</Text>
                ) : (
                  searchResults.map((u) => {
                    const avatar = getSafePhotoUri(u.profilePhotos);
                    const cleanHandle = String(u.nickname || '').replace(/^@+/, '').replace(/@+/g, '.');
                    return (
                      <View key={u._id} style={styles.searchResultRow}>
                        {avatar ? (
                          <Image source={{ uri: avatar }} style={styles.searchAvatar} />
                        ) : (
                          <View style={[styles.searchAvatar, { backgroundColor: COLORS.gold, alignItems: 'center', justifyContent: 'center' }]}>
                            <Text style={{ color: '#09090B', fontWeight: '900', fontSize: 13 }}>
                              {(u.firstName?.charAt(0) || 'S').toUpperCase()}
                            </Text>
                          </View>
                        )}
                        <View style={{ flex: 1, marginLeft: 10 }}>
                          <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 14 }}>
                            {u.firstName} {u.lastName}
                          </Text>
                          <Text style={{ color: colors.textMuted, fontSize: 12 }} numberOfLines={1}>
                            ✦ {cleanHandle} • {u.university}{u.branch ? ` • ${u.branch}` : ''}
                          </Text>
                        </View>
                        {u.isMe ? (
                          <View style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(212,175,55,0.2)' }}>
                            <Text style={{ color: goldText, fontSize: 11, fontWeight: '900' }}>YOU</Text>
                          </View>
                        ) : (
                          <TouchableOpacity
                            onPress={() => handleToggleFollow(u._id)}
                            style={[
                              styles.searchFollowBtn,
                              u.isFollowing && { backgroundColor: 'transparent', borderColor: COLORS.gold },
                            ]}
                          >
                            <Text style={{ color: u.isFollowing ? goldText : '#09090B', fontSize: 12, fontWeight: '800' }}>
                              {u.isFollowing ? 'Following' : 'Follow'}
                            </Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    );
                  })
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>

        <NotificationsModal
          visible={notifOpen}
          onClose={() => setNotifOpen(false)}
          onUnreadChange={setUnreadCount}
        />
    </FluidBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  desktopGrid: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignSelf: 'center',
    gap: 32,
    paddingHorizontal: 20,
    ...Platform.select({ web: { maxWidth: 1080 } }),
  },
  centerColumn: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 660 : undefined,
    alignSelf: 'stretch',
  },
  ringsWrap: {
    paddingHorizontal: 8,
    paddingTop: 2,
    marginBottom: 14,
    zIndex: 10,
    overflow: 'visible',
  },
  ringsContent: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 14,
    paddingBottom: 12,
    paddingHorizontal: 10,
    flexGrow: 1,
    justifyContent: Platform.OS === 'web' ? 'center' : 'flex-start',
  },
  ringItem: {
    alignItems: 'center',
    width: 82,
  },
  ringOuter: {
    width: 62,
    height: 62,
    borderRadius: 31,
    padding: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringInner: {
    width: '100%',
    height: '100%',
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 6,
    textAlign: 'center',
  },
  rightRail: {
    width: 300,
    paddingTop: Platform.OS === 'ios' ? 54 : 44,
  },
  railCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
  },
  railAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
  },
  suggestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
  },
  suggestAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  responsiveWrap: {
    flex: 1,
    width: '100%',
    ...Platform.select({ web: { maxWidth: 960, alignSelf: 'center' } }),
  },
  notifBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.rose,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  notifBadgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: '900' },
  searchModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 90 : 70,
    paddingHorizontal: 20,
  },
  searchModalCard: {
    width: '100%',
    maxWidth: 460,
    borderRadius: 24,
    backgroundColor: '#121218',
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
    padding: 18,
    ...SHADOWS.royalCard,
  },
  searchModalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  searchModalTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '900' },
  searchHint: { color: 'rgba(255,255,255,0.55)', fontSize: 13, textAlign: 'center', paddingVertical: 18 },
  filterInput: { flex: 1, height: 36, borderRadius: 10, borderWidth: 1, paddingHorizontal: 10, fontSize: 12 },
  header: { 
    paddingTop: Platform.OS === 'ios' ? 56 : 46, 
    paddingHorizontal: SPACING.lg, 
    paddingBottom: SPACING.sm, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    backgroundColor: 'transparent',
    zIndex: 10
  },
  avatarBtn: { 
    width: 44, 
    height: 44, 
    borderRadius: 22, 
    overflow: 'hidden', 
    borderWidth: 1.5, 
    borderColor: COLORS.gold,
    ...SHADOWS.glowGold
  },
  profileIcon: { width: '100%', height: '100%' },
  avatarInitial: { color: '#070709', fontWeight: '900', fontSize: 18 },
  titleContainer: { alignItems: 'center' },
  royalLabelText: { fontSize: 9, fontWeight: '800', letterSpacing: 2, color: COLORS.gold, textTransform: 'uppercase' },
  titleText: { ...TYPOGRAPHY.h2, fontSize: 20, letterSpacing: 0.5, color: COLORS.white },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  labeledHeaderBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 8, borderRadius: SIZES.radiusMax, backgroundColor: 'rgba(212, 175, 55, 0.12)', borderWidth: 1, borderColor: COLORS.goldBorder },
  labeledHeaderText: { color: COLORS.goldLight, fontSize: 12, fontWeight: '800', letterSpacing: 0.4 },
  searchWrap: { paddingHorizontal: SPACING.lg, marginBottom: 8, zIndex: 20 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 40, borderRadius: 999, paddingHorizontal: 14, backgroundColor: 'rgba(18,18,24,0.82)', borderWidth: 1, borderColor: COLORS.goldBorder },
  searchInput: { flex: 1, color: '#FFFFFF', fontSize: 13 },
  searchResultsCard: { marginTop: 8, borderRadius: 16, backgroundColor: 'rgba(14,14,18,0.96)', borderWidth: 1, borderColor: COLORS.goldBorder, padding: 10 },
  searchResultRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  searchAvatar: { width: 34, height: 34, borderRadius: 17 },
  searchFollowBtn: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, backgroundColor: COLORS.gold, borderWidth: 1, borderColor: COLORS.gold },
  headerIconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(212, 175, 55, 0.08)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: COLORS.goldBorder },
  headerIconBtnRose: { backgroundColor: COLORS.rose, borderColor: COLORS.primaryLight, ...SHADOWS.glowRose },
  headerIconBtnGold: { backgroundColor: COLORS.gold, borderColor: COLORS.goldLight, ...SHADOWS.glowGold },
  
  quickStrip: { maxHeight: 46, zIndex: 10 },
  bentoWrap: { paddingHorizontal: SPACING.lg, marginTop: 4, marginBottom: 14, zIndex: 10 },
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
  },
  bentoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    minWidth: Platform.OS === 'web' ? 168 : '47%',
    flexGrow: 1,
    maxWidth: Platform.OS === 'web' ? 210 : '49%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  bentoIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bentoTitle: { fontSize: 13, fontWeight: '800' },
  bentoSub: { fontSize: 10, fontWeight: '600', marginTop: 1 },
  quickStripContent: { flexDirection: 'row', paddingHorizontal: SPACING.lg, gap: SPACING.sm, paddingBottom: SPACING.sm, alignItems: 'center', flexGrow: 1, justifyContent: Platform.OS === 'web' ? 'center' : 'flex-start' },
  finderBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, paddingVertical: 7, borderRadius: SIZES.radiusMax, gap: 6, borderWidth: 1, borderColor: COLORS.glassBorder, backgroundColor: 'rgba(255,255,255,0.06)' },
  finderBtnActive: { borderColor: COLORS.goldLight, backgroundColor: COLORS.gold },
  quickPillRose: { backgroundColor: COLORS.rose, borderColor: COLORS.primaryLight },
  quickPillGold: { backgroundColor: COLORS.gold, borderColor: COLORS.goldLight },
  finderText: { color: COLORS.textSecondary, fontWeight: '700', fontSize: 11, letterSpacing: 0.3 },

  mainContent: { flex: 1, zIndex: 1, alignItems: 'center' },
  swiperContainer: { flex: 1, width: '100%', maxWidth: Platform.OS === 'web' ? 440 : width, marginTop: -20 }, 
  swiperWrapper: { backgroundColor: 'transparent' },
  
  card: { height: height * 0.64, borderRadius: SIZES.radiusLarge, backgroundColor: COLORS.surfaceCard, overflow: 'hidden', ...SHADOWS.royalCard, borderWidth: 1, borderColor: 'rgba(212, 175, 55, 0.22)' },
  cardTarotFrame: { position: 'absolute', top: 10, left: 10, right: 10, bottom: 10, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(212, 175, 55, 0.16)', zIndex: 4 },
  auraGlowBorder: { borderColor: COLORS.gold, borderWidth: 1.5, ...SHADOWS.glowGold },
  auraPulseOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(212, 175, 55, 0.08)', zIndex: 2 },
  cardImage: { width: '100%', height: '100%' },
  cardGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '62%', justifyContent: 'flex-end', padding: SPACING.lg, zIndex: 5 },
  
  cardInfo: { },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs, marginBottom: SPACING.md },
  
  nameRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
  cardName: { ...TYPOGRAPHY.h1, fontSize: 28, letterSpacing: -0.5, color: COLORS.white },
  
  uniRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm },
  cardUniversity: { ...TYPOGRAPHY.bodySmall, color: COLORS.goldLight, marginLeft: 6, fontSize: 13, fontWeight: '600' },
  cardBio: { ...TYPOGRAPHY.body, color: COLORS.textSecondary, marginBottom: SPACING.md, fontSize: 14, lineHeight: 20 },
  
  tagsContainer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: SPACING.xs },
  tag: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: SIZES.radiusSmall, backgroundColor: 'rgba(255,255,255,0.05)', borderColor: COLORS.glassBorder },
  tagText: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '600' },
  tagHint: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: SIZES.radiusSmall, backgroundColor: 'rgba(212,175,55,0.1)', borderColor: COLORS.goldBorder },
  tagHintText: { color: COLORS.gold, fontSize: 11, fontWeight: '700' },
  
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: SPACING.xxl },
  emptyIconCircle: { width: 108, height: 108, borderRadius: 54, justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.lg, borderWidth: 1.5 },
  emptyTitle: { ...TYPOGRAPHY.h2, color: COLORS.gold, marginBottom: SPACING.sm, letterSpacing: 0.3 },
  emptySubtitle: { ...TYPOGRAPHY.body, textAlign: 'center', marginBottom: SPACING.xl, color: COLORS.textMuted, maxWidth: 280 },
  refreshButton: { paddingHorizontal: 30, paddingVertical: 14, borderRadius: SIZES.radiusMax, elevation: 4 },
  refreshButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800', letterSpacing: 0.4 },
  
  buttonContainer: { flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', paddingBottom: Platform.OS === 'ios' ? 95 : 85, marginTop: SPACING.xs, paddingHorizontal: SPACING.xl },
  actionButton: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(20, 18, 26, 0.8)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: COLORS.glassBorder, overflow: 'hidden' },
  nopeButton: { backgroundColor: 'rgba(20, 18, 26, 0.9)', borderColor: 'rgba(239, 68, 68, 0.35)' },
  crushhButton: { width: 68, height: 68, borderRadius: 34, borderWidth: 1.5, borderColor: COLORS.goldLight, ...SHADOWS.glowGold },
  likeButton: { width: 58, height: 58, borderRadius: 29, borderWidth: 1, borderColor: COLORS.primaryLight, ...SHADOWS.glowRose },
});
