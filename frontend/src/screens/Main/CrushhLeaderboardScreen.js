import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import api from '../../config/api';
import HapticService from '../../services/HapticService';
import SoundService from '../../services/SoundService';
import useAuthStore from '../../store/authStore';
import { useAppTheme } from '../../store/themeStore';
import { getSafePhotoUri } from '../../config/profileOptions';
import { COLORS, SHADOWS } from '../../theme/designSystem';
import FluidBackground from '../../components/ui/FluidBackground';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import RoyalBadge from '../../components/ui/RoyalBadge';

export default function CrushhLeaderboardScreen({ navigation }) {
  const { user } = useAuthStore();
  const { colors, isDark } = useAppTheme();
  const [timeframe, setTimeframe] = useState('all_time');
  const [filterType, setFilterType] = useState('global');
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  const goldText = isDark ? COLORS.goldLight : '#7A5C12';

  const fetchLeaderboard = useCallback(async () => {
    try {
      setLoading(true);
      const filterValue = filterType === 'university' ? (user?.university || '') : '';
      const response = await api.get(
        `/crushh/leaderboard?timeframe=${timeframe}&filterType=${filterType}&filterValue=${encodeURIComponent(filterValue)}`
      );
      setLeaderboard(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching Crownboard:', error);
      setLeaderboard([]);
    } finally {
      setLoading(false);
    }
  }, [timeframe, filterType, user?.university]);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  const topWoman = leaderboard.find((u) => u.gender === 'Female');
  const topMan = leaderboard.find((u) => u.gender === 'Male');

  const renderPodiumCard = (person, title, icon, accent) => {
    if (!person) return null;
    const avatarUri = getSafePhotoUri(person.profilePhotos);
    return (
      <AnimatedGlassCard variant="royal" style={styles.podiumCard}>
        <View style={[styles.crownBadge, { backgroundColor: accent }]}>
          <Icon name={icon} size={16} color="#09090B" />
        </View>
        {avatarUri ? (
          <Image source={{ uri: avatarUri }} style={[styles.podiumAvatar, { borderColor: accent }]} />
        ) : (
          <View style={[styles.podiumAvatar, styles.avatarFallback, { borderColor: accent, backgroundColor: accent }]}>
            <Text style={styles.avatarFallbackText}>
              {(person.firstName?.charAt(0) || 'F').toUpperCase()}
            </Text>
          </View>
        )}
        <Text style={[styles.podiumTitle, { color: accent }]}>{title}</Text>
        <Text style={[styles.podiumName, { color: colors.textPrimary }]} numberOfLines={1}>
          {person.firstName}
        </Text>
        <View style={[styles.votesChip, { borderColor: colors.goldBorder }]}>
          <Icon name="star" size={12} color={COLORS.gold} />
          <Text style={[styles.votesText, { color: goldText }]}>{person.crushhVotes || 0} Votes</Text>
        </View>
      </AnimatedGlassCard>
    );
  };

  const renderItem = ({ item, index }) => {
    const avatarUri = getSafePhotoUri(item.profilePhotos);
    const isTop = index < 3;
    const rankColor = index === 0 ? '#D4AF37' : index === 1 ? '#A1A1AA' : index === 2 ? '#D97706' : colors.textMuted;

    return (
      <AnimatedGlassCard variant="royal" style={styles.rankCard}>
        <View style={[styles.rankBadge, { borderColor: isTop ? rankColor : colors.glassBorder }]}>
          <Text style={[styles.rankNumber, { color: isTop ? rankColor : colors.textSecondary }]}>
            #{index + 1}
          </Text>
        </View>
        {avatarUri ? (
          <Image source={{ uri: avatarUri }} style={styles.listAvatar} />
        ) : (
          <View style={[styles.listAvatar, styles.avatarFallback, { backgroundColor: COLORS.gold }]}>
            <Text style={{ color: '#09090B', fontWeight: '900', fontSize: 16 }}>
              {(item.firstName?.charAt(0) || 'S').toUpperCase()}
            </Text>
          </View>
        )}
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.listName, { color: colors.textPrimary }]}>
            {item.firstName} {item.lastName}
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: 12 }} numberOfLines={1}>
            {item.university || 'Campus'}
          </Text>
        </View>
        <View style={[styles.votePill, { borderColor: colors.goldBorder }]}>
          <Icon name="star" size={13} color={COLORS.gold} />
          <Text style={[styles.votePillText, { color: goldText }]}>{item.crushhVotes || 0}</Text>
        </View>
      </AnimatedGlassCard>
    );
  };

  return (
    <FluidBackground variant="royal">
      <View style={styles.innerWrap}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => {
              SoundService.playTap();
              navigation.goBack();
            }}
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
            <Text style={[styles.eyebrow, { color: goldText }]}>HALL OF FAME</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Crownboard</Text>
          </View>
          <RoyalBadge title="PRESTIGE" icon="trophy" variant="gold" size="small" />
        </View>

        {/* Compact Centered Filter Pills */}
        <View style={styles.filtersRow}>
          <View style={[styles.segmented, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#FFFFFF', borderColor: colors.glassBorder }]}>
            {[
              { id: 'global', label: 'Global' },
              { id: 'university', label: 'My Campus' },
            ].map((t) => {
              const active = filterType === t.id;
              return (
                <TouchableOpacity
                  key={t.id}
                  onPress={() => {
                    HapticService.lightImpact();
                    SoundService.playTap();
                    setFilterType(t.id);
                  }}
                  style={[styles.segBtn, active && { backgroundColor: COLORS.gold }]}
                >
                  <Text style={[styles.segText, { color: active ? '#09090B' : colors.textSecondary }]}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={[styles.segmented, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#FFFFFF', borderColor: colors.glassBorder }]}>
            {[
              { id: 'all_time', label: 'All-Time' },
              { id: 'current_semester', label: 'This Term' },
            ].map((t) => {
              const active = timeframe === t.id;
              return (
                <TouchableOpacity
                  key={t.id}
                  onPress={() => {
                    HapticService.lightImpact();
                    SoundService.playTap();
                    setTimeframe(t.id);
                  }}
                  style={[styles.segBtn, active && { backgroundColor: COLORS.gold }]}
                >
                  <Text style={[styles.segText, { color: active ? '#09090B' : colors.textSecondary }]}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={COLORS.gold} />
          </View>
        ) : leaderboard.length === 0 ? (
          <View style={styles.center}>
            <AnimatedGlassCard variant="royal" style={styles.emptyCard}>
              <View style={[styles.emptyIconCircle, { borderColor: colors.goldBorder }]}>
                <Icon name="trophy" size={44} color={COLORS.gold} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                No Crowns Claimed Yet
              </Text>
              <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                Cast a secret Crushh vote on Pulse to crown your campus Queen and King!
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => navigation.navigate('Discover')}
              >
                <LinearGradient colors={['#F5E298', '#D4AF37']} style={styles.ctaBtn}>
                  <Icon name="flame" size={16} color="#09090B" />
                  <Text style={styles.ctaText}>Go to Pulse</Text>
                </LinearGradient>
              </TouchableOpacity>
            </AnimatedGlassCard>
          </View>
        ) : (
          <FlatList
            data={leaderboard}
            keyExtractor={(item) => item._id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              topWoman || topMan ? (
                <View style={styles.podiumRow}>
                  {renderPodiumCard(topWoman, 'CRUSHH QUEEN', 'star', '#D4AF37')}
                  {renderPodiumCard(topMan, 'CRUSHH KING', 'flash', '#60A5FA')}
                </View>
              ) : null
            }
          />
        )}
      </View>
    </FluidBackground>
  );
}

const styles = StyleSheet.create({
  innerWrap: {
    flex: 1,
    width: '100%',
    ...Platform.select({ web: { maxWidth: 820, marginLeft: 'auto', marginRight: 'auto' } }),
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
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 2 },
  title: { fontSize: 26, fontWeight: '900', letterSpacing: -0.3 },
  filtersRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  segmented: {
    flex: 1,
    minWidth: 170,
    flexDirection: 'row',
    borderRadius: 999,
    borderWidth: 1,
    padding: 3,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 999,
  },
  segText: { fontSize: 12, fontWeight: '800' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24, paddingBottom: 60 },
  emptyCard: {
    width: '100%',
    maxWidth: 440,
    alignItems: 'center',
    padding: 36,
  },
  emptyIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 1.5,
    backgroundColor: 'rgba(212,175,55,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  emptyTitle: { fontSize: 22, fontWeight: '900', marginBottom: 8, textAlign: 'center' },
  emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 22 },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 999,
    ...SHADOWS.glowGold,
  },
  ctaText: { color: '#09090B', fontWeight: '900', fontSize: 14 },
  listContent: { paddingHorizontal: 20, paddingBottom: 100 },
  podiumRow: { flexDirection: 'row', gap: 12, marginBottom: 18 },
  podiumCard: { flex: 1, alignItems: 'center', padding: 18 },
  crownBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  podiumAvatar: { width: 72, height: 72, borderRadius: 36, borderWidth: 2.5, marginBottom: 10 },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  avatarFallbackText: { color: '#09090B', fontSize: 26, fontWeight: '900' },
  podiumTitle: { fontSize: 10, fontWeight: '900', letterSpacing: 1.4, marginBottom: 4 },
  podiumName: { fontSize: 16, fontWeight: '800', marginBottom: 8 },
  votesChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  votesText: { fontSize: 11, fontWeight: '800' },
  rankCard: { flexDirection: 'row', alignItems: 'center', padding: 14, marginBottom: 10 },
  rankBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNumber: { fontSize: 13, fontWeight: '900' },
  listAvatar: { width: 44, height: 44, borderRadius: 22, marginLeft: 10 },
  listName: { fontSize: 15, fontWeight: '800' },
  votePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  votePillText: { fontSize: 13, fontWeight: '800' },
});
