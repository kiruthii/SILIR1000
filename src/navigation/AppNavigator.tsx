import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import DashboardScreen from '../screens/DashboardScreen';
import SetupConnectionScreen from '../screens/SetupConnectionScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#0a0f1e' },
          headerTintColor: '#22d3ee',
          headerTitleStyle: { color: '#f0f9ff', fontWeight: '700' },
          contentStyle: { backgroundColor: '#0a0f1e' },
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={({ route }: any) => ({
            title: route.params?.config?.dashboards?.[0]?.dashboardName || 'Dashboard',
          })}
        />
        <Stack.Screen
          name="Setup"
          component={SetupConnectionScreen}
          options={{ title: 'New Connection' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}