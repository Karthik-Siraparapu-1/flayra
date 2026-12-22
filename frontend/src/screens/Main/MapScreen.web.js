import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Switch, TouchableOpacity, Alert, Image, Platform } from 'react-native';
import { MapViewMock as MapView, MarkerMock as Marker, CircleMock as Circle } from '../../mocks/WebMocks';
import * as Location from 'expo-location';
import { MotiView } from 'moti';
import api from '../../config/api';
import useAuthStore from '../../store/authStore';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, SHADOWS, TYPOGRAPHY, SPACING, SIZES, ANIMATION } from '../../theme/designSystem';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import FluidBackground from '../../components/ui/FluidBackground';
import { DEFAULT_AVATAR } from '../../config/constants';

function getDistanceFromLatLonInM(lat1, lon1, lat2, lon2) {
  let R = 6371000; 
  let dLat = deg2rad(lat2-lat1);  
  let dLon = deg2rad(lon2-lon1); 
  let a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon/2) * Math.sin(dLon/2); 
  let c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c; 
}

function deg2rad(deg) { return deg * (Math.PI/180); }

// Standard Dark Mode Map Style
const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#0F0F13" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0F0F13" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#A1A1AA" }] },
  { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#FF7391" }] },
  { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#A1A1AA" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#1C1C24" }] },
  { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#A1A1AA" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#2E2E38" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#1C1C24" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#52525B" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#FF2A55" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#0F0F13" }] },
  { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#FFFFFF" }] },
  { featureType: "transit", elementType: "geometry", stylers: [{ color: "#2E2E38" }] },
  { featureType: "transit.station", elementType: "labels.text.fill", stylers: [{ color: "#FF2A55" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#000000" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#A1A1AA" }] },
  { featureType: "water", elementType: "labels.text.stroke", stylers: [{ color: "#0F0F13" }] }
];

export default function MapScreen() {
  const { user, updateUser } = useAuthStore();
  const [location, setLocation] = useState(null);
  const [nearbyUsers, setNearbyUsers] = useState([]);
  const [isMapVisible, setIsMapVisible] = useState(user?.mapVisibility ?? true);
  const [crossPathIds, setCrossPathIds] = useState(new Set());

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location is required for the Map feature.');
        return;
      }
      
      let currentLocation = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLocation(currentLocation.coords);
      
      if (user?.id || user?._id) {
        try {
          await api.put('/user/update', {
            location: { type: 'Point', coordinates: [currentLocation.coords.longitude, currentLocation.coords.latitude] },
            mapVisibility: isMapVisible
          });
        } catch (e) {
          console.error("Location update failed", e);
        }
      }
    })();
  }, []);

  useEffect(() => {
    if (!location || !(user?.id || user?._id)) return;

    let intervalId;
    if (isMapVisible) {
      fetchNearby();
      intervalId = setInterval(fetchNearby, 15000); 
    }

    return () => clearInterval(intervalId);
  }, [location, isMapVisible]);

  const fetchNearby = async () => {
    try {
      const response = await api.get(`/user/nearby?lng=${location.longitude}&lat=${location.latitude}&radius=1000`);
      const usersData = response.data;
      
      let newCrossPathUsers = [];
      usersData.forEach(u => {
        if (!u.location || !u.location.coordinates) return;
        const dist = getDistanceFromLatLonInM(
          location.latitude, location.longitude,
          u.location.coordinates[1], u.location.coordinates[0] // lat is [1], lng is [0]
        );
        if (dist <= 100 && !crossPathIds.has(u._id)) {
           newCrossPathUsers.push(u);
           setCrossPathIds(prev => new Set([...prev, u._id]));
        }
      });
      setNearbyUsers(usersData);
      
      newCrossPathUsers.forEach(u => {
         Alert.alert(
           "Cross-Path! 🔔",
           `You crossed paths with ${u.firstName}!`,
           [
             { text: "Ignore", style: "cancel" },
             { text: "Connect", onPress: () => sendConnectionRequest(u) }
           ]
         );
      });
    } catch (err) {
      console.error(err);
    }
  };

  const sendConnectionRequest = async (targetUser) => {
     try {
       await api.post('/swipe', {
         swipedOnId: targetUser._id,
         type: 'right'
       });
       Alert.alert("Sent!", `Connection request sent to ${targetUser.firstName}`);
     } catch (e) {
       console.error("Failed to send request", e);
     }
  };

  const toggleVisibility = async () => {
    const newValue = !isMapVisible;
    setIsMapVisible(newValue);
    updateUser({ mapVisibility: newValue });
    if (user?.id || user?._id) {
      try {
        await api.put('/user/update', { mapVisibility: newValue });
      } catch (e) {}
    }
  };

  if (!location) {
    return (
      <FluidBackground variant="dark">
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Calibrating Radar...</Text>
        </View>
      </FluidBackground>
    );
  }

  return (
    <View style={styles.container}>
      <MapView 
        style={styles.map}
        customMapStyle={darkMapStyle}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.015,
          longitudeDelta: 0.015,
        }}
        showsUserLocation={false} 
      >
        {isMapVisible && (
          <>
            <Marker coordinate={{ latitude: location.latitude, longitude: location.longitude }} title="You" zIndex={2}>
              <View style={styles.myMarkerContainer}>
                <MotiView 
                  from={{ scale: 0.5, opacity: 1 }}
                  animate={{ scale: 2, opacity: 0 }}
                  transition={{ loop: true, type: 'timing', duration: 2000 }}
                  style={[styles.myMarkerInner, { position: 'absolute' }]} 
                />
                <View style={styles.myMarkerInner} />
              </View>
            </Marker>
            <Circle
              center={{ latitude: location.latitude, longitude: location.longitude }}
              radius={100}
              strokeWidth={1}
              strokeColor="rgba(255, 42, 85, 0.4)"
              fillColor="rgba(255, 42, 85, 0.1)"
            />
          </>
        )}

        {nearbyUsers.map(u => (
          <Marker 
            key={u._id}
            coordinate={{ latitude: u.location.coordinates[1], longitude: u.location.coordinates[0] }}
            title={`${u.firstName}, ${u.age}`}
            description="Tap connection request ->"
            onCalloutPress={() => sendConnectionRequest(u)}
            zIndex={1}
          >
            <View style={styles.userMarkerContainer}>
               <Image source={u.profilePhotos?.[0] ? { uri: u.profilePhotos[0] } : DEFAULT_AVATAR} style={styles.userMarkerImage} />
            </View>
          </Marker>
        ))}
      </MapView>

      <MotiView 
        from={{ opacity: 0, translateY: -20 }}
        animate={{ opacity: 1, translateY: 0 }}
        style={styles.headerOverlay}
      >
         <AnimatedGlassCard delay={100} intensity={40} style={styles.headerBadge}>
            <Text style={styles.headerText}>Hangout Radar</Text>
         </AnimatedGlassCard>
      </MotiView>

      <MotiView 
        from={{ opacity: 0, translateY: 40 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ delay: 300, ...ANIMATION.spring.fluid }}
        style={styles.privacyPanelContainer}
      >
        <AnimatedGlassCard intensity={40} style={styles.privacyPanel}>
           <View style={{ flex: 1 }}>
             <Text style={styles.privacyTitle}>Ghost Mode</Text>
             <Text style={styles.privacyDesc}>{!isMapVisible ? "Hidden from campus radar" : "Visible to nearby students"}</Text>
           </View>
           <Switch
             value={!isMapVisible}
             onValueChange={toggleVisibility}
             trackColor={{ false: 'rgba(255,255,255,0.1)', true: COLORS.accentPurple }}
             thumbColor={COLORS.white}
           />
        </AnimatedGlassCard>
      </MotiView>
      
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: COLORS.textMuted, marginTop: SPACING.md, ...TYPOGRAPHY.body },
  map: { flex: 1 },
  headerOverlay: { position: 'absolute', top: 50, left: 20, right: 20, alignItems: 'center', zIndex: 10 },
  headerBadge: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: SIZES.radiusMax, padding: 0 },
  headerText: { color: COLORS.white, fontSize: 16, fontWeight: '800', letterSpacing: 0.5 },
  myMarkerContainer: { height: 40, width: 40, borderRadius: 20, backgroundColor: 'rgba(255, 42, 85, 0.1)', justifyContent: 'center', alignItems: 'center' },
  myMarkerInner: { height: 16, width: 16, borderRadius: 8, backgroundColor: COLORS.primary, borderWidth: 2, borderColor: COLORS.white },
  userMarkerContainer: { height: 48, width: 48, borderRadius: 24, backgroundColor: COLORS.surface, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: COLORS.accentPurple, ...SHADOWS.glowPurple },
  userMarkerImage: { height: 44, width: 44, borderRadius: 22 },
  privacyPanelContainer: { position: 'absolute', bottom: Platform.OS === 'ios' ? 100 : 85, left: 20, right: 20, zIndex: 10 },
  privacyPanel: { padding: 18, flexDirection: 'row', alignItems: 'center', padding: SPACING.md },
  privacyTitle: { color: COLORS.white, fontSize: 18, fontWeight: '800', marginBottom: 2 },
  privacyDesc: { color: COLORS.textMuted, fontSize: 13, fontWeight: '600' }
});

