import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Image, Platform, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import api from '../../config/api';
import { COLORS, SHADOWS } from '../../theme/designSystem';
import useAuthStore from '../../store/authStore';
import { useAppTheme } from '../../store/themeStore';
import { Alert } from 'react-native';
import { getSafePhotoUri } from '../../config/profileOptions';
import FluidBackground from '../../components/ui/FluidBackground';
import RoyalBadge from '../../components/ui/RoyalBadge';

const formatUniversity = (uni = '') => {
  return String(uni).replace(/\buniversity\s+university\b/gi, 'University').trim();
};

export default function RankingsScreen() {
  const { user: currentUser } = useAuthStore();
  const navigation = useNavigation();
  const { colors, isDark } = useAppTheme();
  const [rankedUsers, setRankedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [myRankData, setMyRankData] = useState(null);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      fetchRankings();
    }
  }, [isFocused]);

  const fetchRankings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/user/rankings');
      const data = response.data;
      setRankedUsers(data);

      const myIndex = data.findIndex(u => u._id === (currentUser?.id || currentUser?._id));
      if (myIndex !== -1) {
        setMyRankData({ ...data[myIndex], rank: myIndex + 1 });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item, index }) => {
    const isTop3 = index < 3;
    const isMe = item._id === (currentUser?.id || currentUser?._id);
    const rankColors = [
      ['#F5E298', '#B89228'],
      ['#E2E8F0', '#64748B'],
      ['#D97706', '#78350F'],
    ];

    return (
      <View
        style={[
          styles.row,
          {
            backgroundColor: isDark ? 'rgba(20, 18, 24, 0.9)' : '#FFFFFF',
            borderColor: isMe
              ? colors.gold
              : isDark
                ? 'rgba(255,255,255,0.08)'
                : 'rgba(17,17,21,0.08)',
          },
          isTop3 && { borderWidth: 1.5 },
        ]}
      >
        <View style={styles.rankBadge}>
          {isTop3 ? (
            <LinearGradient colors={rankColors[index]} style={styles.crownContainer}>
              <Icon name={index === 0 ? 'ribbon' : 'trophy'} size={14} color="#09090B" />
            </LinearGradient>
          ) : (
            <Text style={[styles.rankText, { color: colors.textMuted }]}>{index + 1}</Text>
          )}
        </View>

        <View style={styles.avatarWrapper}>
          {getSafePhotoUri(item.profilePhotos) ? (
            <Image
              source={{ uri: getSafePhotoUri(item.profilePhotos) }}
              style={[
                styles.avatar,
                {
                  borderColor: isTop3 ? rankColors[index][0] : colors.goldBorder,
                  borderWidth: isTop3 ? 2.5 : 1.5,
                },
              ]}
            />
          ) : (
            <LinearGradient
              colors={isTop3 ? rankColors[index] : ['#F5E298', '#B89228']}
              style={[
                styles.avatar,
                {
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderColor: isTop3 ? rankColors[index][0] : colors.goldBorder,
                  borderWidth: isTop3 ? 2.5 : 1.5,
                },
              ]}
            >
              <Text style={{ color: '#09090B', fontSize: 22, fontWeight: '900' }}>
                {(item.firstName || 'F').charAt(0).toUpperCase()}
              </Text>
            </LinearGradient>
          )}
          {isMe && (
            <View style={[styles.meIndicator, { backgroundColor: colors.gold }]}>
              <Text style={styles.meIndicatorText}>YOU</Text>
            </View>
          )}
        </View>

        <View style={styles.infoContainer}>
          <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
            {item.firstName} {item.lastName}
          </Text>
          <Text style={[styles.university, { color: colors.textMuted }]} numberOfLines={1}>
            {formatUniversity(item.university)}
          </Text>
        </View>

        <View
          style={[
            styles.scoreContainer,
            {
              backgroundColor: isDark ? 'rgba(212,175,55,0.12)' : 'rgba(184,146,40,0.14)',
              borderColor: colors.goldBorder,
            },
          ]}
        >
          <Icon name="flash" size={14} color={isDark ? COLORS.gold : '#8C6A11'} />
          <Text style={[styles.scoreText, { color: isDark ? COLORS.goldLight : '#5E4609' }]}>
            {item.score.toFixed(0)}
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
            Loading Campus Rankings...
          </Text>
        </View>
      </FluidBackground>
    );
  }

  return (
    <FluidBackground variant="royal">
      <View style={styles.innerWrap}>
        <View style={styles.header}>
          <View>
            <RoyalBadge title="GLOBAL CAMPUS BOARD" icon="trophy" variant="gold" size="small" style={{ marginBottom: 10 }} />
            <Text style={[styles.title, { color: colors.textPrimary }]}>Hall of Fame</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              The most influential students on Flayra
            </Text>
          </View>
        </View>

        <FlatList
          data={rankedUsers}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Icon name="trophy-outline" size={56} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No rankings yet</Text>
            </View>
          }
        />

        {myRankData && (
          <View
            style={[
              styles.myRankFooter,
              {
                backgroundColor: isDark ? 'rgba(20, 18, 24, 0.96)' : '#FFFFFF',
                borderColor: colors.goldBorder,
              },
            ]}
          >
            <View style={styles.myRankInfo}>
              <View style={[styles.myRankBadge, { backgroundColor: colors.gold }]}>
                <Text style={styles.myRankText}>#{myRankData.rank}</Text>
              </View>
              <View style={{ marginLeft: 14 }}>
                <Text style={[styles.myName, { color: colors.textMuted }]}>YOUR STANDING</Text>
                <Text style={[styles.myStats, { color: colors.textPrimary }]}>
                  {myRankData.score.toFixed(0)} Power Score
                </Text>
              </View>
            </View>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.boostBtn, { backgroundColor: colors.primary }]}
              onPress={() => {
                Alert.alert(
                  'Boost Your Score',
                  'Upload a Reel, complete your profile, or join a community to climb the campus leaderboard!',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Upload Reel', onPress: () => navigation.navigate('ReelsUpload') },
                  ]
                );
              }}
            >
              <Icon name="rocket" size={16} color={COLORS.white} />
              <Text style={styles.boostText}>Boost</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </FluidBackground>
  );
}

const styles = StyleSheet.create({
  innerWrap: {
    flex: 1,
    width: '100%',
    ...Platform.select({
      web: { maxWidth: 820, alignSelf: 'center' },
    }),
  },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 14, fontSize: 14, fontWeight: '700' },
  header: { paddingTop: 52, paddingHorizontal: 22, paddingBottom: 16 },
  title: { fontSize: 32, fontWeight: '900', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, marginTop: 4, fontWeight: '500' },
  listContent: { paddingHorizontal: 20, paddingTop: 6, paddingBottom: 200 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    ...SHADOWS.light,
  },
  rankBadge: { width: 38, alignItems: 'center' },
  rankText: { fontSize: 16, fontWeight: '900' },
  crownContainer: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarWrapper: { position: 'relative', marginLeft: 4 },
  avatar: { width: 56, height: 56, borderRadius: 28 },
  meIndicator: {
    position: 'absolute',
    bottom: -6,
    left: 6,
    right: 6,
    borderRadius: 8,
    paddingVertical: 2,
    alignItems: 'center',
  },
  meIndicatorText: { color: '#09090B', fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  infoContainer: { flex: 1, marginLeft: 16 },
  name: { fontSize: 17, fontWeight: '800', marginBottom: 2 },
  university: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  scoreText: { fontWeight: '900', fontSize: 15, marginLeft: 4 },
  myRankFooter: {
    position: 'absolute',
    bottom: 100, // cleanly above floating bottom tab bar
    left: 20,
    right: 20,
    height: 74,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    borderRadius: 20,
    borderWidth: 1,
    ...SHADOWS.medium,
  },
  myRankInfo: { flexDirection: 'row', alignItems: 'center' },
  myRankBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  myRankText: { color: '#09090B', fontWeight: '900', fontSize: 17 },
  myName: { fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  myStats: { fontSize: 17, fontWeight: '900' },
  boostBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  boostText: { color: COLORS.white, fontWeight: '800', fontSize: 13 },
  emptyWrap: { alignItems: 'center', marginTop: 80 },
  emptyText: { marginTop: 12, fontSize: 16, fontWeight: '700' },
});
