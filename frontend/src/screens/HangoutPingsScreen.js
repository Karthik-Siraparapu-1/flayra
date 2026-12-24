import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, Alert, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import api from '../config/api';
import socketService from '../services/socketService';
import { useAppTheme } from '../store/themeStore';
import { COLORS } from '../theme/designSystem';
import useAuthStore from '../store/authStore';
import { getSafePhotoUri } from '../config/profileOptions';
import FluidBackground from '../components/ui/FluidBackground';
import AnimatedGlassCard from '../components/ui/AnimatedGlassCard';

export default function HangoutPingsScreen({ navigation }) {
  const { user } = useAuthStore();
  const { colors, isDark } = useAppTheme();
  const [pings, setPings] = useState([]);
  const [loading, setLoading] = useState(true);
  const borderSubtle = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(17,17,21,0.12)';

  useEffect(() => {
    fetchPings();
    const userId = user?.id || user?._id;
    const handleInterest = () => fetchPings();
    let boundSocket = null;
    const eventName = `hangout_interest_${userId}`;
    const unsubscribe = userId
      ? socketService.onReady((sock) => {
          boundSocket = sock;
          sock.on(eventName, handleInterest);
        })
      : () => {};

    return () => {
      unsubscribe();
      boundSocket?.off(eventName, handleInterest);
    };
  }, [user?.id, user?._id]);

  const fetchPings = async () => {
    try {
      const res = await api.get('/hangout/my-pings');
      setPings(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (pingId, acceptedUserId) => {
    try {
      await api.post('/hangout/accept', { pingId, acceptedUserId });
      Alert.alert('Matched!', 'You are now matched to hang out!');
      navigation.navigate('BottomTabs', { screen: 'Chats' });
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Could not accept user.');
    }
  };

  const renderInterestedUser = (item, pingId) => {
    const uri = getSafePhotoUri(item.profilePhotos);
    return (
      <View
        style={[
          styles.userCard,
          { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : '#F5F4F0', borderColor: borderSubtle },
        ]}
      >
        {uri ? (
          <Image source={{ uri }} style={styles.avatar} />
        ) : (
          <LinearGradient colors={['#F5E298', '#B89228']} style={[styles.avatar, styles.avatarCenter]}>
            <Text style={{ color: '#09090B', fontWeight: '900', fontSize: 18 }}>
              {(item.firstName || 'F').charAt(0).toUpperCase()}
            </Text>
          </LinearGradient>
        )}
        <View style={styles.userInfo}>
          <Text style={[styles.userName, { color: colors.textPrimary }]}>
            {item.firstName}, {item.age}
          </Text>
          <Text style={[styles.userBio, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.bio || 'Wants to hang out!'}
          </Text>
        </View>
        <TouchableOpacity style={[styles.acceptBtn, { backgroundColor: colors.gold }]} onPress={() => handleAccept(pingId, item._id)}>
          <Text style={styles.acceptBtnText}>Accept</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderPing = ({ item }) => (
    <AnimatedGlassCard variant="royal" style={styles.pingCard}>
      <View style={[styles.pingHeader, { borderBottomColor: borderSubtle }]}>
        <View style={styles.pingActivity}>
          <Icon name="location" size={16} color={colors.gold} />
          <Text style={[styles.pingActivityText, { color: colors.textPrimary }]}>{item.activityType}</Text>
        </View>
        <Text style={styles.pingTime}>Active</Text>
      </View>

      {item.interestedUsers.length === 0 ? (
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          No responses yet. We&apos;ll notify you when someone nearby says yes!
        </Text>
      ) : (
        <View>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Interested ({item.interestedUsers.length})
          </Text>
          {item.interestedUsers.map((u) => (
            <React.Fragment key={u._id}>{renderInterestedUser(u, item._id)}</React.Fragment>
          ))}
        </View>
      )}
    </AnimatedGlassCard>
  );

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
          <View style={{ marginLeft: 12 }}>
            <Text style={[styles.eyebrow, { color: isDark ? COLORS.gold : '#7A5C12' }]}>
              CAMPUS RADAR
            </Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>My Hangouts</Text>
          </View>
        </View>

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.gold} />
          </View>
        ) : (
          <FlatList
            data={pings}
            keyExtractor={(item) => item._id}
            renderItem={renderPing}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <AnimatedGlassCard variant="royal" style={styles.emptyCard}>
                <Icon name="cafe-outline" size={52} color={colors.gold} />
                <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                  No active broadcasts
                </Text>
                <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                  Start a coffee run, study session, or campus hangout ping to meet nearby students.
                </Text>
                <TouchableOpacity
                  style={styles.broadcastWrap}
                  onPress={() => navigation.navigate('CreateHangout')}
                >
                  <LinearGradient colors={['#F5E298', '#D4AF37']} style={styles.broadcastBtn}>
                    <Text style={styles.broadcastBtnText}>Start a Hangout</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </AnimatedGlassCard>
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
    ...Platform.select({ web: { maxWidth: 680, alignSelf: 'center' } }),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 54 : 24,
    paddingHorizontal: 20,
    paddingBottom: 16,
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
  title: { fontSize: 26, fontWeight: '900' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { paddingHorizontal: 20, paddingBottom: 60 },
  pingCard: { padding: 18, borderRadius: 20, marginBottom: 14 },
  pingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    marginBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  pingActivity: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pingActivityText: { fontSize: 16, fontWeight: '800' },
  pingTime: { fontSize: 11, color: COLORS.success, fontWeight: '800', textTransform: 'uppercase' },
  emptyText: { fontSize: 13, fontStyle: 'italic', textAlign: 'center', paddingVertical: 10 },
  sectionTitle: { fontSize: 12, fontWeight: '700', marginBottom: 8, textTransform: 'uppercase' },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
  avatar: { width: 46, height: 46, borderRadius: 23 },
  avatarCenter: { justifyContent: 'center', alignItems: 'center' },
  userInfo: { flex: 1, marginLeft: 12 },
  userName: { fontSize: 15, fontWeight: '800' },
  userBio: { fontSize: 12 },
  acceptBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  acceptBtnText: { color: '#09090B', fontWeight: '800', fontSize: 12 },
  emptyCard: { alignItems: 'center', padding: 36, marginTop: 40, borderRadius: 24 },
  emptyTitle: { fontSize: 20, fontWeight: '900', marginTop: 14, marginBottom: 6 },
  emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 20, maxWidth: 320, marginBottom: 22 },
  broadcastWrap: { borderRadius: 999, overflow: 'hidden' },
  broadcastBtn: { paddingHorizontal: 26, paddingVertical: 13 },
  broadcastBtnText: { color: '#09090B', fontWeight: '900', fontSize: 14 },
});
