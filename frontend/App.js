// Flayra Mobile & Web Entry — Silent OTA updates enabled (preview channel)
import React, { useEffect, useState } from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, StyleSheet, Platform, Text, AppState } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView } from 'moti';
import { COLORS } from './src/theme/designSystem';
import ParticleBackground from './src/components/ui/ParticleBackground';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import * as SplashScreen from 'expo-splash-screen';
import * as Updates from 'expo-updates';

import AuthNavigator from './src/navigation/AuthNavigator';
import MainTabNavigator from './src/navigation/MainTabNavigator';
import useAuthStore from './src/store/authStore';
import useThemeStore, { useAppTheme } from './src/store/themeStore';
import useI18nStore from './src/store/i18nStore';
import api from './src/config/api';
import { setupNotificationChannels } from './src/services/PermissionService';
import MagneticCursor from './src/components/ui/MagneticCursor';

SplashScreen.preventAutoHideAsync();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

async function registerForPushNotificationsAsync() {
  if (Platform.OS === 'web') return null;
  await setupNotificationChannels();

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      return null;
    }
    try {
      const res = await Notifications.getExpoPushTokenAsync();
      return res?.data || null;
    } catch (e) {
      console.log('Push token fetch failed:', e?.message || e);
    }
  }
  return null;
}

import HangoutRadar from './src/components/HangoutRadar';

export const navigationRef = createNavigationContainerRef();

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }
  componentDidCatch(error) {
    console.error('Flayra ErrorBoundary caught:', error);
  }
  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, backgroundColor: '#09090B', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <Text style={{ color: '#F5E298', fontSize: 22, fontWeight: '900', marginBottom: 8 }}>Flayra</Text>
          <Text style={{ color: '#E4E4E7', fontSize: 14, textAlign: 'center', marginBottom: 16 }}>
            {this.state.message}
          </Text>
          <Text
            onPress={() => this.setState({ hasError: false, message: '' })}
            style={{ color: '#09090B', backgroundColor: '#D4AF37', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 999, fontWeight: '800' }}
          >
            Reload View
          </Text>
        </View>
      );
    }
    return this.props.children;
  }
}

const getActiveRouteName = (state) => {
  if (!state || !state.routes || !state.routes.length) return 'Discover';
  const route = state.routes[state.index];
  if (route?.state) return getActiveRouteName(route.state);
  return route?.name || 'Discover';
};

const linking = {
  prefixes: ['http://localhost:8081', 'https://flayra-app.onrender.com', 'flayra://'],
  config: {
    screens: {
      BottomTabs: {
        path: '',
        screens: {
          Discover: 'pulse',
          Community: 'circles',
          Reels: 'flicks',
          Chats: 'whispers',
          Rankings: 'rankings',
        },
      },
      Profile: 'profile',
      Map: 'orbit',
      CampusWall: 'echo-wall',
      PostsFeed: 'vibes',
      CampusCatalog: 'catalog',
      CrushhLeaderboard: 'crownboard',
      MyCrushhList: 'my-crushh',
      BlindDateOnboarding: 'veil-date/setup',
      BlindDateMatch: 'veil-date',
      RandomCall: 'spark-live',
      ReelsUpload: 'flicks/upload',
      CreateHangout: 'orbit/new-ping',
      HangoutPings: 'orbit/pings',
      Landing: 'welcome',
      Login: 'login',
      ProfileSetup: 'setup',
      Legal: 'legal',
    },
  },
};

export default function App() {
  const { isAuthenticated, user, initAuthListener, isInitializing, updateUser } = useAuthStore();
  const initTheme = useThemeStore((s) => s.initTheme);
  const initLang = useI18nStore((s) => s.initLang);
  const { isDark } = useAppTheme();
  const [activeRouteName, setActiveRouteName] = useState('Discover');

  useEffect(() => {
    initTheme();
    initLang();
    initAuthListener();
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      // Set custom Flayra Electric Violet -> Rose Mist flame favicon
      const faviconSvg =
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">` +
        `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
        `<stop offset="0%" stop-color="#8B5CF6"/><stop offset="100%" stop-color="#F43F5E"/>` +
        `</linearGradient></defs>` +
        `<rect width="64" height="64" rx="16" fill="url(#g)"/>` +
        `<path d="M34 12c2 9-3 13-3 18 0 3 2 5 5 5 2 0 4-2 4-5 5 5 8 11 8 17 0 9-7 15-16 15s-16-6-16-15c0-10 8-17 18-35z" fill="#FFFFFF"/>` +
        `</svg>`;
      const faviconHref = `data:image/svg+xml,${encodeURIComponent(faviconSvg)}`;
      let iconLink = document.querySelector("link[rel~='icon']");
      if (!iconLink) {
        iconLink = document.createElement('link');
        iconLink.rel = 'icon';
        document.head.appendChild(iconLink);
      }
      iconLink.type = 'image/svg+xml';
      iconLink.href = faviconHref;

      const styleId = 'flayra-clean-focus';
      if (!document.getElementById(styleId)) {
        const s = document.createElement('style');
        s.id = styleId;
        s.textContent = `
          input:focus, textarea:focus, select:focus {
            outline: none !important;
            box-shadow: none !important;
          }
          * { -webkit-tap-highlight-color: transparent; }
          .flayra-nav-item {
            transition: background-color 220ms cubic-bezier(0.22, 1, 0.36, 1),
                        transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
                        color 180ms ease;
          }
          .flayra-nav-item:hover {
            background-color: rgba(139, 92, 246, 0.16) !important;
            transform: translateX(4px);
          }
          .flayra-ring-item {
            transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1),
                        filter 280ms cubic-bezier(0.22, 1, 0.36, 1);
          }
          .flayra-ring-item:hover {
            transform: translateY(-6px) scale(1.08);
            filter: drop-shadow(0 12px 24px rgba(139, 92, 246, 0.38));
          }
          .flayra-card-hover {
            transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1),
                        border-color 260ms ease,
                        box-shadow 320ms cubic-bezier(0.22, 1, 0.36, 1);
            will-change: transform;
          }
          .flayra-card-hover:hover {
            transform: translateY(-6px) scale(1.012);
            border-color: rgba(139, 92, 246, 0.58) !important;
            box-shadow: 0 22px 48px rgba(139, 92, 246, 0.24), 0 0 0 1px rgba(244, 63, 94, 0.18) !important;
          }
          .flayra-btn-hover {
            transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
                        filter 220ms ease,
                        box-shadow 240ms cubic-bezier(0.22, 1, 0.36, 1);
          }
          .flayra-btn-hover:hover {
            transform: translateY(-2px) scale(1.035);
            filter: brightness(1.08);
            box-shadow: 0 14px 32px rgba(244, 63, 94, 0.32);
          }
          .flayra-rail-transition {
            transition: width 280ms cubic-bezier(0.22, 1, 0.36, 1),
                        box-shadow 280ms ease;
          }
          .flayra-fade-in {
            animation: flayraFadeSlide 420ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }
          @keyframes flayraFadeSlide {
            from { opacity: 0; transform: translateY(16px) scale(0.985); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }
        `;
        document.head.appendChild(s);
      }
    }
    setTimeout(async () => {
      await SplashScreen.hideAsync().catch(console.warn);
    }, 400);

    // Silent background Over-The-Air (OTA) updater:
    // checks on launch AND whenever the user returns to the app (throttled to every 10 min)
    let appStateSub = null;
    let lastOtaCheck = 0;
    const runSilentOtaCheck = async () => {
      if (Platform.OS === 'web' || __DEV__) return;
      const now = Date.now();
      if (now - lastOtaCheck < 10 * 60 * 1000) return;
      lastOtaCheck = now;
      try {
        const check = await Updates.checkForUpdateAsync();
        if (check.isAvailable) {
          await Updates.fetchUpdateAsync();
          // Downloaded quietly — automatically applied on next launch/resume with zero popups
        }
      } catch (err) {
        console.log('OTA background update skipped:', err?.message || err);
      }
    };

    if (Platform.OS !== 'web' && !__DEV__) {
      runSilentOtaCheck();
      appStateSub = AppState.addEventListener('change', (nextState) => {
        if (nextState === 'active') {
          runSilentOtaCheck();
        }
      });
    }

    // Handle tapping a real mobile push notification -> navigate directly to that screen
    const notifSub =
      Platform.OS !== 'web'
        ? Notifications.addNotificationResponseReceivedListener((response) => {
            const targetRoute = response?.notification?.request?.content?.data?.route;
            if (targetRoute && navigationRef.isReady()) {
              try {
                navigationRef.navigate(targetRoute);
              } catch {
                // Ignore if route is not yet mounted
              }
            }
          })
        : null;

    return () => {
      appStateSub?.remove?.();
      notifSub?.remove?.();
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      registerForPushNotificationsAsync().then((token) => {
        if (token) {
          api.post('/user/push-token', { token, pushEnabled: true }).catch(() => {});
          if (token !== user.pushToken) {
            updateUser({ pushToken: token });
          }
        }
      });
    }
  }, [isAuthenticated, user?.id]);

  if (isInitializing) {
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient
          colors={['#0D0B14', '#1A112E', '#0D0B14']}
          style={StyleSheet.absoluteFill}
        />
        <ParticleBackground count={16} color="#8B5CF6" />

        <View style={styles.loadingContent}>
          <MotiView
            from={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 14 }}
          >
            <LinearGradient
              colors={['#8B5CF6', '#EC4899', '#F43F5E']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.logoBadge}
            >
              <Icon name="flame" size={44} color="#FFFFFF" />
            </LinearGradient>
          </MotiView>

          <MotiView
            from={{ opacity: 0, translateY: 16 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'spring', delay: 160 }}
          >
            <Text style={styles.loadingText}>FLAYRA</Text>
            <Text style={styles.loadingSubtext}>CAMPUS NETWORK</Text>
          </MotiView>

          <MotiView
            from={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ type: 'timing', delay: 300 }}
            style={styles.spinnerContainer}
          >
            <ActivityIndicator size="large" color="#8B5CF6" />
          </MotiView>
        </View>
      </View>
    );
  }

  const isSetupRequired = isAuthenticated && user && !user.profileCompleted;

  return (
    <SafeAreaProvider>
      <AppErrorBoundary>
        <NavigationContainer
          ref={navigationRef}
          linking={linking}
          documentTitle={{
            formatter: (_options, route) => {
              const titles = {
                Landing: 'Flayra — Campus Social Discovery',
                Login: 'Flayra — Sign In',
                ProfileSetup: 'Flayra — Complete Profile',
                Discover: 'Flayra — Pulse',
                CampusWall: 'Flayra — Echo Wall',
                PostsFeed: 'Flayra — Vibes',
                Reels: 'Flayra — Flicks',
                ReelsUpload: 'Flayra — Publish Flick',
                Chats: 'Flayra — Whispers',
                Community: 'Flayra — Circles',
                Map: 'Flayra — Orbit',
                CrushhLeaderboard: 'Flayra — Crownboard',
                Rankings: 'Flayra — Rankings',
                CampusCatalog: 'Flayra — Campus Catalog',
                Profile: 'Flayra — Profile',
                BlindDateMatch: 'Flayra — Veil Date',
                RandomCall: 'Flayra — Spark Live',
              };
              return titles[route?.name] || 'Flayra — Campus Social Discovery';
            },
          }}
          onReady={() => setActiveRouteName(getActiveRouteName(navigationRef.getRootState()))}
          onStateChange={(state) => setActiveRouteName(getActiveRouteName(state))}
        >
          {!isAuthenticated || isSetupRequired ? (
            <AuthNavigator />
          ) : (
            <>
              <MainTabNavigator activeRouteName={activeRouteName} navigationRef={navigationRef} />
              <HangoutRadar />
            </>
          )}
        </NavigationContainer>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <MagneticCursor isDark={isDark} />
      </AppErrorBoundary>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, backgroundColor: '#0D0B14' },
  loadingContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  logoBadge: {
    width: 88,
    height: 88,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 24,
  },
  loadingText: { fontSize: 36, fontWeight: '900', color: COLORS.white, letterSpacing: 6, textAlign: 'center', textTransform: 'uppercase' },
  loadingSubtext: { fontSize: 11, color: '#C4B5FD', marginTop: 8, fontWeight: '800', letterSpacing: 3, textAlign: 'center' },
  spinnerContainer: { marginTop: 36 },
});
