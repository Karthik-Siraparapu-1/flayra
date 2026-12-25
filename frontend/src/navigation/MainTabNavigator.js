import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { Platform, View, StyleSheet, useWindowDimensions } from 'react-native';
import { COLORS, SHADOWS } from '../theme/designSystem';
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
  const isDesktopWeb = Platform.OS === 'web' && width >= 860;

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
          else if (route.name === 'Discover') iconName = focused ? 'flame' : 'flame-outline';
          else if (route.name === 'Chats') iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          else if (route.name === 'Rankings') iconName = focused ? 'trophy' : 'trophy-outline';

          if (isDiscover) {
            return (
              <View style={[
                styles.discoverTabWrapper,
                focused
                  ? styles.discoverTabActive
                  : {
                      backgroundColor: isDark ? 'rgba(212, 175, 55, 0.14)' : 'rgba(184, 146, 40, 0.14)',
                      borderColor: isDark ? 'rgba(212, 175, 55, 0.42)' : 'rgba(150, 120, 30, 0.4)',
                    }
              ]}>
                <Icon 
                  name={iconName} 
                  size={24} 
                  color={focused ? '#09090B' : (isDark ? COLORS.gold : '#8C6A11')} 
                />
              </View>
            );
          }

          return (
            <View style={styles.tabIconWrapper}>
              <Icon name={iconName} size={22} color={color} />
              {focused && (
                <View
                  style={[
                    styles.activeTabDot,
                    { backgroundColor: isDark ? COLORS.gold : '#8C6A11' },
                  ]}
                />
              )}
            </View>
          );
        },
        tabBarActiveTintColor: isDark ? COLORS.gold : '#8C6A11',
        tabBarInactiveTintColor: isDark ? '#71717A' : '#6B7280',
        tabBarShowLabel: false,
        tabBarItemStyle: Platform.OS === 'web' ? { outlineStyle: 'none', borderRightWidth: 0, borderLeftWidth: 0 } : undefined,
        tabBarStyle: isDesktopWeb
          ? { display: 'none' }
          : {
          position: 'absolute',
          bottom: Platform.OS === 'ios' ? 26 : 18,
          left: 18,
          right: 18,
          height: 66,
          borderRadius: 33,
          backgroundColor: isDark
            ? (Platform.OS === 'ios' ? 'rgba(14, 13, 18, 0.84)' : 'rgba(14, 13, 18, 0.96)')
            : (Platform.OS === 'ios' ? 'rgba(255, 255, 255, 0.90)' : 'rgba(255, 255, 255, 0.98)'),
          borderTopWidth: 1,
          borderWidth: 1,
          borderColor: isDark ? 'rgba(212, 175, 55, 0.24)' : 'rgba(17, 17, 21, 0.12)',
          ...(isDark ? SHADOWS.royalCard : {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.12,
            shadowRadius: 20,
            elevation: 8,
          }),
          paddingBottom: 0,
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
    height: 38,
    position: 'relative',
  },
  activeTabDot: {
    position: 'absolute',
    bottom: -6,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.gold,
  },
  discoverTabWrapper: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  discoverTabActive: {
    backgroundColor: COLORS.gold,
    borderColor: COLORS.goldLight,
    ...SHADOWS.glowGold,
  },
  discoverTabInactive: {
    backgroundColor: 'rgba(212, 175, 55, 0.12)',
    borderColor: 'rgba(212, 175, 55, 0.35)',
  }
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
        </Stack.Navigator>
      </View>
    </View>
  );
}
