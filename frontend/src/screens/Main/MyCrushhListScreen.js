import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import api from '../../config/api';
import { useAppTheme } from '../../store/themeStore';
import { COLORS } from '../../theme/designSystem';
import { getSafePhotoUri } from '../../config/profileOptions';
import FluidBackground from '../../components/ui/FluidBackground';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import RoyalBadge from '../../components/ui/RoyalBadge';

const MyCrushhListScreen = ({ navigation }) => {
  const { colors, isDark } = useAppTheme();
  const [crushhList, setCrushhList] = useState([]);
  const [loading, setLoading] = useState(true);
  const borderSubtle = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(17,17,21,0.12)';
  const goldText = isDark ? COLORS.goldLight : '#6E520B';

  useEffect(() => {
    const fetchMyCrushhList = async () => {
      try {
        const response = await api.get('/crushh/my-list');
        setCrushhList(response.data || []);
      } catch (error) {
        console.error('Error fetching crushh list:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMyCrushhList();
  }, []);

  const renderItem = ({ item }) => {
    const target = item.targetUser;
    if (!target) return null;
    const photoUri = getSafePhotoUri(target.profilePhotos);

    return (
      <AnimatedGlassCard variant="royal" style={styles.card}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={[styles.avatar, { borderColor: colors.goldBorder }]} />
        ) : (
          <LinearGradient colors={['#F5E298', '#B89228']} style={[styles.avatar, styles.avatarCenter]}>
            <Text style={{ color: '#09090B', fontWeight: '900', fontSize: 20 }}>
              {(target.firstName || 'F').charAt(0).toUpperCase()}
            </Text>
          </LinearGradient>
        )}
        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.textPrimary }]}>
            {target.firstName} {target.lastName}
          </Text>
          <Text style={[styles.details, { color: colors.textSecondary }]}>
            {target.university} {target.branch ? `• ${target.branch}` : ''}
          </Text>
          <Text style={[styles.meta, { color: goldText }]}>
            Voted {item.semester} • {new Date(item.votedAt).toLocaleDateString()}
          </Text>
        </View>
        <Icon name="heart" size={20} color="#FF2A5E" />
      </AnimatedGlassCard>
    );
  };

  return (
    <FluidBackground variant="royal">
      <View style={styles.innerWrap}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[
              styles.backBtn,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF', borderColor: borderSubtle },
            ]}
          >
            <Icon name="chevron-back" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.eyebrow, { color: goldText }]}>PRIVATE ENCLAVE</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>My Crushh List</Text>
          </View>
          <RoyalBadge title="SECRET" icon="lock-closed" variant="gold" size="small" />
        </View>

        <View
          style={[
            styles.infoBanner,
            {
              backgroundColor: isDark ? 'rgba(212,175,55,0.08)' : 'rgba(184,146,40,0.12)',
              borderColor: colors.goldBorder,
            },
          ]}
        >
          <Icon name="shield-checkmark" size={16} color={colors.gold} />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>
            This list is completely private. Only you can see who you&apos;ve voted for.
          </Text>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.gold} />
          </View>
        ) : (
          <FlatList
            data={crushhList}
            keyExtractor={(item) => item._id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <AnimatedGlassCard variant="royal" style={styles.emptyCard}>
                <Icon name="heart-half-outline" size={50} color={colors.gold} />
                <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                  No Crushh votes yet
                </Text>
                <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                  Head to Discover and tap the crown heart to anonymously vote for someone you admire.
                </Text>
                <TouchableOpacity
                  style={styles.ctaWrap}
                  onPress={() => navigation.navigate('BottomTabs', { screen: 'Discover' })}
                >
                  <LinearGradient colors={['#F5E298', '#D4AF37']} style={styles.ctaBtn}>
                    <Icon name="flame" size={16} color="#09090B" />
                    <Text style={styles.ctaText}>Go to Discover</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </AnimatedGlassCard>
            }
          />
        )}
      </View>
    </FluidBackground>
  );
};

const styles = StyleSheet.create({
  innerWrap: {
    flex: 1,
    width: '100%',
    ...Platform.select({ web: { maxWidth: 680, alignSelf: 'center' } }),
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
  title: { fontSize: 24, fontWeight: '900' },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  infoText: { flex: 1, fontSize: 13, fontWeight: '500' },
  listContent: { paddingHorizontal: 20, paddingBottom: 60 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 18, marginBottom: 12 },
  avatar: { width: 54, height: 54, borderRadius: 27, borderWidth: 1.5 },
  avatarCenter: { justifyContent: 'center', alignItems: 'center' },
  info: { flex: 1, marginLeft: 14 },
  name: { fontSize: 16, fontWeight: '800' },
  details: { fontSize: 12, marginTop: 2 },
  meta: { fontSize: 11, fontWeight: '700', marginTop: 4 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyCard: { alignItems: 'center', padding: 36, marginTop: 32, borderRadius: 24 },
  emptyTitle: { fontSize: 20, fontWeight: '900', marginTop: 14, marginBottom: 6 },
  emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 20, maxWidth: 320, marginBottom: 22 },
  ctaWrap: { borderRadius: 999, overflow: 'hidden' },
  ctaBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 24, paddingVertical: 13 },
  ctaText: { color: '#09090B', fontWeight: '900', fontSize: 14 },
});

export default MyCrushhListScreen;
