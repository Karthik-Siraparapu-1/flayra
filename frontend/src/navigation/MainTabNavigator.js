import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { Platform, View, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { SHADOWS } from '../theme/designSystem';
import { useAppTheme } from '../store/themeStore';
import DesktopSideNav from '../components/ui/DesktopSideNav';

import DiscoverScreen from '../screens/Main/DiscoverScreen';
import MapScreen from '../screens/Main/MapScreen';
import ChatStackNavigator from './ChatStackNavigator';
import ProfileScreen from '../screens/Main/ProfileScreen';
import ReelsScreen from '../screens/Main/ReelsScreen';
import RankingsScreen from '../screens/Main/RankingsScreen';
import ReelsUploadScreen from '../screens/Main/ReelsUploadScreen';
import RandomCallScreen from '../screens/Main/RandomCallScreen';
import CommunityStackNavigator from './CommunityStackNavigator';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function BottomTabs() {
  const { isDark, colors } = useAppTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isDesktopWeb = Platform.OS === 'web' && width >= 860;
  const activeColor = isDark ? '#A78BFA' : '#6D28D9';
  const bottomOffset = Platform.OS === 'web' ? 18 : Math.max(insets.bottom, 12) + 8;

  return (
    <Tab.Navigator
      initialRouteName="Discover"
      backBehavior="history"
      detachInactiveScreens={false}
      screenOptions={({ route }) => ({
        animation: 'fade',
        lazy: true,
        tabBarIcon: ({ focused, color }) => {
          let iconName;
          const isDiscover = route.name === 'Discover';

          if (route.name === 'Community') iconName = focused ? 'people' : 'people-outline';
          else if (route.name === 'Reels') iconName = focused ? 'play-circle' : 'play-circle-outline';
          else if (route.name === 'Discover') iconName = focused ? 'sparkles' : 'sparkles-outline';
          else if (route.name === 'Chats') iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          else if (route.name === 'Rankings') iconName = focused ? 'trophy' : 'trophy-outline';

          if (isDiscover) {
            if (focused) {
              return (
                <LinearGradient
                  colors={['#8B5CF6', '#EC4899', '#F43F5E']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.discoverTabActive}
                >
                  <Icon name={iconName} size={23} color="#FFFFFF" />
                </LinearGradient>
              );
            }
            return (
              <View
                style={[
                  styles.discoverTabWrapper,
                  {
                    backgroundColor: isDark ? 'rgba(139, 92, 246, 0.16)' : 'rgba(139, 92, 246, 0.10)',
                    borderColor: isDark ? 'rgba(139, 92, 246, 0.45)' : 'rgba(109, 40, 217, 0.28)',
                  },
                ]}
              >
                <Icon name={iconName} size={22} color={activeColor} />
              </View>
            );
          }

          return (
            <View style={styles.tabIconWrapper}>
              <Icon name={iconName} size={22} color={color} />
              {focused && (
                <View style={[styles.activeTabDot, { backgroundColor: activeColor }]} />
              )}
            </View>
          );
        },
        tabBarActiveTintColor: activeColor,
        tabBarInactiveTintColor: isDark ? '#7E7A94' : '#6B7280',
        tabBarShowLabel: false,
        tabBarItemStyle: {
          flex: 1,
          height: 64,
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: 0,
          ...(Platform.OS === 'web' ? { outlineStyle: 'none', borderRightWidth: 0, borderLeftWidth: 0 } : {}),
        },
        tabBarIconStyle: {
          width: 48,
          height: 48,
          alignItems: 'center',
          justifyContent: 'center',
        },
        tabBarStyle: isDesktopWeb
          ? { display: 'none' }
          : {
          position: 'absolute',
          bottom: bottomOffset,
          left: 16,
          right: 16,
          height: 64,
          paddingTop: 0,
          paddingBottom: 0,
          borderRadius: 32,
          backgroundColor: isDark
            ? (Platform.OS === 'ios' ? 'rgba(18, 14, 30, 0.88)' : 'rgba(18, 14, 30, 0.96)')
            : (Platform.OS === 'ios' ? 'rgba(255, 255, 255, 0.92)' : 'rgba(255, 255, 255, 0.98)'),
          borderTopWidth: 1,
          borderWidth: 1,
          borderColor: isDark ? 'rgba(139, 92, 246, 0.28)' : 'rgba(109, 40, 217, 0.14)',
          ...(isDark ? SHADOWS.royalCard : {
            shadowColor: '#6D28D9',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.12,
            shadowRadius: 18,
            elevation: 8,
          }),
          overflow: 'hidden',
          ...(Platform.OS === 'web' ? { maxWidth: 680, marginLeft: 'auto', marginRight: 'auto' } : {}),
        },
        tabBarBackground: () => (
          Platform.OS === 'ios' ? (
            <BlurView intensity={70} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} />
          ) : null
        ),
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
      })}
    >
      <Tab.Screen name="Community" component={CommunityStackNavigator} />
      <Tab.Screen name="Reels" component={ReelsScreen} />
      <Tab.Screen name="Discover" component={DiscoverScreen} />
      <Tab.Screen name="Chats" component={ChatStackNavigator} />
      <Tab.Screen name="Rankings" component={RankingsScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabIconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 44,
    position: 'relative',
  },
  activeTabDot: {
    position: 'absolute',
    bottom: 2,
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  discoverTabWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  discoverTabActive: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
});

export default function MainTabNavigator({ activeRouteName = 'Discover', navigationRef }) {
  const { width } = useWindowDimensions();
  const isDesktopWeb = Platform.OS === 'web' && width >= 860;

  return (
    <View style={{ flex: 1, flexDirection: 'row' }}>
      <DesktopSideNav activeRouteName={activeRouteName} navigationRef={navigationRef} />
      <View style={{ flex: 1, marginLeft: isDesktopWeb ? 80 : 0 }}>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            animation: 'fade_from_bottom',
            animationDuration: 220,
          }}
        >
      <Stack.Screen name="BottomTabs" component={BottomTabs} />
      <Stack.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ 
          presentation: 'card',
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen 
        name="Map" 
        component={MapScreen} 
        options={{ animation: 'fade' }}
      />
      <Stack.Screen 
        name="ReelsUpload" 
        component={ReelsUploadScreen} 
        options={{ presentation: 'fullScreenModal' }}
      />
      <Stack.Screen 
        name="RandomCall" 
        component={RandomCallScreen} 
        options={{ presentation: 'fullScreenModal' }}
      />
      <Stack.Screen 
        name="BlindDateOnboarding" 
        component={require('../screens/Main/BlindDateOnboardingScreen').default} 
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen 
        name="BlindDateMatch" 
        component={require('../screens/Main/BlindDateMatchScreen').default} 
        options={{ animation: 'fade' }}
      />
      <Stack.Screen 
        name="MyCrushhList" 
        component={require('../screens/Main/MyCrushhListScreen').default} 
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen 
        name="CrushhLeaderboard" 
        component={require('../screens/Main/CrushhLeaderboardScreen').default} 
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen 
        name="CreateHangout" 
        component={require('../screens/CreateHangoutScreen').default} 
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen 
        name="HangoutPings" 
        component={require('../screens/HangoutPingsScreen').default} 
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="CampusWall"
        component={require('../screens/Main/CampusWallScreen').default}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name="PostsFeed"
        component={require('../screens/Main/PostsFeedScreen').default}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="CampusCatalog"
        component={require('../screens/Main/CampusCatalogScreen').default}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="Legal"
        component={require('../screens/LegalScreen').default}
        options={{ animation: 'slide_from_right' }}
      />
        </Stack.Navigator>
      </View>
    </View>
  );
}
