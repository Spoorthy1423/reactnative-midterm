import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { Text } from 'react-native';
import { checkAndResetDailyData } from './utils/storage';
import { requestPermissions } from './utils/notifications';

// Screens
import Dashboard from './screens/Dashboard';
import WorkoutTracker from './screens/WorkoutTracker';
import WaterTracker from './screens/WaterTracker';
import MealTracker from './screens/MealTracker';
import WeeklyReport from './screens/WeeklyReport';
import Profile from './screens/Profile';

const Tab = createBottomTabNavigator();

export default function App() {
  useEffect(() => {
    // Check and reset daily data on app start
    checkAndResetDailyData();
    
    // Request notification permissions
    requestPermissions();
  }, []);

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#4ECDC4',
          tabBarInactiveTintColor: '#999',
          tabBarStyle: {
            backgroundColor: '#FFF',
            borderTopWidth: 1,
            borderTopColor: '#E0E0E0',
            height: 60,
            paddingBottom: 8,
            paddingTop: 8,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
        }}
      >
        <Tab.Screen
          name="Dashboard"
          component={Dashboard}
          options={{
            tabBarLabel: 'Dashboard',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: 24 }}>📊</Text>
            ),
          }}
        />
        <Tab.Screen
          name="Workout Tracker"
          component={WorkoutTracker}
          options={{
            tabBarLabel: 'Workout',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: 24 }}>🏋️</Text>
            ),
          }}
        />
        <Tab.Screen
          name="Water Tracker"
          component={WaterTracker}
          options={{
            tabBarLabel: 'Water',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: 24 }}>💧</Text>
            ),
          }}
        />
        <Tab.Screen
          name="Meal Tracker"
          component={MealTracker}
          options={{
            tabBarLabel: 'Meals',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: 24 }}>🍽️</Text>
            ),
          }}
        />
        <Tab.Screen
          name="Weekly Report"
          component={WeeklyReport}
          options={{
            tabBarLabel: 'Report',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: 24 }}>📈</Text>
            ),
          }}
        />
        <Tab.Screen
          name="Profile"
          component={Profile}
          options={{
            tabBarLabel: 'Profile',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ fontSize: 24 }}>👤</Text>
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
