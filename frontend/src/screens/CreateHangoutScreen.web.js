import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ActivityIndicator,
  Alert,
  Switch,
  ScrollView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import * as Location from 'expo-location';
import api from '../config/api';
import { useAppTheme } from '../store/themeStore';
import { COLORS, SHADOWS } from '../theme/designSystem';
import FluidBackground from '../components/ui/FluidBackground';
import AnimatedGlassCard from '../components/ui/AnimatedGlassCard';
import PageTransition from '../components/ui/PageTransition';

const ACTIVITIES = [
  { id: 'Hangout', icon: 'cafe', label: 'Coffee', color: '#D4AF37' },
  { id: 'Park', icon: 'leaf', label: 'Park Walk', color: '#10B981' },
  { id: 'Market', icon: 'cart', label: 'Market', color: '#F59E0B' },
  { id: 'Shopping', icon: 'pricetag', label: 'Shopping', color: '#EC4899' },
  { id: 'Trip', icon: 'airplane', label: 'Road Trip', color: '#0EA5E9' },
  { id: 'Temple', icon: 'partly-sunny', label: 'Temple', color: '#F97316' },
];

const DURATIONS = ['15', '30', '60', '120'];

export default function CreateHangoutScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const goldText = isDark ? COLORS.goldLight : '#7A5C12';

  const [selectedActivity, setSelectedActivity] = useState('Hangout');
  const [durationMinutes, setDurationMinutes] = useState('30');
  const [useCurrentLocation, setUseCurrentLocation] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState({
    latitude: 22.3673,
    longitude: 70.7972,
  });
  const [loading, setLoading] = useState(false);

  const handleToggleLocation = async (value) => {
    setUseCurrentLocation(value);
    if (value) {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({});
          setSelectedLocation({
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          });
        }
      } catch {
        // Fallback silently
      }
    }
  };

  const handleBroadcast = async () => {
    if (!selectedActivity) {
      Alert.alert('Select Activity', 'Please pick an activity first.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        activityType: selectedActivity,
        durationMinutes: parseInt(durationMinutes, 10) || 30,
      };
      if (!useCurrentLocation) {
        payload.location = {
          type: 'Point',
          coordinates: [selectedLocation.longitude, selectedLocation.latitude],
        };
      }
      await api.post('/hangout/ping', payload);
      Alert.alert('Live!', 'Your hangout ping has been broadcast to nearby students.');
      navigation.goBack();
    } catch {
      Alert.alert('Error', 'Could not broadcast hangout right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <FluidBackground variant="royal">
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.innerWrap}>
          {/* Header */}
          <PageTransition distance={10} duration={200} style={styles.header}>
            <Pressable
              onPress={() => navigation.goBack()}
              style={({ hovered }) => [
                styles.backBtn,
                {
                  backgroundColor: hovered
                    ? isDark
                      ? 'rgba(212,175,55,0.18)'
                      : 'rgba(212,175,55,0.16)'
                    : isDark
                      ? 'rgba(255,255,255,0.08)'
                      : '#FFFFFF',
                  borderColor: hovered ? COLORS.gold : colors.glassBorder,
                },
              ]}
            >
              <Icon name="chevron-back" size={22} color={colors.textPrimary} />
            </Pressable>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.eyebrow, { color: goldText }]}>ORBIT LIVE</Text>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Broadcast Hangout
              </Text>
            </View>
          </PageTransition>

          <PageTransition delay={40} distance={12} duration={220}>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Let nearby followers &amp; friends know what you&apos;re up to right now.
            </Text>

            <Text style={[styles.sectionLabel, { color: goldText }]}>SELECT ACTIVITY</Text>
            <View style={styles.activityGrid}>
              {ACTIVITIES.map((act) => {
                const active = selectedActivity === act.id;
                return (
                  <Pressable
                    key={act.id}
                    onPress={() => setSelectedActivity(act.id)}
                    style={({ hovered, pressed }) => [
                      styles.activityCard,
                      {
                        backgroundColor: active
                          ? isDark
                            ? `${act.color}24`
                            : `${act.color}18`
                          : hovered
                            ? isDark
                              ? 'rgba(255,255,255,0.09)'
                              : '#F5F2E8'
                            : isDark
                              ? 'rgba(22, 20, 28, 0.88)'
                              : '#FFFFFF',
                        borderColor: active
                          ? act.color
                          : hovered
                            ? COLORS.goldBorder
                            : isDark
                              ? 'rgba(255,255,255,0.09)'
                              : 'rgba(17,17,21,0.09)',
                        transform: [{ scale: pressed ? 0.97 : hovered ? 1.03 : 1 }],
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.activityIconCircle,
                        { backgroundColor: `${act.color}22` },
                      ]}
                    >
                      <Icon name={act.icon} size={22} color={act.color} />
                    </View>
                    <Text
                      style={[
                        styles.activityText,
                        {
                          color: active ? colors.textPrimary : colors.textSecondary,
                          fontWeight: active ? '800' : '600',
                        },
                      ]}
                    >
                      {act.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <AnimatedGlassCard variant="royal" style={styles.formCard}>
              <Text style={[styles.sectionLabel, { color: goldText, marginBottom: 10 }]}>
                DURATION (MINUTES)
              </Text>
              <View style={styles.durationRow}>
                {DURATIONS.map((d) => {
                  const active = durationMinutes === d;
                  return (
                    <Pressable
                      key={d}
                      onPress={() => setDurationMinutes(d)}
                      style={({ hovered }) => [
                        styles.durationPill,
                        {
                          backgroundColor: active
                            ? COLORS.gold
                            : hovered
                              ? isDark
                                ? 'rgba(212,175,55,0.16)'
                                : '#FDF8E7'
                              : isDark
                                ? 'rgba(255,255,255,0.05)'
                                : '#F6F3EA',
                          borderColor: active ? COLORS.gold : colors.glassBorder,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: active ? '#09090B' : colors.textPrimary,
                          fontWeight: '800',
                          fontSize: 13,
                        }}
                      >
                        {d}m
                      </Text>
                    </Pressable>
                  );
                })}
                <TextInput
                  style={[
                    styles.customDuration,
                    {
                      color: colors.textPrimary,
                      borderColor: colors.glassBorder,
                      backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F6F3EA',
                    },
                  ]}
                  keyboardType="numeric"
                  value={durationMinutes}
                  onChangeText={setDurationMinutes}
                  placeholder="Min"
                  placeholderTextColor={colors.textMuted}
                />
              </View>

              <View style={[styles.locationRow, { borderTopColor: colors.glassBorder }]}>
                <View style={{ flex: 1, marginRight: 12 }}>
                  <Text style={[styles.locTitle, { color: colors.textPrimary }]}>
                    Use Current GPS Location
                  </Text>
                  <Text style={[styles.locSub, { color: colors.textMuted }]}>
                    {useCurrentLocation
                      ? 'Automatically pins your current campus area.'
                      : 'Using custom coordinates from your profile.'}
                  </Text>
                </View>
                <Switch
                  value={useCurrentLocation}
                  onValueChange={handleToggleLocation}
                  trackColor={{ false: '#52525B', true: COLORS.gold }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </AnimatedGlassCard>

            <Pressable
              onPress={handleBroadcast}
              disabled={!selectedActivity || loading}
              style={({ hovered, pressed }) => [
                styles.broadcastWrap,
                {
                  opacity: !selectedActivity ? 0.5 : 1,
                  transform: [{ scale: pressed ? 0.98 : hovered ? 1.015 : 1 }],
                },
              ]}
            >
              <LinearGradient
                colors={['#F5E298', '#D4AF37']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.broadcastBtn}
              >
                {loading ? (
                  <ActivityIndicator color="#09090B" />
                ) : (
                  <>
                    <Icon name="radio" size={18} color="#09090B" />
                    <Text style={styles.broadcastText}>Broadcast Hangout Now</Text>
                  </>
                )}
              </LinearGradient>
            </Pressable>
          </PageTransition>
        </View>
      </ScrollView>
    </FluidBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 110,
    paddingTop: Platform.OS === 'ios' ? 54 : 26,
  },
  innerWrap: {
    width: '100%',
    maxWidth: 680,
    marginLeft: 'auto',
    marginRight: 'auto',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.8 },
  title: { fontSize: 28, fontWeight: '900', letterSpacing: -0.4 },
  subtitle: { fontSize: 14, lineHeight: 20, marginBottom: 22 },
  sectionLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 1.4, marginBottom: 12 },
  activityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 22,
  },
  activityCard: {
    flexGrow: 1,
    minWidth: '30%',
    maxWidth: Platform.OS === 'web' ? '32%' : '48%',
    borderRadius: 18,
    borderWidth: 1.5,
    paddingVertical: 18,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  activityIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityText: { fontSize: 13 },
  formCard: { padding: 18, marginBottom: 22 },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  durationPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  customDuration: {
    width: 72,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 14,
  },
  locTitle: { fontSize: 14, fontWeight: '800' },
  locSub: { fontSize: 12, marginTop: 2 },
  broadcastWrap: { borderRadius: 999, overflow: 'hidden', ...SHADOWS.glowGold },
  broadcastBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 54,
    borderRadius: 999,
  },
  broadcastText: { color: '#09090B', fontSize: 15, fontWeight: '900' },
});
