import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView } from 'moti';
import Icon from 'react-native-vector-icons/Ionicons';
import { createAuthedSocket } from '../../services/socketService';
import useAuthStore from '../../store/authStore';
import { useAppTheme } from '../../store/themeStore';
import { COLORS, SHADOWS } from '../../theme/designSystem';
import FluidBackground from '../../components/ui/FluidBackground';
import RoyalBadge from '../../components/ui/RoyalBadge';
import AnimatedGlassCard from '../../components/ui/AnimatedGlassCard';

export default function RandomCallScreen({ navigation }) {
  const { user } = useAuthStore();
  const { colors, isDark } = useAppTheme();
  const [callStatus, setCallStatus] = useState('Idle'); // Idle | Searching | Connected | Left
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    let active = true;
    const initSocket = async () => {
      const socket = await createAuthedSocket();
      if (!active) {
        socket.disconnect();
        return;
      }
      socketRef.current = socket;

      socket.on('webrtc_paired', () => {
        setCallStatus('Connected');
      });

      socket.on('webrtc_peer_left', () => {
        setCallStatus('Left');
      });
    };

    initSocket();
    return () => {
      active = false;
      if (socketRef.current) {
        socketRef.current.emit('leave_random_call');
        socketRef.current.disconnect();
      }
    };
  }, []);

  const startSearch = () => {
    const userId = user?.id || user?._id;
    if (!socketRef.current || !userId) {
      Alert.alert('Connecting', 'Please wait a moment while we connect to the lounge.');
      return;
    }
    setCallStatus('Searching');
    socketRef.current.emit('join_random_queue', userId);
  };

  const stopSearch = () => {
    if (socketRef.current) {
      socketRef.current.emit('leave_random_call');
    }
    setCallStatus('Idle');
  };

  return (
    <FluidBackground variant="royal">
      <View style={styles.innerWrap}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => {
              stopSearch();
              navigation.goBack();
            }}
            style={[
              styles.iconBtn,
              {
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
                borderColor: colors.glassBorder,
              },
            ]}
          >
            <Icon name="close" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <View style={{ alignItems: 'center' }}>
            <Text style={[styles.eyebrow, { color: isDark ? COLORS.gold : '#7A5C12' }]}>
              LIVE 1-ON-1
            </Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Video Lounge</Text>
          </View>
          <RoyalBadge
            title={callStatus === 'Searching' ? 'LIVE' : callStatus.toUpperCase()}
            icon={callStatus === 'Searching' ? 'radio' : 'videocam-outline'}
            variant={callStatus === 'Connected' ? 'emerald' : callStatus === 'Searching' ? 'rose' : 'gold'}
            size="small"
          />
        </View>

        {/* Video Stage */}
        <AnimatedGlassCard variant="royal" style={styles.stageCard}>
          <View style={styles.stageInner}>
            {callStatus === 'Searching' && (
              <MotiView
                from={{ scale: 0.9, opacity: 0.3 }}
                animate={{ scale: 1.5, opacity: 0 }}
                transition={{ loop: true, type: 'timing', duration: 1600 }}
                style={[styles.pulseRing, { borderColor: colors.gold }]}
              />
            )}

            <View
              style={[
                styles.camBadge,
                {
                  backgroundColor: isDark ? 'rgba(212,175,55,0.14)' : 'rgba(184,146,40,0.14)',
                  borderColor: colors.goldBorder,
                },
              ]}
            >
              <Icon
                name={callStatus === 'Connected' ? 'people' : callStatus === 'Searching' ? 'sparkles' : 'videocam'}
                size={42}
                color={isDark ? COLORS.gold : '#8C6A11'}
              />
            </View>

            <Text style={[styles.stageTitle, { color: colors.textPrimary }]}>
              {callStatus === 'Searching'
                ? 'Finding a verified student...'
                : callStatus === 'Connected'
                  ? 'Connected!'
                  : callStatus === 'Left'
                    ? 'Partner left the call'
                    : 'Meet someone spontaneous'}
            </Text>
            <Text style={[styles.stageSub, { color: colors.textSecondary }]}>
              {Platform.OS === 'web'
                ? 'Full peer-to-peer WebRTC camera calling runs natively on the iOS & Android app. You can still join the matchmaking queue here.'
                : 'Tap below to match with a random verified student online right now.'}
            </Text>
          </View>
        </AnimatedGlassCard>

        {/* Controls */}
        <View style={styles.controlsRow}>
          <TouchableOpacity
            onPress={() => setMuted((m) => !m)}
            style={[
              styles.ctrlBtn,
              {
                backgroundColor: muted ? COLORS.error : isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
                borderColor: muted ? COLORS.error : colors.glassBorder,
              },
            ]}
          >
            <Icon
              name={muted ? 'mic-off' : 'mic'}
              size={22}
              color={muted ? '#FFFFFF' : colors.textPrimary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={callStatus === 'Searching' || callStatus === 'Connected' ? stopSearch : startSearch}
            style={styles.primaryCta}
          >
            <LinearGradient
              colors={
                callStatus === 'Searching' || callStatus === 'Connected'
                  ? ['#F43F5E', '#BE123C']
                  : ['#F5E298', '#D4AF37']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.primaryCtaInner}
            >
              <Icon
                name={callStatus === 'Searching' || callStatus === 'Connected' ? 'stop' : 'play'}
                size={18}
                color={callStatus === 'Searching' || callStatus === 'Connected' ? '#FFFFFF' : '#09090B'}
              />
              <Text
                style={[
                  styles.primaryCtaText,
                  {
                    color: callStatus === 'Searching' || callStatus === 'Connected' ? '#FFFFFF' : '#09090B',
                  },
                ]}
              >
                {callStatus === 'Searching'
                  ? 'Stop Searching'
                  : callStatus === 'Connected'
                    ? 'End Call'
                    : 'Start Matching'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setCamOff((c) => !c)}
            style={[
              styles.ctrlBtn,
              {
                backgroundColor: camOff ? COLORS.error : isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
                borderColor: camOff ? COLORS.error : colors.glassBorder,
              },
            ]}
          >
            <Icon
              name={camOff ? 'videocam-off' : 'videocam'}
              size={22}
              color={camOff ? '#FFFFFF' : colors.textPrimary}
            />
          </TouchableOpacity>
        </View>
      </View>
    </FluidBackground>
  );
}

const styles = StyleSheet.create({
  innerWrap: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 20,
    paddingBottom: 36,
    ...Platform.select({ web: { maxWidth: 680, alignSelf: 'center' } }),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 54 : 24,
    paddingBottom: 18,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 2 },
  title: { fontSize: 22, fontWeight: '900' },
  stageCard: {
    flex: 1,
    borderRadius: 28,
    marginBottom: 22,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 360,
  },
  stageInner: { alignItems: 'center', paddingHorizontal: 24 },
  pulseRing: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 2,
  },
  camBadge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  stageTitle: { fontSize: 22, fontWeight: '900', textAlign: 'center', marginBottom: 8 },
  stageSub: { fontSize: 14, textAlign: 'center', lineHeight: 21, maxWidth: 360 },
  controlsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  ctrlBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.light,
  },
  primaryCta: { flex: 1, maxWidth: 240, borderRadius: 999, overflow: 'hidden', ...SHADOWS.medium },
  primaryCtaInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 999,
  },
  primaryCtaText: { fontSize: 15, fontWeight: '900', letterSpacing: 0.4 },
});
