import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { MotiView } from 'moti';
import api from '../../config/api';
import useAuthStore from '../../store/authStore';
import { useAppTheme } from '../../store/themeStore';
import { COLORS, SHADOWS } from '../../theme/designSystem';
import FluidBackground from '../../components/ui/FluidBackground';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';
import RoyalBadge from '../../components/ui/RoyalBadge';

export default function MapScreen({ navigation }) {
  const { user, updateUser } = useAuthStore();
  const { colors, isDark } = useAppTheme();
  const [location, setLocation] = useState(null);
  const [nearbyUsers, setNearbyUsers] = useState([]);
  const [isMapVisible, setIsMapVisible] = useState(user?.mapVisibility !== false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const pos = await Location.getCurrentPositionAsync({});
          const coords = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          };
          if (mounted) setLocation(coords);

          if (isMapVisible && (user?.id || user?._id)) {
            await api.put('/user/update', {
              location: { type: 'Point', coordinates: [coords.longitude, coords.latitude] },
            }).catch(() => { });
          }

          const res = await api.get(`/user/nearby?lng=${coords.longitude}&lat=${coords.latitude}&radius=1000`);
          if (mounted) {
            const filtered = (res.data || []).filter((u) => u._id !== (user?.id || user?._id));
            setNearbyUsers(filtered);
          }
        }
      } catch (err) {
        console.warn('Campus radar location fallback:', err?.message);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    init();
    return () => {
      mounted = false;
    };
  }, [isMapVisible, user?.id, user?._id]);

  const toggleGhostMode = async (ghostOn) => {
    const newVisibility = !ghostOn;
    setIsMapVisible(newVisibility);
    if (updateUser) updateUser({ mapVisibility: newVisibility });
    try {
      await api.put('/user/update', { mapVisibility: newVisibility });
    } catch {
      // Ignore network hiccup
    }
  };

  return (
    <FluidBackground variant="royal">
      <View style={styles.innerWrap}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[
              styles.backBtn,
              {
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
                borderColor: colors.glassBorder,
              },
            ]}
          >
            <Icon name="chevron-back" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.eyebrow, { color: isDark ? COLORS.gold : '#7A5C12' }]}>
              LIVE CAMPUS MAP
            </Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Orbit</Text>
          </View>
          <RoyalBadge
            title={isMapVisible ? 'VISIBLE' : 'GHOST'}
            icon={isMapVisible ? 'radio-outline' : 'eye-off-outline'}
            variant={isMapVisible ? 'emerald' : 'obsidian'}
            size="small"
          />
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Real Free Interactive Map (OpenStreetMap + Leaflet, Zero API Key) */}
          <View
            style={[
              styles.radarStage,
              {
                backgroundColor: isDark ? '#111115' : '#EFECE3',
                borderColor: colors.goldBorder,
                padding: 0,
              },
            ]}
          >
            {Platform.OS === 'web' ? (
              <iframe
                title="Flayra Campus Map"
                style={{ width: '100%', height: '100%', border: 'none', borderRadius: 24 }}
                srcDoc={`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { height: 100%; width: 100%; margin: 0; padding: 0; background: ${isDark ? '#0b0b0f' : '#f4f1e8'}; }
    ${isDark ? '.leaflet-tile-pane { filter: invert(100%) hue-rotate(180deg) brightness(92%) contrast(92%) saturate(0.8); }' : ''}
    .you-pin { width: 18px; height: 18px; border-radius: 50%; background: #D4AF37; border: 3px solid #fff; box-shadow: 0 0 18px rgba(212,175,55,0.9); }
    .stu-pin { width: 14px; height: 14px; border-radius: 50%; background: #F43F5E; border: 2px solid #fff; box-shadow: 0 0 12px rgba(244,63,94,0.8); }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    const lat = ${location?.latitude ?? 22.3673};
    const lng = ${location?.longitude ?? 70.7972};
    const map = L.map('map', { zoomControl: true, attributionControl: false }).setView([lat, lng], 15);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19
    }).addTo(map);
    L.marker([lat, lng], { icon: L.divIcon({ className: '', html: '<div class="you-pin"></div>', iconSize: [18,18] }) })
      .addTo(map)
      .bindPopup('You are here');
    L.circle([lat, lng], { radius: 400, color: '#D4AF37', fillColor: '#D4AF37', fillOpacity: 0.08, weight: 1.5 }).addTo(map);
    const nearby = ${JSON.stringify(
                  nearbyUsers
                    .filter((u) => Array.isArray(u?.location?.coordinates) && u.location.coordinates.length === 2)
                    .map((u) => ({
                      name: u.firstName || 'Student',
                      lng: u.location.coordinates[0],
                      lat: u.location.coordinates[1],
                    }))
                )};
    nearby.forEach(s => {
      L.marker([s.lat, s.lng], { icon: L.divIcon({ className: '', html: '<div class="stu-pin"></div>', iconSize: [14,14] }) })
        .addTo(map)
        .bindPopup(s.name);
    });
  </script>
</body>
</html>`}
              />
            ) : (
              <View style={styles.radarCenter}>
                <LinearGradient colors={['#F5E298', '#D4AF37']} style={styles.radarCenterCore}>
                  <Icon name="locate" size={24} color="#09090B" />
                </LinearGradient>
                <Text style={[styles.youLabel, { color: colors.textPrimary }]}>You</Text>
              </View>
            )}

            <View style={[styles.radarCaptionWrap, { backgroundColor: isDark ? 'rgba(9,9,11,0.72)' : 'rgba(255,255,255,0.86)', paddingVertical: 6, paddingHorizontal: 14, borderRadius: 999, alignSelf: 'center', left: undefined, right: undefined }]}>
              {loading ? (
                <ActivityIndicator color={colors.gold} size="small" />
              ) : (
                <Text style={[styles.radarCaption, { color: colors.textPrimary }]}>
                  {nearbyUsers.length > 0
                    ? `${nearbyUsers.length} student${nearbyUsers.length === 1 ? '' : 's'} nearby`
                    : location
                      ? 'Live OpenStreetMap active • No other students visible yet'
                      : 'Enable location to center on your campus'}
                </Text>
              )}
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.actionBtn}
              onPress={() => navigation.navigate('CreateHangout')}
            >
              <LinearGradient
                colors={['#F5E298', '#D4AF37']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.actionBtnInner}
              >
                <Icon name="add-circle-outline" size={20} color="#09090B" />
                <Text style={styles.actionBtnTextDark}>Broadcast Hangout</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.actionBtnSecondary,
                {
                  backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#FFFFFF',
                  borderColor: colors.goldBorder,
                },
              ]}
              onPress={() => navigation.navigate('HangoutPings')}
            >
              <Icon name="flash-outline" size={18} color={isDark ? COLORS.gold : '#8C6A11'} />
              <Text style={[styles.actionBtnTextLight, { color: colors.textPrimary }]}>
                My Pings
              </Text>
            </TouchableOpacity>
          </View>

          {/* Ghost Mode Card */}
          <AnimatedGlassCard variant="royal" style={styles.ghostCard}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text style={[styles.ghostTitle, { color: colors.textPrimary }]}>Ghost Mode</Text>
              <Text style={[styles.ghostDesc, { color: colors.textSecondary }]}>
                {!isMapVisible
                  ? 'You are hidden from the campus radar.'
                  : 'You are visible to nearby followers & friends.'}
              </Text>
            </View>
            <Switch
              value={!isMapVisible}
              onValueChange={toggleGhostMode}
              trackColor={{ false: '#3F3F46', true: COLORS.gold }}
              thumbColor="#FFFFFF"
            />
          </AnimatedGlassCard>
        </ScrollView>
      </View>
    </FluidBackground>
  );
}

const styles = StyleSheet.create({
  innerWrap: {
    flex: 1,
    width: '100%',
    ...Platform.select({ web: { maxWidth: 820, alignSelf: 'center' } }),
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
  title: { fontSize: 26, fontWeight: '900', letterSpacing: -0.3 },
  content: { paddingHorizontal: 20, paddingBottom: 48 },
  radarStage: {
    height: 360,
    borderRadius: 28,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
    marginBottom: 18,
    ...SHADOWS.soft,
  },
  radarRing: { position: 'absolute', borderWidth: 1.5, borderStyle: 'dashed' },
  radarCenter: { alignItems: 'center' },
  radarCenterCore: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.glowGold,
  },
  youLabel: { marginTop: 8, fontSize: 12, fontWeight: '800', letterSpacing: 0.6 },
  radarCaptionWrap: { position: 'absolute', bottom: 20, left: 20, right: 20, alignItems: 'center' },
  radarCaption: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  actionRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  actionBtn: { flex: 1.3, borderRadius: 16, overflow: 'hidden' },
  actionBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    gap: 8,
  },
  actionBtnTextDark: { color: '#09090B', fontSize: 14, fontWeight: '800' },
  actionBtnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 15,
    gap: 6,
  },
  actionBtnTextLight: { fontSize: 14, fontWeight: '800' },
  ghostCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderRadius: 20,
  },
  ghostTitle: { fontSize: 17, fontWeight: '800', marginBottom: 2 },
  ghostDesc: { fontSize: 13, fontWeight: '500' },
});
