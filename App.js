import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';

import HomeScreen from './screens/HomeScreen';
import CompassScreen from './screens/CompassScreen';
import HistoryScreen from './screens/HistoryScreen';

const Tab = createBottomTabNavigator();

// Simple emoji icons keep this dependency-free — no icon font/library needed.
const TAB_ICONS = {
  Home: '📈',
  Compass: '🧭',
  History: '🗓️',
};

/**
 * App
 *
 * Root component. Sets up bottom-tab navigation between the three
 * screens: live motion tracking (steps + shakes), the compass, and
 * persisted step history.
 */
export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: '#7C6FE8',
          tabBarInactiveTintColor: '#6E6894',
          tabBarStyle: { backgroundColor: '#1E1B2E', borderTopColor: '#3D3860' },
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 18, color }}>{TAB_ICONS[route.name]}</Text>
          ),
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Compass" component={CompassScreen} />
        <Tab.Screen name="History" component={HistoryScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
