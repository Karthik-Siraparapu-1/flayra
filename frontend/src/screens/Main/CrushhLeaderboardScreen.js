import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, Animated, Platform, ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import api from '../../config/api';
import HapticService from '../../services/HapticService';
import SoundService from '../../services/SoundService';
import useAuthStore from '../../store/authStore';
import { COLORS, SHADOWS, SIZES, TYPOGRAPHY, SPACING } from '../../theme/designSystem';
import RoyalBadge from '../../components/ui/RoyalBadge';
import ParticleBackground from '../../components/ui/ParticleBackground';
import ConfettiOverlay from '../../components/ui/ConfettiOverlay';
import PulseRing from '../../components/ui/PulseRing';
import { DEFAULT_AVATAR } from '../../config/constants';

const CrushhLeaderboardScreen = ({ navigation }) => {
  const { user } = useAuthStore();
  const [timeframe, setTimeframe] = useState('all_time'); // 'all_time' or 'current_semester'
  const [filterType, setFilterType] = useState('global'); // 'global', 'university'
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const listAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchLeaderboard();
  }, [timeframe, filterType]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      listAnim.setValue(0);
      const filterValue = filterType === 'university' ? (user?.university || 'Flayra University') : '';
      const response = await api.get(`/crushh/leaderboard?timeframe=${timeframe}&filterType=${filterType}&filterValue=${encodeURIComponent(filterValue)}`);
      setLeaderboard(response.data);
      Animated.spring(listAnim, {
        toValue: 1,
        tension: 20,
        friction: 7,
        useNativeDriver: true,
      }).start();
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  // Find Top Man and Top Woman
  const topWoman = leaderboard.find(u => u.gender === 'Female');
  const topMan = leaderboard.find(u => u.gender === 'Male');

  const renderTopBadge = (topUser, title, icon, isQueen) => {
    if (!topUser) return null;
    return (
      <View style={styles.topBadgeContainer}>
        <View style={styles.crownBadge}>
          <LinearGradient 
            colors={isQueen ? [COLORS.goldLight, COLORS.gold, COLORS.goldDark] : ['#93C5FD', '#3B82F6', '#1E40AF']} 
            style={StyleSheet.absoluteFillObject} 
          />
          <Icon name={icon} size={18} color="#070709" />
        </View>
        <PulseRing size={96} color={isQueen ? COLORS.gold : '#3B82F6'} duration={2200}>
          <Image source={topUser.profilePhotos?.[0] ? { uri: topUser.profilePhotos[0] } : DEFAULT_AVATAR} style={styles.topAvatar} />
        </PulseRing>
        <Text style={styles.topTitle}>{title}</Text>
        <Text style={styles.topName}>{topUser.firstName}</Text>
        <View style={styles.votesChip}>
          <Icon name="star" size={12} color={COLORS.gold} />
          <Text style={styles.votesText}>{topUser.crushhVotes} Votes</Text>
        </View>
      </View>
    );
  };

  const renderItem = ({ item, index }) => {
    const isTopThree = index < 3;
    const rankColors = index === 0 
      ? [COLORS.goldLight, COLORS.gold] 
      : index === 1 
      ? ['#E4E4E7', '#A1A1AA'] 
      : index === 2 
      ? ['#FDBA74', '#B45309'] 
      : null;

    const itemStyle = {
      opacity: listAnim,
      transform: [{
        translateY: listAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [30, 0]
        })
      }]
    };

    return (
      <Animated.View style={itemStyle}>
        <TouchableOpacity 
          style={[styles.rankCard, isTopThree && styles.rankCardTopThree]} 
          activeOpacity={0.75}
          onPress={() => { 
            HapticService.lightImpact(); 
            SoundService.playTap();
            navigation.navigate('OtherProfile', { userId: item._id }); 
          }}
        >
          <View style={styles.rankNumberContainer}>
            {isTopThree ? (
              <LinearGradient colors={rankColors} style={styles.rankBadge}>
                <Text style={styles.rankNumberTop}>#{index + 1}</Text>
              </LinearGradient>
            ) : (
              <Text style={styles.rankNumber}>#{index + 1}</Text>
            )}
          </View>
          <Image source={item.profilePhotos?.[0] ? { uri: item.profilePhotos[0] } : DEFAULT_AVATAR} style={styles.listAvatar} />
          <View style={styles.listInfo}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.listName}>{item.firstName} {item.lastName}</Text>
              {item.isVerified && (
                <Icon name="shield-checkmark" size={14} color={COLORS.gold} style={{ marginLeft: 4 }} />
              )}
            </View>
            <Text style={styles.listDetails}>{item.university}</Text>
          </View>
          <View style={styles.listVotes}>
            <Text style={styles.listVotesNumber}>{item.crushhVotes}</Text>
            <Icon name="star" size={14} color={COLORS.gold} />
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../../../assets/images/leaderboard_bg.jpg')}
        style={[StyleSheet.absoluteFillObject, { width: '100%', height: '100%' }]}
        imageStyle={{ width: '100%', height: '100%', resizeMode: 'cover' }}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['rgba(7,7,9,0.7)', 'rgba(7,7,9,0.88)', '#070709']}
          style={StyleSheet.absoluteFillObject}
        />
        <ParticleBackground count={16} color={COLORS.gold} />
        <ConfettiOverlay visible={!loading && leaderboard.length > 0} duration={3500} />

        <View style={styles.header}>
          <TouchableOpacity onPress={() => { SoundService.playTap(); navigation.goBack(); }} style={styles.backButton}>
            <Icon name="chevron-back" size={26} color={COLORS.gold} />
          </TouchableOpacity>
          <View style={{ alignItems: 'center' }}>
            <Text style={styles.royalSubhead}>COURT OF HONOR</Text>
            <Text style={styles.headerTitle}>Crushh Hall of Fame</Text>
          </View>
          <RoyalBadge title="PRESTIGE" icon="trophy" variant="crown" size="small" />
        </View>

        <View style={styles.selectorsWrapper}>
          <View style={styles.tabsContainer}>
            <TouchableOpacity 
              style={[styles.tab, filterType === 'global' && styles.activeTab]}
              onPress={() => { SoundService.playTap(); HapticService.lightImpact(); setFilterType('global'); }}
            >
              <Text style={[styles.tabText, filterType === 'global' && styles.activeTabText]}>Global Realm</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tab, filterType === 'university' && styles.activeTab]}
              onPress={() => { SoundService.playTap(); HapticService.lightImpact(); setFilterType('university'); }}
            >
              <Text style={[styles.tabText, filterType === 'university' && styles.activeTabText]}>My Campus</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.tabsContainer}>
            <TouchableOpacity 
              style={[styles.tab, timeframe === 'all_time' && styles.activeTab]}
              onPress={() => { SoundService.playTap(); HapticService.lightImpact(); setTimeframe('all_time'); }}
            >
              <Text style={[styles.tabText, timeframe === 'all_time' && styles.activeTabText]}>All-Time Reign</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tab, timeframe === 'current_semester' && styles.activeTab]}
              onPress={() => { SoundService.playTap(); HapticService.lightImpact(); setTimeframe('current_semester'); }}
            >
              <Text style={[styles.tabText, timeframe === 'current_semester' && styles.activeTabText]}>This Term</Text>
            </TouchableOpacity>
          </View>
        </View>

        {loading ? (
          <View style={styles.centerLoading}>
            <ActivityIndicator size="large" color={COLORS.gold} />
          </View>
        ) : (
          <FlatList
            data={leaderboard}
            keyExtractor={(item) => item._id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              <View style={styles.heroesSection}>
                {renderTopBadge(topWoman, 'CRUSHH QUEEN', 'star', true)}
                {renderTopBadge(topMan, 'CRUSHH KING', 'flash', false)}
              </View>
            }
          />
        )}
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 56 : 46,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  royalSubhead: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
    color: COLORS.gold,
    textTransform: 'uppercase',
  },
  headerTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 20,
    letterSpacing: 0.5,
    color: COLORS.white,
  },
  backButton: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(212, 175, 55, 0.08)',
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
  },
  selectorsWrapper: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(212, 175, 55, 0.06)',
    borderRadius: 20,
    padding: 3,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.16)',
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 16,
  },
  activeTab: {
    backgroundColor: COLORS.gold,
    ...SHADOWS.glowGold,
  },
  tabText: {
    color: COLORS.textMuted,
    fontWeight: '700',
    fontSize: 11,
    letterSpacing: 0.5,
  },
  activeTabText: {
    color: '#070709',
    fontWeight: '800',
  },
  centerLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 60,
  },
  heroesSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: SPACING.md,
    marginBottom: SPACING.xs,
  },
  topBadgeContainer: {
    alignItems: 'center',
    width: '46%',
  },
  crownBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: -18,
    zIndex: 10,
    borderWidth: 2,
    borderColor: '#070709',
    overflow: 'hidden',
  },
  topAvatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
  },
  topTitle: {
    color: COLORS.gold,
    fontWeight: '800',
    fontSize: 11,
    marginTop: 8,
    textAlign: 'center',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  topName: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  votesChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(212, 175, 55, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
    marginTop: 4,
  },
  votesText: {
    color: COLORS.goldLight,
    fontWeight: '700',
    fontSize: 11,
    marginLeft: 4,
  },
  listContent: {
    paddingBottom: Platform.OS === 'ios' ? 110 : 95,
  },
  rankCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: SIZES.radiusMedium,
    backgroundColor: 'rgba(20, 18, 26, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.1)',
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.xs,
  },
  rankCardTopThree: {
    borderColor: 'rgba(212, 175, 55, 0.28)',
    backgroundColor: 'rgba(26, 22, 34, 0.75)',
  },
  rankNumberContainer: {
    width: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankNumberTop: {
    color: '#070709',
    fontWeight: '900',
    fontSize: 11,
  },
  rankNumber: {
    color: COLORS.textMuted,
    fontSize: 15,
    fontWeight: '800',
  },
  listAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    marginRight: 12,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
  },
  listInfo: {
    flex: 1,
  },
  listName: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },
  listDetails: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  listVotes: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
  },
  listVotesNumber: {
    color: COLORS.gold,
    fontWeight: '800',
    fontSize: 14,
    marginRight: 4,
  }
});

export default CrushhLeaderboardScreen;
