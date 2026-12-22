import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import api from '../../config/api';
import { DEFAULT_AVATAR } from '../../config/constants';

const MyCrushhListScreen = ({ navigation }) => {
  const [crushhList, setCrushhList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyCrushhList();
  }, []);

  const fetchMyCrushhList = async () => {
    try {
      setLoading(true);
      const response = await api.get('/crushh/my-list');
      setCrushhList(response.data);
    } catch (error) {
      console.error('Error fetching crushh list:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => {
    const user = item.targetUser;
    if (!user) return null; // In case the user was deleted

    return (
      <TouchableOpacity 
        style={styles.card}
        onPress={() => navigation.navigate('OtherProfile', { userId: user._id })}
      >
        <Image 
          source={user.profilePhotos?.[0] ? { uri: user.profilePhotos[0] } : DEFAULT_AVATAR} 
          style={styles.avatar} 
        />
        <View style={styles.userInfo}>
          <Text style={styles.name}>{user.firstName} {user.lastName}</Text>
          <Text style={styles.details}>{user.university} • {user.branch}</Text>
          <View style={styles.semesterBadge}>
            <Text style={styles.semesterText}>Voted in {item.semester}</Text>
          </View>
        </View>
        <Ionicons name="heart" size={24} color="#FF6B6B" />
      </TouchableOpacity>
    );
  };

  return (
    <LinearGradient colors={['#1a0b2e', '#000000']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Crushh List</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.infoBox}>
        <Ionicons name="lock-closed" size={16} color="#B0A8B9" />
        <Text style={styles.infoText}>This list is completely private. Only you can see who you&apos;ve voted for.</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#FF6B6B" style={{ marginTop: 50 }} />
      ) : crushhList.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="heart-half-outline" size={64} color="#B0A8B9" />
          <Text style={styles.emptyText}>You haven&apos;t crushh voted anyone yet!</Text>
        </View>
      ) : (
        <FlatList
          data={crushhList}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
        />
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  backButton: {
    padding: 5,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    padding: 15,
    marginHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 107, 0.3)',
  },
  infoText: {
    color: '#B0A8B9',
    fontSize: 13,
    marginLeft: 10,
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 15,
    borderRadius: 16,
    marginBottom: 15,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#FF6B6B',
  },
  userInfo: {
    flex: 1,
    marginLeft: 15,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  details: {
    fontSize: 14,
    color: '#B0A8B9',
    marginBottom: 6,
  },
  semesterBadge: {
    backgroundColor: 'rgba(157, 78, 221, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  semesterText: {
    color: '#9D4EDD',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#B0A8B9',
    fontSize: 16,
    marginTop: 15,
  }
});

export default MyCrushhListScreen;
