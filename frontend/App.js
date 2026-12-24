import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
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

export default function App() {
  const { isAuthenticated, user, initAuthListener, isInitializing, updateUser } = useAuthStore();
  const initTheme = useThemeStore((s) => s.initTheme);
  const { isDark } = useAppTheme();

  useEffect(() => {
    initTheme();
    initAuthListener();
    setTimeout(async () => {
      await SplashScreen.hideAsync().catch(console.warn);
    }, 1500);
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
    <>
      <NavigationContainer>
        {!isAuthenticated || isSetupRequired ? (
          <AuthNavigator />
        ) : (
          <>
            <MainTabNavigator />
            <HangoutRadar />
          </>
        )}
      </NavigationContainer>
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </>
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
