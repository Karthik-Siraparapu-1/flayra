import React, { useEffect, useState } from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, StyleSheet, Platform, Text, ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiView } from 'moti';
import { COLORS } from './src/theme/designSystem';
import ParticleBackground from './src/components/ui/ParticleBackground';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import * as SplashScreen from 'expo-splash-screen';

import AuthNavigator from './src/navigation/AuthNavigator';
import MainTabNavigator from './src/navigation/MainTabNavigator';
import useAuthStore from './src/store/authStore';
import useThemeStore, { useAppTheme } from './src/store/themeStore';

SplashScreen.preventAutoHideAsync();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

async function registerForPushNotificationsAsync() {
  let token;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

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
      token = (await Notifications.getExpoPushTokenAsync()).data;
    } catch (e) {
      console.log("Push token fetch failed. Run `eas init` to configure project ID.", e);
    }
  }
  return token;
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
    },
  },
};

export default function App() {
  const { isAuthenticated, user, initAuthListener, isInitializing, updateUser } = useAuthStore();
  const initTheme = useThemeStore((s) => s.initTheme);
  const { isDark } = useAppTheme();
  const [activeRouteName, setActiveRouteName] = useState('Discover');

  useEffect(() => {
    initTheme();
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
            transition: background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
                        transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
                        color 180ms ease;
          }
          .flayra-nav-item:hover {
            background-color: rgba(212, 175, 55, 0.12) !important;
            transform: translateX(3px);
          }
          .flayra-ring-item {
            transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
          }
          .flayra-ring-item:hover {
            transform: translateY(-4px) scale(1.06);
          }
          .flayra-card-hover {
            transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
                        border-color 220ms ease,
                        box-shadow 220ms ease;
          }
          .flayra-card-hover:hover {
            transform: translateY(-3px);
            border-color: rgba(212, 175, 55, 0.45) !important;
            box-shadow: 0 14px 32px rgba(0, 0, 0, 0.18) !important;
          }
          .flayra-btn-hover {
            transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
                        filter 180ms ease,
                        box-shadow 180ms ease;
          }
          .flayra-btn-hover:hover {
            transform: scale(1.03);
            filter: brightness(1.06);
          }
          .flayra-rail-transition {
            transition: width 240ms cubic-bezier(0.22, 1, 0.36, 1),
                        box-shadow 240ms ease;
          }
          .flayra-fade-in {
            animation: flayraFadeSlide 220ms cubic-bezier(0.22, 1, 0.36, 1);
          }
          @keyframes flayraFadeSlide {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `;
        document.head.appendChild(s);
      }
    }
    setTimeout(async () => {
      await SplashScreen.hideAsync().catch(console.warn);
    }, 400);
  }, []);

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      registerForPushNotificationsAsync().then(token => {
        if (token && token !== user.pushToken) {
          console.log('Push token:', token);
          updateUser({ pushToken: token });
        }
      });
    }
  }, [isAuthenticated, user?.id]);

  if (isInitializing) {
    return (
      <View style={styles.loadingContainer}>
        <ImageBackground
          source={require('./assets/images/splash_screen_bg.jpg')}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        >
          <LinearGradient
            colors={['rgba(7,7,9,0.5)', 'rgba(7,7,9,0.85)', '#070709']}
            style={StyleSheet.absoluteFill}
          />
          <ParticleBackground count={20} color={COLORS.gold} />
          
          <View style={styles.loadingContent}>
            <MotiView
              from={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 12 }}
              style={styles.logoBadge}
            >
              <Text style={styles.crownIcon}>👑</Text>
            </MotiView>

            <MotiView
              from={{ opacity: 0, translateY: 20 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: 'spring', delay: 200 }}
            >
              <Text style={styles.loadingText}>FLAYRA</Text>
              <Text style={styles.loadingSubtext}>THE ROYAL CAMPUS SOCIETY</Text>
            </MotiView>

            <MotiView
              from={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ type: 'timing', delay: 400 }}
              style={styles.spinnerContainer}
            >
              <ActivityIndicator size="large" color={COLORS.gold} />
            </MotiView>
          </View>
        </ImageBackground>
      </View>
    );
  }

  const isSetupRequired = isAuthenticated && user && !user.profileCompleted;

  return (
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
    </AppErrorBoundary>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, backgroundColor: COLORS.background },
  loadingContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  logoBadge: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(212, 175, 55, 0.15)',
    borderWidth: 2,
    borderColor: COLORS.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: COLORS.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
  },
  crownIcon: { fontSize: 42 },
  loadingText: { fontSize: 38, fontWeight: '900', color: COLORS.white, letterSpacing: 6, textAlign: 'center', textTransform: 'uppercase' },
  loadingSubtext: { fontSize: 11, color: COLORS.gold, marginTop: 8, fontWeight: '800', letterSpacing: 3, textAlign: 'center' },
  spinnerContainer: { marginTop: 40 },
});
