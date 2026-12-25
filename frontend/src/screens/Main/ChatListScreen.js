import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Image, ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused } from '@react-navigation/native';
import api from '../../config/api';
import useAuthStore from '../../store/authStore';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, SHADOWS, TYPOGRAPHY, SPACING, SIZES, ANIMATION } from '../../theme/designSystem';
import FluidBackground from '../../components/ui/FluidBackground';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import ParticleBackground from '../../components/ui/ParticleBackground';
import SoundService from '../../services/SoundService';
import { MotiView } from 'moti';
import HapticService from '../../services/HapticService';
import RoyalBadge from '../../components/ui/RoyalBadge';
import { useAppTheme } from '../../store/themeStore';

export default function ChatListScreen({ navigation }) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();
  const { user } = useAuthStore();
  const { colors, isDark } = useAppTheme();

  useEffect(() => {
    if (isFocused && (user?.id || user?._id)) {
      fetchMatches();
    }
  }, [isFocused]);

  const fetchMatches = async () => {
    try {
      const response = await api.get('/match');
      setMatches(response.data);
    } catch (error) {
      console.error("Error fetching matches:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item, index }) => {
    const { otherUser, matchId } = item;
    if (!otherUser) return null;

    return (
      <MotiView
        from={{ opacity: 0, translateY: 15 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ delay: index * 70, ...ANIMATION.spring.royal }}
      >
        <TouchableOpacity 
          activeOpacity={0.75}
          onPress={() => {
            HapticService.lightImpact();
            SoundService.playTap();
            navigation.navigate('ChatRoom', { matchId, otherUser });
          }}
        >
          <AnimatedGlassCard style={styles.chatRow} variant="royal">
            <View style={styles.avatarWrapper}>
              {otherUser.profilePhotos && otherUser.profilePhotos.length > 0 ? (
                <Image source={{ uri: otherUser.profilePhotos[0] }} style={styles.avatarImage} />
              ) : (
                <View style={styles.placeholderAvatar}>
                  <Icon name="person" size={24} color={COLORS.gold} />
                </View>
              )}
              <View style={styles.onlineIndicator} />
            </View>
            <View style={styles.chatDetails}>
              <View style={styles.nameRow}>
                <View style={styles.nameBadgeWrap}>
                  <Text style={styles.name} numberOfLines={1}>{otherUser.firstName} {otherUser.lastName}</Text>
                  {otherUser.isVerified && (
                    <Icon name="shield-checkmark" size={14} color={COLORS.gold} style={{ marginLeft: 4 }} />
                  )}
                </View>
                <Text style={styles.timeText}>Active</Text>
              </View>
              <Text style={styles.lastMsg} numberOfLines={1}>
                {item.lastMessage || 'Enter the conversation... 👑'}
              </Text>
            </View>
            <Icon name="chevron-forward" size={16} color={COLORS.gold} style={{marginLeft: 8}} />
          </AnimatedGlassCard>
        </TouchableOpacity>
      </MotiView>
    );
  };

  if (loading) {
    return (
      <FluidBackground variant="royal">
        <View style={styles.centerContainer}>
          <ActivityIndicator color={COLORS.gold} size="large" />
        </View>
      </FluidBackground>
    );
  }

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../../../assets/images/chat_lounge_bg.jpg')}
        style={StyleSheet.absoluteFillObject}
        resizeMode="cover"
      >
        <LinearGradient
          colors={
            isDark
              ? ['rgba(7,7,9,0.75)', 'rgba(7,7,9,0.9)', '#070709']
              : ['rgba(247,246,242,0.88)', 'rgba(247,246,242,0.95)', '#F7F6F2']
          }
          style={StyleSheet.absoluteFillObject}
        />
        <ParticleBackground count={isDark ? 12 : 4} color={colors.gold} />

        <MotiView 
          from={{ opacity: 0, translateY: -20 }} 
          animate={{ opacity: 1, translateY: 0 }}
          transition={ANIMATION.spring.royal}
          style={[styles.header, styles.innerWrap]}
        >
          <View>
            <Text style={[styles.royalLabel, { color: isDark ? COLORS.gold : '#7A5C12' }]}>PRIVATE MESSAGES</Text>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Whispers</Text>
          </View>
          <RoyalBadge title="ENCRYPTED" icon="lock-closed" variant="gold" size="small" />
        </MotiView>
        
        {matches.length === 0 ? (
          <MotiView 
            from={{ opacity: 0, scale: 0.94 }} 
            animate={{ opacity: 1, scale: 1 }} 
            transition={ANIMATION.spring.royal}
            style={[styles.centerContainer, styles.innerWrap]}
          >
            <AnimatedGlassCard style={styles.emptyCard} variant="royal">
              <View style={styles.emptyIconWrap}>
                <Icon name="chatbubbles" size={40} color={isDark ? COLORS.gold : '#8C6A11'} />
              </View>
              <Text style={[styles.emptyText, { color: colors.textPrimary }]}>No Whispers yet</Text>
              <Text style={[styles.emptySubText, { color: colors.textSecondary }]}>
                Connect with students on Pulse to unlock private encrypted Whispers.
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.emptyCta}
                onPress={() => navigation.navigate('Discover')}
              >
                <LinearGradient colors={['#F5E298', '#D4AF37']} style={styles.emptyCtaInner}>
                  <Icon name="flame" size={16} color="#09090B" />
                  <Text style={styles.emptyCtaText}>Explore Pulse</Text>
                </LinearGradient>
              </TouchableOpacity>
            </AnimatedGlassCard>
          </MotiView>
        ) : (
          <FlatList
            data={matches}
            keyExtractor={(item) => item.matchId}
            renderItem={renderItem}
            contentContainerStyle={[styles.listContent, styles.innerWrap]}
            showsVerticalScrollIndicator={false}
          />
        )}
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  innerWrap: { width: '100%', maxWidth: 680, marginLeft: 'auto', marginRight: 'auto' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: SPACING.xl },
  header: { 
    paddingTop: 56, 
    paddingHorizontal: SPACING.xl, 
    paddingBottom: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  royalLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 2, color: COLORS.gold, marginBottom: 2 },
  headerTitle: { ...TYPOGRAPHY.h1, fontSize: 30, color: COLORS.white, letterSpacing: -0.5 },
  listContent: { paddingHorizontal: SPACING.lg, paddingBottom: 110, gap: SPACING.xs },
  chatRow: { 
    flexDirection: 'row', 
    padding: SPACING.md, 
    alignItems: 'center', 
    marginBottom: SPACING.xs,
    borderRadius: SIZES.radiusLarge,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.18)',
  },
  avatarWrapper: { width: 52, height: 52, borderRadius: 26, marginRight: SPACING.md, position: 'relative' },
  avatarImage: { width: 52, height: 52, borderRadius: 26, backgroundColor: COLORS.surface, borderWidth: 1.5, borderColor: COLORS.goldBorder },
  placeholderAvatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(212, 175, 55, 0.1)', justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.goldBorder },
  onlineIndicator: { position: 'absolute', bottom: 0, right: 0, width: 13, height: 13, borderRadius: 6.5, backgroundColor: COLORS.accentEmerald, borderWidth: 2, borderColor: '#070709' },
  chatDetails: { flex: 1 },
  nameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  nameBadgeWrap: { flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 },
  name: { ...TYPOGRAPHY.h3, fontSize: 16, color: COLORS.white, fontWeight: '700' },
  timeText: { fontSize: 11, color: COLORS.gold, fontWeight: '700', letterSpacing: 0.5 },
  lastMsg: { ...TYPOGRAPHY.body, color: COLORS.textSecondary, fontSize: 13 },
  emptyCard: { padding: SPACING.xl, alignItems: 'center', width: '100%', borderWidth: 1, borderColor: COLORS.goldBorder },
  emptyIconWrap: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(212, 175, 55, 0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.lg, borderWidth: 1, borderColor: COLORS.goldBorder },
  emptyText: { ...TYPOGRAPHY.h2, color: COLORS.white, letterSpacing: 0.5, marginBottom: SPACING.xs },
  emptySubText: { ...TYPOGRAPHY.body, color: COLORS.textMuted, textAlign: 'center', lineHeight: 22, fontSize: 14, maxWidth: 340 },
  emptyCta: { marginTop: 22, borderRadius: 999, overflow: 'hidden' },
  emptyCtaInner: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 22, paddingVertical: 12, borderRadius: 999 },
  emptyCtaText: { color: '#09090B', fontWeight: '800', fontSize: 14 },
});
