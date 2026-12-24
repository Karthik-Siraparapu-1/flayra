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
  Platform,
  ImageBackground,
  ScrollView
} from 'react-native';
import Swiper from 'react-native-deck-swiper';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView } from 'moti';
import api from '../../config/api';
import useAuthStore from '../../store/authStore';
import { DEFAULT_AVATAR } from '../../config/constants';
import { getSafePhotoUri } from '../../config/profileOptions';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, SPACING, SIZES, TYPOGRAPHY, SHADOWS, ANIMATION } from '../../theme/designSystem';
import FluidBackground from '../../components/ui/FluidBackground';
import ShimmerSkeleton from '../../components/ui/ShimmerSkeleton';
import FlameMatchOverlay from '../../components/ui/FlameMatchOverlay';
import SoundService from '../../services/SoundService';
import HapticService from '../../services/HapticService';
import RoyalBadge from '../../components/ui/RoyalBadge';
import ParticleBackground from '../../components/ui/ParticleBackground';
import ConfettiOverlay from '../../components/ui/ConfettiOverlay';

const { width, height } = Dimensions.get('window');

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
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matchedUser, setMatchedUser] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [midnightMode, setMidnightMode] = useState(false);
  const [refreshNote, setRefreshNote] = useState('');
  const swiperRef = useRef(null);

  useEffect(() => {
    fetchProfiles(false);
  }, []);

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
    <View style={styles.container}>
      <ImageBackground
        source={require('../../../assets/images/discover_hero_bg.jpg')}
        style={[StyleSheet.absoluteFillObject, { width: '100%', height: '100%' }]}
        imageStyle={{ width: '100%', height: '100%', resizeMode: 'cover' }}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['rgba(7,7,9,0.7)', 'rgba(7,7,9,0.85)', '#070709']}
          style={StyleSheet.absoluteFillObject}
        />
        <ParticleBackground count={15} color={COLORS.gold} />
        <ConfettiOverlay visible={!!matchedUser} duration={4000} />

        <MotiView 
          from={{ opacity: 0, translateY: -20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={ANIMATION.spring.royal}
          style={styles.header}
        >
          <TouchableOpacity 
            activeOpacity={0.8}
            onPress={() => { SoundService.playTap(); navigation.navigate('Profile'); }}
            style={styles.avatarBtn}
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
            <Text style={styles.royalLabelText}>{midnightMode ? 'MIDNIGHT LOUNGE' : 'CAMPUS LOUNGE'}</Text>
            <Text style={styles.titleText}>Discover</Text>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity 
              activeOpacity={0.8}
              style={styles.labeledHeaderBtn}
              onPress={() => { SoundService.playTap(); navigation.navigate('CampusWall'); }}
            >
              <Icon name="megaphone-outline" size={14} color={COLORS.gold} />
              <Text style={styles.labeledHeaderText}>Campus Wall</Text>
            </TouchableOpacity>
          </View>
        </MotiView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.quickStrip}
          contentContainerStyle={styles.quickStripContent}
        >
          <TouchableOpacity 
            style={styles.finderBtn} 
            onPress={() => { SoundService.playTap(); navigation.navigate('PostsFeed'); }}
          >
            <Icon name="images-outline" size={13} color={COLORS.gold} />
            <Text style={styles.finderText}>Posts</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.finderBtn, midnightMode && styles.finderBtnActive]} 
            onPress={() => { SoundService.playTap(); fetchProfiles(!midnightMode); }}
          >
            <Icon name={midnightMode ? 'moon' : 'moon-outline'} size={13} color={midnightMode ? '#09090B' : COLORS.gold} />
            <Text style={[styles.finderText, midnightMode && { color: '#09090B' }]}>
              {midnightMode ? 'Midnight: On' : 'Midnight Lounge'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.finderBtn} 
            onPress={() => { SoundService.playTap(); navigation.navigate('Map'); }}
          >
            <Icon name="compass-outline" size={13} color={COLORS.gold} />
            <Text style={styles.finderText}>Map Radar</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.finderBtn, styles.quickPillRose]} 
            onPress={() => { SoundService.playTap(); navigation.navigate('BlindDateMatch'); }}
          >
            <Icon name="heart" size={13} color="#FFFFFF" />
            <Text style={[styles.finderText, { color: '#FFFFFF' }]}>Blind Date</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.finderBtn, styles.quickPillGold]} 
            onPress={() => { SoundService.playTap(); navigation.navigate('RandomCall'); }}
          >
            <Icon name="videocam" size={13} color="#09090B" />
            <Text style={[styles.finderText, { color: '#09090B' }]}>Video Talk</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.finderBtn} 
            onPress={() => { SoundService.playTap(); navigation.navigate('CrushhLeaderboard'); }}
          >
            <Icon name="star-outline" size={13} color={COLORS.gold} />
            <Text style={[styles.finderText, { color: COLORS.goldLight }]}>Crushh Board</Text>
          </TouchableOpacity>
        </ScrollView>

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
            <View style={styles.emptyIconCircle}>
              <Icon name="sparkles" size={60} color={COLORS.gold} />
            </View>
            <Text style={styles.emptyTitle}>{midnightMode ? 'Midnight Lounge is Quiet' : 'Lounge is Quiet'}</Text>
            <Text style={styles.emptySubtitle}>
              {refreshNote
                ? refreshNote
                : midnightMode
                  ? 'No students with Late Night Vibes right now. Tap below to view all profiles.'
                  : 'You have explored all campus profiles for now.'}
            </Text>
            <TouchableOpacity 
              style={styles.refreshButton} 
              onPress={() => { SoundService.playTap(); fetchProfiles(false, true); }}
            >
               <Text style={styles.refreshButtonText}>{midnightMode ? 'Back to All Profiles' : 'Seek New Connections'}</Text>
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
              <TouchableOpacity style={styles.finderBtn} onPress={() => navigation.navigate('CampusWall')}>
                <Icon name="megaphone-outline" size={13} color={COLORS.gold} />
                <Text style={styles.finderText}>Campus Wall</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.finderBtn} onPress={() => navigation.navigate('PostsFeed')}>
                <Icon name="images-outline" size={13} color={COLORS.gold} />
                <Text style={styles.finderText}>Posts Feed</Text>
              </TouchableOpacity>
            </View>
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
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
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
  headerIconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(212, 175, 55, 0.08)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: COLORS.goldBorder },
  headerIconBtnRose: { backgroundColor: COLORS.rose, borderColor: COLORS.primaryLight, ...SHADOWS.glowRose },
  headerIconBtnGold: { backgroundColor: COLORS.gold, borderColor: COLORS.goldLight, ...SHADOWS.glowGold },
  
  quickStrip: { maxHeight: 44, zIndex: 10 },
  quickStripContent: { flexDirection: 'row', paddingHorizontal: SPACING.lg, gap: SPACING.sm, paddingBottom: SPACING.sm, alignItems: 'center' },
  finderBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, paddingVertical: 7, borderRadius: SIZES.radiusMax, gap: 6, borderWidth: 1, borderColor: COLORS.glassBorder, backgroundColor: 'rgba(255,255,255,0.06)' },
  finderBtnActive: { borderColor: COLORS.goldLight, backgroundColor: COLORS.gold },
  quickPillRose: { backgroundColor: COLORS.rose, borderColor: COLORS.primaryLight },
  quickPillGold: { backgroundColor: COLORS.gold, borderColor: COLORS.goldLight },
  finderText: { color: COLORS.textSecondary, fontWeight: '700', fontSize: 11, letterSpacing: 0.3 },

  mainContent: { flex: 1, zIndex: 1 },
  swiperContainer: { flex: 1, marginTop: -25 }, 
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
  emptyIconCircle: { width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(212,175,55,0.08)', justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.lg, borderWidth: 1, borderColor: COLORS.goldBorder, ...SHADOWS.glowGold },
  emptyTitle: { ...TYPOGRAPHY.h2, color: COLORS.gold, marginBottom: SPACING.sm, letterSpacing: 0.5 },
  emptySubtitle: { ...TYPOGRAPHY.body, textAlign: 'center', marginBottom: SPACING.xl, color: COLORS.textMuted },
  refreshButton: { backgroundColor: COLORS.gold, paddingHorizontal: 28, paddingVertical: 14, borderRadius: SIZES.radiusMax, ...SHADOWS.glowGold },
  refreshButtonText: { color: '#070709', fontSize: 14, fontWeight: '800', letterSpacing: 1 },
  
  buttonContainer: { flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', paddingBottom: Platform.OS === 'ios' ? 95 : 85, marginTop: SPACING.xs, paddingHorizontal: SPACING.xl },
  actionButton: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(20, 18, 26, 0.8)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: COLORS.glassBorder, overflow: 'hidden' },
  nopeButton: { backgroundColor: 'rgba(20, 18, 26, 0.9)', borderColor: 'rgba(239, 68, 68, 0.35)' },
  crushhButton: { width: 68, height: 68, borderRadius: 34, borderWidth: 1.5, borderColor: COLORS.goldLight, ...SHADOWS.glowGold },
  likeButton: { width: 58, height: 58, borderRadius: 29, borderWidth: 1, borderColor: COLORS.primaryLight, ...SHADOWS.glowRose },
});
