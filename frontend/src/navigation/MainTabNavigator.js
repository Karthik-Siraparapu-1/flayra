import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { Platform, View, StyleSheet } from 'react-native';
import { COLORS, SHADOWS } from '../theme/designSystem';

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
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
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
                focused ? styles.discoverTabActive : styles.discoverTabInactive
              ]}>
                <Icon 
                  name={iconName} 
                  size={26} 
                  color={focused ? '#070709' : COLORS.gold} 
                />
              </View>
            );
          }

          return (
            <View style={styles.tabIconWrapper}>
              <Icon name={iconName} size={22} color={color} />
              {focused && <View style={styles.activeTabDot} />}
            </View>
          );
        },
        tabBarActiveTintColor: COLORS.gold,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarShowLabel: false,
        tabBarStyle: { 
          position: 'absolute',
          bottom: Platform.OS === 'ios' ? 28 : 20,
          left: 18,
          right: 18,
          height: 68,
          borderRadius: 34,
          backgroundColor: Platform.OS === 'ios' ? 'rgba(14, 13, 20, 0.78)' : 'rgba(14, 13, 20, 0.92)',
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: 'rgba(212, 175, 55, 0.22)',
          ...SHADOWS.royalCard,
          paddingBottom: 0,
          overflow: 'hidden',
        },
        tabBarBackground: () => (
          Platform.OS === 'ios' ? (
            <BlurView intensity={70} tint="dark" style={StyleSheet.absoluteFillObject} />
          ) : null
        ),
        headerShown: false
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

export default function MainTabNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="BottomTabs" component={BottomTabs} />
      <Stack.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ 
          presentation: 'transparentModal',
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
    </Stack.Navigator>
  );
}
