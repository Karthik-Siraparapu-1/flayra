import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Image,
  Platform,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import api from '../../config/api';
import { COLORS, SHADOWS } from '../../theme/designSystem';
import useAuthStore from '../../store/authStore';
import { useAppTheme } from '../../store/themeStore';
import { getSafePhotoUri } from '../../config/profileOptions';
import FluidBackground from '../../components/ui/FluidBackground';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import RoyalBadge from '../../components/ui/RoyalBadge';

const formatUniversity = (uni = '') =>
  String(uni).replace(/\buniversity\s+university\b/gi, 'University').trim();

export default function RankingsScreen() {
  const { user: currentUser } = useAuthStore();
  const navigation = useNavigation();
  const { colors, isDark } = useAppTheme();
  const [rankedUsers, setRankedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [myRankData, setMyRankData] = useState(null);
  const [boostOpen, setBoostOpen] = useState(false);
  const isFocused = useIsFocused();

  const goldText = isDark ? COLORS.goldLight : '#7A5C12';

  useEffect(() => {
    if (isFocused) {
      fetchRankings();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFocused]);

  const fetchRankings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/user/rankings');
      const data = Array.isArray(response.data) ? response.data : [];
      setRankedUsers(data);

      const myId = currentUser?.id || currentUser?._id;
      const myIndex = data.findIndex((u) => u._id === myId);
      if (myIndex !== -1) {
        setMyRankData({ ...data[myIndex], rank: myIndex + 1 });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const renderPodium = () => {
    if (rankedUsers.length === 0) return null;
    const top = rankedUsers.slice(0, 3);
    const medals = [
      { label: '#1', colors: ['#F5E298', '#B89228'], size: 78 },
      { label: '#2', colors: ['#E2E8F0', '#94A3B8'], size: 62 },
      { label: '#3', colors: ['#FDBA74', '#B45309'], size: 62 },
    ];
    // Order visually: #2, #1, #3 when 3 exist
    const ordered = top.length === 3 ? [top[1], top[0], top[2]] : top;
    const orderedMedals = top.length === 3 ? [medals[1], medals[0], medals[2]] : medals;

    return (
      <View style={styles.podiumRow}>
        {ordered.map((person, i) => {
          const medal = orderedMedals[i];
          const photo = getSafePhotoUri(person.profilePhotos);
          const isFirst = medal.label === '#1';
          return (
            <AnimatedGlassCard
              key={person._id}
              variant="royal"
              style={[styles.podiumCard, isFirst && styles.podiumFirst]}
            >
              <LinearGradient colors={medal.colors} style={styles.medalPill}>
                <Text style={styles.medalText}>{medal.label}</Text>
              </LinearGradient>
              {photo ? (
                <Image
                  source={{ uri: photo }}
                  style={{
                    width: medal.size,
                    height: medal.size,
                    borderRadius: medal.size / 2,
                    borderWidth: 2.5,
                    borderColor: medal.colors[0],
                    marginBottom: 8,
                  }}
                />
              ) : (
                <LinearGradient
                  colors={medal.colors}
                  style={{
                    width: medal.size,
                    height: medal.size,
                    borderRadius: medal.size / 2,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 8,
                  }}
                >
                  <Text style={{ color: '#09090B', fontSize: isFirst ? 30 : 24, fontWeight: '900' }}>
                    {(person.firstName || 'F').charAt(0).toUpperCase()}
                  </Text>
                </LinearGradient>
              )}
              <Text style={[styles.podiumName, { color: colors.textPrimary }]} numberOfLines={1}>
                {person.firstName}
              </Text>
              <Text style={[styles.podiumUni, { color: colors.textMuted }]} numberOfLines={1}>
                {formatUniversity(person.university)}
              </Text>
              <View style={[styles.podiumScore, { borderColor: colors.goldBorder }]}>
                <Icon name="flash" size={12} color={COLORS.gold} />
                <Text style={{ color: goldText, fontSize: 12, fontWeight: '900' }}>
                  {(person.score || 0).toFixed(0)}
                </Text>
              </View>
            </AnimatedGlassCard>
          );
        })}
      </View>
    );
  };

  const renderItem = ({ item, index }) => {
    const isMe = item._id === (currentUser?.id || currentUser?._id);
    const photo = getSafePhotoUri(item.profilePhotos);

    return (
      <View
        style={[
          styles.row,
          {
            backgroundColor: isDark ? 'rgba(20, 18, 24, 0.92)' : '#FFFFFF',
            borderColor: isMe
              ? COLORS.gold
              : isDark
                ? 'rgba(255,255,255,0.08)'
                : 'rgba(17,17,21,0.09)',
          },
        ]}
      >
        <Text style={[styles.rankText, { color: isMe ? goldText : colors.textMuted }]}>
          #{index + 1}
        </Text>

        {photo ? (
          <Image source={{ uri: photo }} style={[styles.avatar, { borderColor: colors.goldBorder }]} />
        ) : (
          <LinearGradient colors={['#F5E298', '#B89228']} style={[styles.avatar, styles.avatarFallback]}>
            <Text style={{ color: '#09090B', fontSize: 18, fontWeight: '900' }}>
              {(item.firstName || 'F').charAt(0).toUpperCase()}
            </Text>
          </LinearGradient>
        )}

        <View style={styles.infoContainer}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
              {item.firstName} {item.lastName}
            </Text>
            {isMe && (
              <View style={[styles.youPill, { backgroundColor: COLORS.gold }]}>
                <Text style={styles.youText}>YOU</Text>
              </View>
            )}
          </View>
          <Text style={[styles.university, { color: colors.textMuted }]} numberOfLines={1}>
            {formatUniversity(item.university)}
          </Text>
        </View>

        <View
          style={[
            styles.scoreContainer,
            {
              backgroundColor: isDark ? 'rgba(212,175,55,0.12)' : '#FDF8E7',
              borderColor: colors.goldBorder,
            },
          ]}
        >
          <Icon name="flash" size={13} color={isDark ? COLORS.gold : '#8C6A11'} />
          <Text style={[styles.scoreText, { color: goldText }]}>
            {(item.score || 0).toFixed(0)}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <FluidBackground variant="royal">
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.gold} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading Leaderboard...
          </Text>
        </View>
      </FluidBackground>
    );
  }

  return (
    <FluidBackground variant="royal">
      <View style={styles.innerWrap}>
        <View style={styles.header}>
          <RoyalBadge title="POWER RANKINGS" icon="trophy" variant="gold" size="small" style={{ marginBottom: 10 }} />
          <Text style={[styles.title, { color: colors.textPrimary }]}>Hall of Fame</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Climb the board with Vibes, Flicks, and campus sparks.
          </Text>
        </View>

        <FlatList
          data={rankedUsers.slice(Math.min(3, rankedUsers.length))}
          keyExtractor={(item) => item._id}
          renderItem={({ item, index }) => renderItem({ item, index: index + Math.min(3, rankedUsers.length) })}
          ListHeaderComponent={renderPodium}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            rankedUsers.length === 0 ? (
              <AnimatedGlassCard variant="royal" style={styles.emptyCard}>
                <Icon name="trophy-outline" size={48} color={COLORS.gold} />
                <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No rankings yet</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 13, marginTop: 4, textAlign: 'center' }}>
                  Share a Flick or Vibe to claim the #1 spot on Flayra!
                </Text>
              </AnimatedGlassCard>
            ) : null
          }
        />

        {/* Standing + Working Boost Footer */}
        {myRankData && (
          <View
            style={[
              styles.myRankFooter,
              {
                backgroundColor: isDark ? 'rgba(18, 17, 22, 0.96)' : '#FFFFFF',
                borderColor: colors.goldBorder,
              },
            ]}
          >
            <View style={styles.myRankInfo}>
              <LinearGradient colors={['#F5E298', '#D4AF37']} style={styles.myRankBadge}>
                <Text style={styles.myRankText}>#{myRankData.rank}</Text>
              </LinearGradient>
              <View style={{ marginLeft: 12 }}>
                <Text style={[styles.myLabel, { color: colors.textMuted }]}>YOUR STANDING</Text>
                <Text style={[styles.myStats, { color: colors.textPrimary }]}>
                  {(myRankData.score || 0).toFixed(0)} Power Score
                </Text>
              </View>
            </View>
            <TouchableOpacity activeOpacity={0.85} onPress={() => setBoostOpen(true)}>
              <LinearGradient
                colors={[COLORS.primaryLight || '#FB7185', COLORS.primary || '#F43F5E']}
                style={styles.boostBtn}
              >
                <Icon name="rocket" size={15} color="#FFFFFF" />
                <Text style={styles.boostText}>Boost</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {/* Cross-platform Boost Action Modal (works reliably on Web & Mobile) */}
        <Modal visible={boostOpen} transparent animationType="fade" onRequestClose={() => setBoostOpen(false)}>
          <View style={styles.modalBackdrop}>
            <View style={[styles.modalCard, { backgroundColor: isDark ? '#141418' : '#FFFFFF', borderColor: colors.goldBorder }]}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={[styles.modalEyebrow, { color: goldText }]}>CLIMB THE BOARD</Text>
                  <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Boost Your Power Score</Text>
                </View>
                <TouchableOpacity onPress={() => setBoostOpen(false)}>
                  <Icon name="close" size={22} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              {[
                {
                  icon: 'videocam',
                  title: 'Upload a Flick',
                  sub: 'Earn high visibility & bonus score',
                  route: 'ReelsUpload',
                },
                {
                  icon: 'images',
                  title: 'Post a Vibe',
                  sub: 'Share photos or moments with followers',
                  route: 'PostsFeed',
                },
                {
                  icon: 'person',
                  title: 'Complete Your Profile',
                  sub: 'Add photos, aura & traits for higher ranking',
                  route: 'Profile',
                },
                {
                  icon: 'megaphone',
                  title: 'Spark on Echo Wall',
                  sub: 'Get Respect & Hypes from your campus',
                  route: 'CampusWall',
                },
              ].map((action) => (
                <TouchableOpacity
                  key={action.route}
                  activeOpacity={0.8}
                  style={[styles.boostOption, { borderColor: colors.glassBorder, backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : '#F8F5EC' }]}
                  onPress={() => {
                    setBoostOpen(false);
                    navigation.navigate(action.route);
                  }}
                >
                  <View style={[styles.boostIconWrap, { backgroundColor: 'rgba(212,175,55,0.16)' }]}>
                    <Icon name={action.icon} size={18} color={COLORS.gold} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 14 }}>
                      {action.title}
                    </Text>
                    <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 1 }}>
                      {action.sub}
                    </Text>
                  </View>
                  <Icon name="chevron-forward" size={18} color={goldText} />
                </TouchableOpacity>
              ))}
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
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 14, fontSize: 14, fontWeight: '700' },
  header: { paddingTop: Platform.OS === 'ios' ? 54 : 30, paddingHorizontal: 20, paddingBottom: 14 },
  title: { fontSize: 30, fontWeight: '900', letterSpacing: -0.5 },
  subtitle: { fontSize: 13, marginTop: 4, fontWeight: '500' },
  podiumRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
    alignItems: 'flex-end',
  },
  podiumCard: { flex: 1, alignItems: 'center', padding: 14 },
  podiumFirst: { paddingVertical: 20 },
  medalPill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, marginBottom: 8 },
  medalText: { color: '#09090B', fontSize: 11, fontWeight: '900' },
  podiumName: { fontSize: 14, fontWeight: '800' },
  podiumUni: { fontSize: 10, marginTop: 2, marginBottom: 6 },
  podiumScore: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, borderWidth: 1 },
  listContent: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 190 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 10,
  },
  rankText: { width: 34, fontSize: 14, fontWeight: '900', textAlign: 'center' },
  avatar: { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, marginLeft: 4 },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  infoContainer: { flex: 1, marginLeft: 12 },
  name: { fontSize: 15, fontWeight: '800' },
  youPill: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  youText: { color: '#09090B', fontSize: 9, fontWeight: '900' },
  university: { fontSize: 12, marginTop: 2 },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  scoreText: { fontSize: 13, fontWeight: '900' },
  emptyCard: { padding: 36, alignItems: 'center', marginTop: 20 },
  emptyTitle: { fontSize: 18, fontWeight: '800', marginTop: 12 },
  myRankFooter: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: Platform.OS === 'ios' ? 104 : 96,
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...SHADOWS.royalCard,
  },
  myRankInfo: { flexDirection: 'row', alignItems: 'center' },
  myRankBadge: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  myRankText: { color: '#09090B', fontWeight: '900', fontSize: 15 },
  myLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  myStats: { fontSize: 15, fontWeight: '900' },
  boostBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
  },
  boostText: { color: '#FFFFFF', fontWeight: '900', fontSize: 13 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  modalEyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.6 },
  modalTitle: { fontSize: 20, fontWeight: '900', marginTop: 2 },
  boostOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  boostIconWrap: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
