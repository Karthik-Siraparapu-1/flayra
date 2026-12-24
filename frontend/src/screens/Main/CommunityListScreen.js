import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import api from '../../config/api';
import { COLORS, SHADOWS } from '../../theme/designSystem';
import { useAppTheme } from '../../store/themeStore';
import FluidBackground from '../../components/ui/FluidBackground';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import RoyalBadge from '../../components/ui/RoyalBadge';

export default function CommunityListScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchCommunities();
  }, []);

  const fetchCommunities = async () => {
    try {
      setLoading(true);
      const response = await api.get('/community');
      setCommunities(response.data);
    } catch (err) {
      console.error('Error fetching communities:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCommunities = communities.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const renderCommunityItem = ({ item }) => (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={() => navigation.navigate('CommunityDetail', { community: item })}
      style={styles.cardWrapper}
    >
      <AnimatedGlassCard variant="royal" style={styles.communityCard}>
        <View style={styles.avatarPlaceholder}>
          <LinearGradient
            colors={['#F5E298', '#B89228']}
            style={StyleSheet.absoluteFill}
          />
          <Icon name="people" size={24} color="#09090B" />
        </View>
        <View style={styles.cardInfo}>
          <View style={styles.cardHeader}>
            <Text style={[styles.communityName, { color: colors.textPrimary }]} numberOfLines={1}>
              {item.name}
            </Text>
            {item.type === 'College' && (
              <RoyalBadge title="Campus" icon="school-outline" variant="gold" size="small" style={{ marginLeft: 8 }} />
            )}
          </View>
          <Text style={[styles.lastMsg, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.lastMessage || 'No discussion yet. Start the conversation!'}
          </Text>
          <View style={styles.cardFooter}>
            <Icon name="person-outline" size={12} color={colors.textMuted} />
            <Text style={[styles.memberCount, { color: colors.textMuted }]}>
              {item.members?.length || 0} members
            </Text>
          </View>
        </View>
        <Icon name="chevron-forward" size={18} color={colors.gold} />
      </AnimatedGlassCard>
    </TouchableOpacity>
  );

  return (
    <FluidBackground variant="royal">
      <View style={styles.innerWrap}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.eyebrow, { color: isDark ? COLORS.gold : '#7A5C12' }]}>
              CAMPUS CIRCLES
            </Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Communities</Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.createBtn}
            onPress={() => navigation.navigate('CreateCommunity')}
          >
            <LinearGradient colors={['#F5E298', '#D4AF37']} style={styles.createBtnInner}>
              <Icon name="add" size={18} color="#09090B" />
              <Text style={styles.createBtnText}>Create</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <View
            style={[
              styles.searchBar,
              {
                backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#FFFFFF',
                borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(17,17,21,0.12)',
              },
            ]}
          >
            <Icon name="search-outline" size={18} color={colors.textMuted} />
            <TextInput
              placeholder="Search vibes, colleges, or topics..."
              placeholderTextColor={colors.textMuted}
              style={[styles.searchInput, { color: colors.textPrimary }]}
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color={colors.gold} size="large" />
          </View>
        ) : (
          <FlatList
            data={filteredCommunities}
            keyExtractor={(item) => item._id}
            renderItem={renderCommunityItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={() => (
              <AnimatedGlassCard variant="royal" style={styles.emptyCard}>
                <View style={styles.emptyIcon}>
                  <Icon name="people-outline" size={40} color={isDark ? COLORS.gold : '#8C6A11'} />
                </View>
                <Text style={[styles.emptyText, { color: colors.textPrimary }]}>
                  No communities yet
                </Text>
                <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                  Be the first to launch a club, study group, or hangout circle for your campus!
                </Text>
              </AnimatedGlassCard>
            )}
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
    ...Platform.select({
      web: { maxWidth: 820, alignSelf: 'center' },
    }),
  },
  header: {
    paddingTop: 52,
    paddingHorizontal: 22,
    paddingBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 2, marginBottom: 2 },
  title: { fontSize: 32, fontWeight: '900', letterSpacing: -0.5 },
  createBtn: { borderRadius: 999, overflow: 'hidden', ...SHADOWS.light },
  createBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
  },
  createBtnText: { color: '#09090B', fontWeight: '800', marginLeft: 4, fontSize: 13 },
  searchContainer: { paddingHorizontal: 22, marginBottom: 18 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 48,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    fontWeight: '500',
    ...Platform.select({
      web: { outlineStyle: 'none', outlineWidth: 0 },
    }),
  },
  listContent: { paddingHorizontal: 22, paddingBottom: 120 },
  cardWrapper: { marginBottom: 12 },
  communityCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 20 },
  avatarPlaceholder: {
    width: 52,
    height: 52,
    borderRadius: 16,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardInfo: { flex: 1, marginLeft: 14 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  communityName: { fontSize: 17, fontWeight: '800', flexShrink: 1 },
  lastMsg: { fontSize: 13, fontWeight: '500', marginBottom: 6 },
  cardFooter: { flexDirection: 'row', alignItems: 'center' },
  memberCount: { fontSize: 11, fontWeight: '700', marginLeft: 4 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyCard: { alignItems: 'center', padding: 36, marginTop: 40 },
  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(212,175,55,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyText: { fontSize: 20, fontWeight: '800', marginBottom: 6 },
  emptySubtext: { fontSize: 14, textAlign: 'center', lineHeight: 20, maxWidth: 320 },
});
