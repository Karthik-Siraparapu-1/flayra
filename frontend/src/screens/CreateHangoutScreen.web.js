import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, Alert, Switch, ScrollView } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING } from '../theme/designSystem';
import { Ionicons } from '@expo/vector-icons';
import api from '../config/api';
import { MapViewMock as MapView, MarkerMock as Marker } from '../mocks/WebMocks';
import * as Location from 'expo-location';

const ACTIVITIES = [
  { id: 'Temple', icon: 'partly-sunny', label: 'Temple' },
  { id: 'Market', icon: 'cart', label: 'Market' },
  { id: 'Park', icon: 'leaf', label: 'Park' },
  { id: 'Shopping', icon: 'pricetag', label: 'Shopping' },
  { id: 'Trip', icon: 'airplane', label: 'Trip' },
  { id: 'Hangout', icon: 'cafe', label: 'Hangout' },
];

export default function CreateHangoutScreen({ navigation }) {
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [durationMinutes, setDurationMinutes] = useState('30');
  const [useCurrentLocation, setUseCurrentLocation] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState({
    latitude: 37.78825,
    longitude: -122.4324,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const [loading, setLoading] = useState(false);

  // When they switch to custom location, try to get their current loc as a starting point
  const handleToggleLocation = async (value) => {
    setUseCurrentLocation(value);
    if (!value) {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          let location = await Location.getCurrentPositionAsync({});
          setSelectedLocation({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          });
        }
      } catch (err) {
        console.warn('Could not get current location for map default');
      }
    }
  };

  const handleBroadcast = async () => {
    if (!selectedActivity) {
      Alert.alert('Error', 'Please select an activity type');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        activityType: selectedActivity,
        durationMinutes: parseInt(durationMinutes, 10) || 30
      };

      if (!useCurrentLocation) {
        payload.location = {
          type: 'Point',
          coordinates: [selectedLocation.longitude, selectedLocation.latitude]
        };
      }

      await api.post('/hangout/ping', payload);
      Alert.alert('Success', 'Your Hangout Request has been broadcasted!');
      navigation.goBack();
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to broadcast hangout');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: SPACING.xxl }}>
      <Text style={styles.title}>Broadcast Hangout</Text>
      <Text style={styles.subtitle}>Let nearby users know what you are doing right now.</Text>

      <Text style={styles.sectionLabel}>Select Activity</Text>
      <View style={styles.activityGrid}>
        {ACTIVITIES.map(act => (
          <TouchableOpacity 
            key={act.id} 
            style={[styles.activityBox, selectedActivity === act.id && styles.activityBoxSelected]}
            onPress={() => setSelectedActivity(act.id)}
          >
            <Ionicons name={act.icon} size={28} color={selectedActivity === act.id ? COLORS.primary : COLORS.gray} />
            <Text style={[styles.activityText, selectedActivity === act.id && styles.activityTextSelected]}>{act.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionLabel}>Duration (Minutes)</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={durationMinutes}
        onChangeText={setDurationMinutes}
        placeholder="e.g. 30"
      />

      <View style={styles.locationToggleContainer}>
        <View>
          <Text style={styles.sectionLabel}>Use Current Location</Text>
          <Text style={styles.caption}>Turn off to select a different spot</Text>
        </View>
        <Switch
          value={useCurrentLocation}
          onValueChange={handleToggleLocation}
          trackColor={{ false: '#ccc', true: COLORS.primary }}
        />
      </View>

      {!useCurrentLocation && (
        <View style={styles.mapContainer}>
          <Text style={styles.caption}>Drag the map to select your location</Text>
          <MapView
            style={styles.map}
            initialRegion={selectedLocation}
            onRegionChangeComplete={(region) => setSelectedLocation(region)}
          >
            <Marker coordinate={{ latitude: selectedLocation.latitude, longitude: selectedLocation.longitude }} />
          </MapView>
        </View>
      )}

      <TouchableOpacity 
        style={[styles.broadcastButton, !selectedActivity && styles.broadcastButtonDisabled]} 
        onPress={handleBroadcast}
        disabled={!selectedActivity || loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.broadcastButtonText}>Broadcast Now</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: SPACING.lg,
  },
  title: {
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.gray,
    marginBottom: SPACING.xl,
  },
  sectionLabel: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  caption: {
    ...TYPOGRAPHY.caption,
    color: COLORS.gray,
    marginBottom: SPACING.sm,
  },
  activityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: SPACING.xl,
  },
  activityBox: {
    width: '30%',
    aspectRatio: 1,
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  activityBoxSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#fff0f5',
  },
  activityText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.gray,
    marginTop: 8,
  },
  activityTextSelected: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 12,
    padding: SPACING.md,
    fontSize: 16,
    marginBottom: SPACING.xl,
  },
  locationToggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  mapContainer: {
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: SPACING.xl,
  },
  map: {
    flex: 1,
  },
  broadcastButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: 30,
    alignItems: 'center',
    marginTop: SPACING.xl,
  },
  broadcastButtonDisabled: {
    backgroundColor: '#ccc',
  },
  broadcastButtonText: {
    ...TYPOGRAPHY.subtitle,
    color: '#fff',
    fontWeight: 'bold',
  }
});
