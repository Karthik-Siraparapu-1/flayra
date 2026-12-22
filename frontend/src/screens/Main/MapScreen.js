import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ActivityIndicator, 
  Switch, 
  TouchableOpacity, 
  Alert, 
  Image, 
  Platform, 
  Modal, 
  Dimensions 
} from 'react-native';
import MapView, { Marker, Circle } from 'react-native-maps';
import * as Location from 'expo-location';
import { MotiView, AnimatePresence } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../../config/api';
import useAuthStore from '../../store/authStore';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS, SHADOWS, TYPOGRAPHY, SPACING, SIZES, ANIMATION } from '../../theme/designSystem';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import FluidBackground from '../../components/ui/FluidBackground';
import HapticService from '../../services/HapticService';
import SoundService from '../../services/SoundService';
import { DEFAULT_AVATAR } from '../../config/constants';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

function getDistanceFromLatLonInM(lat1, lon1, lat2, lon2) {
  let R = 6371000; 
  let dLat = deg2rad(lat2-lat1);  
  let dLon = deg2rad(lon2-lon1); 
  let a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon/2) * Math.sin(dLon/2); 
  let c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c; 
}

function deg2rad(deg) { return deg * (Math.PI/180); }

const getBranchIcon = (branch = '') => {
  const b = branch.toLowerCase();
  if (b.includes('computer') || b.includes('it') || b.includes('engineer')) return 'laptop-outline';
  if (b.includes('art') || b.includes('design')) return 'color-palette-outline';
  if (b.includes('business') || b.includes('mba') || b.includes('commerce')) return 'briefcase-outline';
  if (b.includes('science') || b.includes('physics') || b.includes('chem')) return 'flask-outline';
  if (b.includes('medical') || b.includes('mbbs') || b.includes('pharm')) return 'medkit-outline';
  return 'person-outline';
};

const getBranchColor = (branch = '') => {
  const b = branch.toLowerCase();
  if (b.includes('computer') || b.includes('it') || b.includes('engineer')) return '#3b82f6'; // Blue
  if (b.includes('art') || b.includes('design')) return '#ec4899'; // Pink
  if (b.includes('business') || b.includes('mba') || b.includes('commerce')) return '#10b981'; // Green
  if (b.includes('science') || b.includes('physics') || b.includes('chem')) return '#8b5cf6'; // Purple
  if (b.includes('medical') || b.includes('mbbs') || b.includes('pharm')) return '#ef4444'; // Red
  return COLORS.primary;
};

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

export default function MapScreen({ navigation }) {
  const { user, updateUser } = useAuthStore();
  const [location, setLocation] = useState(null);
  const [nearbyUsers, setNearbyUsers] = useState([]);
  const [isMapVisible, setIsMapVisible] = useState(user?.mapVisibility ?? true);
  const [crossPathIds, setCrossPathIds] = useState(new Set());
  
  // Custom Modal State
  const [activeCrossPath, setActiveCrossPath] = useState(null);
  const [showModal, setShowModal] = useState(false);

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
        if (!u.location || !u.location.coordinates || u._id === (user?.id || user?._id)) return;
        const dist = getDistanceFromLatLonInM(
          location.latitude, location.longitude,
          u.location.coordinates[1], u.location.coordinates[0]
        );
        if (dist <= 100 && !crossPathIds.has(u._id)) {
           newCrossPathUsers.push(u);
           setCrossPathIds(prev => new Set([...prev, u._id]));
        }
      });
      setNearbyUsers(usersData);
      
      if (newCrossPathUsers.length > 0) {
        setActiveCrossPath(newCrossPathUsers[0]);
        setShowModal(true);
        HapticService.heavyImpact();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const sendConnectionRequest = async () => {
     if (!activeCrossPath) return;
     try {
       HapticService.mediumImpact();
       await api.post('/swipe', {
         swipedOnId: activeCrossPath._id,
         type: 'right'
       });
       setShowModal(false);
       Alert.alert("Sent!", `Connection request sent to ${activeCrossPath.firstName}`);
     } catch (e) {
       console.error("Failed to send request", e);
     }
  };

  const toggleVisibility = async () => {
    const newValue = !isMapVisible;
    setIsMapVisible(newValue);
    updateUser({ mapVisibility: newValue });
    HapticService.lightImpact();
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
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.012,
          longitudeDelta: 0.012,
        }}
        showsUserLocation={false} 
        customMapStyle={darkMapStyle}
      >
        {isMapVisible && (
          <Marker coordinate={{ latitude: location.latitude, longitude: location.longitude }} zIndex={10}>
            <View style={styles.myMarkerContainer}>
              <MotiView 
                from={{ scale: 0.5, opacity: 1 }}
                animate={{ scale: 2, opacity: 0 }}
                transition={{ loop: true, type: 'timing', duration: 2000 }}
                style={[styles.pulseCircle, { position: 'absolute' }]} 
              />
              <View style={styles.myMarkerInner} />
            </View>
          </Marker>
        )}

        {/* Campus Pulse - Density Heuristic */}
        {isMapVisible && nearbyUsers.length > 5 && (
           <Circle
             center={{ latitude: location.latitude, longitude: location.longitude }}
             radius={200}
             fillColor="rgba(255, 42, 85, 0.05)"
             strokeColor="rgba(255, 42, 85, 0.2)"
             strokeWidth={1}
           />
        )}

        {nearbyUsers.map(u => (
          <Marker 
            key={u._id}
            coordinate={{ latitude: u.location.coordinates[1], longitude: u.location.coordinates[0] }}
            zIndex={5}
          >
            <View style={[styles.userMarkerContainer, { borderColor: getBranchColor(u.branch) }]}>
               <View style={[styles.branchBadge, { backgroundColor: getBranchColor(u.branch) }]}>
                  <Icon name={getBranchIcon(u.branch)} size={10} color={COLORS.white} />
               </View>
               <Image source={u.profilePhotos?.[0] ? { uri: u.profilePhotos[0] } : DEFAULT_AVATAR} style={styles.userMarkerImage} />
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Cross Path Modal */}
      <Modal transparent visible={showModal} animationType="fade">
        <View style={styles.modalOverlay}>
          <AnimatedGlassCard delay={100} style={styles.modalContent}>
             <View style={styles.modalHeader}>
                <View style={styles.pulseDot} />
                <Text style={styles.modalTitle}>Crossed Paths!</Text>
             </View>
             
             <View style={styles.modalUserRow}>
                <Image source={activeCrossPath?.profilePhotos?.[0] ? { uri: activeCrossPath.profilePhotos[0] } : DEFAULT_AVATAR} style={styles.modalAvatar} />
                <View style={styles.modalInfo}>
                   <Text style={styles.modalName}>{activeCrossPath?.firstName}, {activeCrossPath?.age}</Text>
                   <Text style={styles.modalUni}>{activeCrossPath?.university}</Text>
                </View>
             </View>
             
             <Text style={styles.modalDesc}>You just crossed paths with {activeCrossPath?.firstName} within 100 meters. Shall we connect?</Text>
             
             <View style={styles.modalActions}>
                <TouchableOpacity style={styles.ignoreBtn} onPress={() => setShowModal(false)}>
                   <Text style={styles.ignoreText}>Maybe Later</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.connectBtn} onPress={sendConnectionRequest}>
                   <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.connectBtnInner}>
                      <Icon name="heart" size={18} color={COLORS.white} />
                      <Text style={styles.connectText}>Connect</Text>
                   </LinearGradient>
                </TouchableOpacity>
             </View>
          </AnimatedGlassCard>
        </View>
      </Modal>

      <MotiView 
        from={{ opacity: 0, translateY: 40 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ delay: 300, ...ANIMATION.spring.fluid }}
        style={styles.privacyPanelContainer}
      >
        <AnimatedGlassCard style={styles.privacyPanel}>
           <View style={{ flex: 1 }}>
             <Text style={styles.privacyTitle}>Ghost Mode</Text>
             <Text style={styles.privacyDesc}>{!isMapVisible ? "Hidden from the radar" : "Visible to nearby students"}</Text>
           </View>
           <Switch
             value={!isMapVisible}
             onValueChange={toggleVisibility}
             trackColor={{ false: 'rgba(255,255,255,0.1)', true: COLORS.accentPurple }}
             thumbColor={COLORS.white}
           />
        </AnimatedGlassCard>
      </MotiView>
      
      <MotiView 
        from={{ opacity: 0, translateY: -20 }}
        animate={{ opacity: 1, translateY: 0 }}
        style={styles.headerOverlay}
      >
        <AnimatedGlassCard delay={100} style={styles.headerCard}>
           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBackBtn}>
              <Icon name="arrow-back" size={24} color={COLORS.white} />
           </TouchableOpacity>
           
           <View style={styles.headerTitleRow}>
              <Icon name="navigate-circle" size={20} color={COLORS.primary} style={{marginRight: 6}} />
              <Text style={styles.headerText}>Campus Map</Text>
           </View>

           <TouchableOpacity 
             activeOpacity={0.8}
             onPress={() => navigation.navigate('Profile')}
             style={styles.headerAvatarBtn}
           >
             {user?.profilePhotos?.[0] ? (
               <Image source={{ uri: user.profilePhotos[0] }} style={styles.headerAvatar} />
             ) : (
               <View style={[styles.headerAvatar, { backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' }]}>
                  <Text style={styles.avatarInitial}>{user?.firstName?.charAt(0)}</Text>
               </View>
             )}
           </TouchableOpacity>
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
  headerOverlay: { position: 'absolute', top: 50, left: 20, right: 20, zIndex: 10 },
  headerCard: { height: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 10, borderRadius: SIZES.radiusMax },
  headerBackBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center' },
  headerText: { color: COLORS.white, fontSize: 16, fontWeight: '900', letterSpacing: 0.5 },
  headerAvatarBtn: { width: 40, height: 40, borderRadius: 20, overflow: 'hidden', ...SHADOWS.glowPrimary, borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)' },
  headerAvatar: { width: '100%', height: '100%' },
  avatarInitial: { color: COLORS.white, fontWeight: '900', fontSize: 16 },
  myMarkerContainer: { height: 50, width: 50, justifyContent: 'center', alignItems: 'center' },
  pulseCircle: { height: 40, width: 40, borderRadius: 20, backgroundColor: 'rgba(255, 42, 85, 0.4)' },
  myMarkerInner: { height: 18, width: 18, borderRadius: 9, backgroundColor: COLORS.primary, borderWidth: 3, borderColor: COLORS.white, ...SHADOWS.glowPrimary },
  userMarkerContainer: { height: 55, width: 55, borderRadius: 27.5, backgroundColor: COLORS.surface, justifyContent: 'center', alignItems: 'center', borderWidth: 2 },
  userMarkerImage: { height: 48, width: 48, borderRadius: 24 },
  branchBadge: { position: 'absolute', top: -5, right: -5, backgroundColor: COLORS.secondary, width: 22, height: 22, borderRadius: 11, justifyContent: 'center', alignItems: 'center', zIndex: 10, borderWidth: 2, borderColor: COLORS.glassBorder },
  privacyPanelContainer: { position: 'absolute', bottom: Platform.OS === 'ios' ? 100 : 90, left: 20, right: 20, zIndex: 10 },
  privacyPanel: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md },
  privacyTitle: { color: COLORS.white, fontSize: 18, fontWeight: '800', marginBottom: 2 },
  privacyDesc: { color: COLORS.textMuted, fontSize: 13, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center', padding: SPACING.lg },
  modalContent: { width: '100%', padding: SPACING.xl, borderRadius: SIZES.radiusLarge },
  modalHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md },
  pulseDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary, marginRight: 10 },
  modalTitle: { ...TYPOGRAPHY.h2, color: COLORS.white },
  modalUserRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.lg },
  modalAvatar: { width: 70, height: 70, borderRadius: 35, borderWidth: 3, borderColor: COLORS.primary },
  modalInfo: { marginLeft: SPACING.md },
  modalName: { ...TYPOGRAPHY.h2, fontSize: 20, color: COLORS.white },
  modalUni: { fontSize: 13, color: COLORS.primary, fontWeight: '700', textTransform: 'uppercase' },
  modalDesc: { ...TYPOGRAPHY.body, color: COLORS.textSecondary, marginBottom: SPACING.xl },
  modalActions: { flexDirection: 'row', gap: SPACING.sm },
  ignoreBtn: { flex: 1, height: 50, justifyContent: 'center', alignItems: 'center', borderRadius: SIZES.radiusMedium, backgroundColor: 'rgba(255,255,255,0.1)' },
  ignoreText: { color: COLORS.white, fontWeight: '700' },
  connectBtn: { flex: 1.5, height: 50, borderRadius: SIZES.radiusMedium, overflow: 'hidden' },
  connectBtnInner: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  connectText: { color: COLORS.white, fontWeight: '800', fontSize: 16 }
});
