import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LandingScreen from '../screens/Auth/LandingScreen';
import LoginScreen from '../screens/Auth/LoginScreen';
import ProfileSetupScreen from '../screens/Auth/ProfileSetupScreen';
import LegalScreen from '../screens/LegalScreen';
import useAuthStore from '../store/authStore';

const Stack = createNativeStackNavigator();

export default function AuthNavigator() {
  const { isAuthenticated, user } = useAuthStore();
  const isSetupRequired = isAuthenticated && user && !user.profileCompleted;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
      {isSetupRequired ? (
        <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
      ) : (
        <>
          <Stack.Screen name="Landing" component={LandingScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
        </>
      )}
      <Stack.Screen name="Legal" component={LegalScreen} />
    </Stack.Navigator>
  );
}
