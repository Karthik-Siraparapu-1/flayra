import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, Alert } from 'react-native';
import api from '../config/api';
import socketService from '../services/socketService';
import { COLORS, TYPOGRAPHY, SPACING } from '../theme/designSystem';
import { Ionicons } from '@expo/vector-icons';
import useAuthStore from '../store/authStore';
import { DEFAULT_AVATAR } from '../config/constants';

export default function HangoutPingsScreen({ navigation }) {
  const { user } = useAuthStore();
  const [pings, setPings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPings();

    const userId = user?.id || user?._id;
    const handleInterest = () => {
      fetchPings();
    };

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
      setPings(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (pingId, acceptedUserId) => {
    try {
      await api.post('/hangout/accept', { pingId, acceptedUserId });
      Alert.alert('Matched!', 'You are now matched to hangout!');
      // Navigate to chat
      navigation.navigate('Chats', { screen: 'ChatList' }); // Or direct to specific chat if needed
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Could not accept user.');
    }
  };

  const renderInterestedUser = (item, pingId) => (
    <View style={styles.userCard}>
      <Image source={item.profilePhotos?.[0] ? { uri: item.profilePhotos[0] } : DEFAULT_AVATAR} style={styles.avatar} />
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.firstName}, {item.age}</Text>
        <Text style={styles.userBio} numberOfLines={1}>{item.bio || 'Wants to hang out!'}</Text>
      </View>
      <TouchableOpacity style={styles.acceptBtn} onPress={() => handleAccept(pingId, item._id)}>
        <Text style={styles.acceptBtnText}>Accept</Text>
      </TouchableOpacity>
    </View>
  );

  const renderPing = ({ item }) => (
    <View style={styles.pingCard}>
      <View style={styles.pingHeader}>
        <View style={styles.pingActivity}>
          <Ionicons name="location" size={16} color={COLORS.primary} />
          <Text style={styles.pingActivityText}>{item.activityType}</Text>
        </View>
        <Text style={styles.pingTime}>Active</Text>
      </View>
      
      {item.interestedUsers.length === 0 ? (
        <Text style={styles.emptyText}>{"No responses yet. We'll notify you when someone is interested!"}</Text>
      ) : (
        <View style={styles.userList}>
          <Text style={styles.sectionTitle}>Interested ({item.interestedUsers.length})</Text>
          {item.interestedUsers.map(u => (
             <React.Fragment key={u._id}>
                {renderInterestedUser(u, item._id)}
             </React.Fragment>
          ))}
        </View>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Hangouts</Text>
      <FlatList
        data={pings}
        keyExtractor={item => item._id}
        renderItem={renderPing}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="cafe-outline" size={64} color={COLORS.lightGray} />
            <Text style={styles.emptyTitle}>No active broadcasts</Text>
            <TouchableOpacity style={styles.broadcastBtn} onPress={() => navigation.navigate('CreateHangout')}>
              <Text style={styles.broadcastBtnText}>Start a Hangout</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', padding: SPACING.md },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { ...TYPOGRAPHY.h2, marginBottom: SPACING.md, marginTop: SPACING.xl },
  pingCard: { backgroundColor: '#fff', borderRadius: 16, padding: SPACING.md, marginBottom: SPACING.md, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: { width: 0, height: 2 } },
  pingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md, paddingBottom: SPACING.sm, borderBottomWidth: 1, borderBottomColor: '#eee' },
  pingActivity: { flexDirection: 'row', alignItems: 'center' },
  pingActivityText: { ...TYPOGRAPHY.h4, marginLeft: 6, color: COLORS.primary },
  pingTime: { ...TYPOGRAPHY.caption, color: COLORS.success, fontWeight: 'bold' },
  emptyText: { ...TYPOGRAPHY.body, color: COLORS.gray, fontStyle: 'italic', textAlign: 'center', paddingVertical: SPACING.md },
  sectionTitle: { ...TYPOGRAPHY.subtitle, marginBottom: SPACING.sm },
  userList: { marginTop: SPACING.xs },
  userCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9f9f9', padding: SPACING.sm, borderRadius: 12, marginBottom: SPACING.sm },
  avatar: { width: 50, height: 50, borderRadius: 25 },
  userInfo: { flex: 1, marginLeft: 12 },
  userName: { ...TYPOGRAPHY.subtitle, fontWeight: 'bold' },
  userBio: { ...TYPOGRAPHY.caption, color: COLORS.gray },
  acceptBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  acceptBtnText: { color: '#fff', fontWeight: 'bold' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 },
  emptyTitle: { ...TYPOGRAPHY.h3, color: COLORS.gray, marginTop: 16, marginBottom: 24 },
  broadcastBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 30 },
  broadcastBtnText: { color: '#fff', fontWeight: 'bold', ...TYPOGRAPHY.subtitle }
});
