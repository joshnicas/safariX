import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen     from './screens/SplashScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import AuthScreen       from './screens/AuthScreen';
import Home             from './screens/Home';
import MyRoutesScreen   from './screens/MyroutesScreen';
import SavedStopsScreen from './screens/SavedStopScreen';
import TripHistoryScreen from './screens/TripHistoryScreen';
import AlertsScreen     from './screens/AlertsScreen';
import SettingsScreen   from './screens/SettingsScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Splash"      component={SplashScreen} />
        <Stack.Screen name="Onboarding"  component={OnboardingScreen} />
        <Stack.Screen name="SignUp"      component={AuthScreen} initialParams={{ tab: 'signup' }} />
        <Stack.Screen name="Login"       component={AuthScreen} initialParams={{ tab: 'login' }} />
        <Stack.Screen name="HomeMain"    component={Home} />
        <Stack.Screen name="MyRoutes"    component={MyRoutesScreen} />
        <Stack.Screen name="SavedStops" component={SavedStopsScreen} />
        <Stack.Screen name="TripHistory" component={TripHistoryScreen} />
        <Stack.Screen name="Alerts"      component={AlertsScreen} />
        <Stack.Screen name="Settings"    component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}