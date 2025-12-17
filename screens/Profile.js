import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import {
  getProfile,
  saveProfile,
  getGoals,
  saveGoals,
} from '../utils/storage';
import {
  requestPermissions,
  scheduleAllReminders,
} from '../utils/notifications';

export default function Profile({ navigation }) {
  const [profile, setProfile] = useState({ name: '', age: '', weight: '', height: '' });
  const [goals, setGoals] = useState({ water: 2000, calories: 2000 });
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    loadData();
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation]);

  const loadData = async () => {
    const userProfile = await getProfile();
    const userGoals = await getGoals();
    setProfile(userProfile);
    setGoals(userGoals);
  };

  const handleSaveProfile = async () => {
    const success = await saveProfile(profile);
    if (success) {
      Alert.alert('Success', 'Profile saved!');
    } else {
      Alert.alert('Error', 'Failed to save profile');
    }
  };

  const handleSaveGoals = async () => {
    if (goals.water <= 0 || goals.calories <= 0) {
      Alert.alert('Error', 'Goals must be greater than 0');
      return;
    }
    const success = await saveGoals(goals);
    if (success) {
      Alert.alert('Success', 'Goals updated!');
    } else {
      Alert.alert('Error', 'Failed to save goals');
    }
  };

  const handleEnableNotifications = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Info', 'Notifications are not available on web platform. Please use the mobile app for notifications.');
      return;
    }
    
    const granted = await requestPermissions();
    if (granted) {
      await scheduleAllReminders();
      setNotificationsEnabled(true);
      Alert.alert('Success', 'Notifications enabled!');
    } else {
      Alert.alert('Error', 'Notification permissions denied');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.subtitle}>Manage your settings</Text>
      </View>

      {/* Profile Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personal Information</Text>
        
        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          value={profile.name}
          onChangeText={(text) => setProfile({ ...profile, name: text })}
          placeholder="Enter your name"
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>Age</Text>
        <TextInput
          style={styles.input}
          value={profile.age}
          onChangeText={(text) => setProfile({ ...profile, age: text })}
          placeholder="Enter your age"
          placeholderTextColor="#999"
          keyboardType="numeric"
        />

        <Text style={styles.label}>Weight (kg)</Text>
        <TextInput
          style={styles.input}
          value={profile.weight}
          onChangeText={(text) => setProfile({ ...profile, weight: text })}
          placeholder="Enter your weight"
          placeholderTextColor="#999"
          keyboardType="numeric"
        />

        <Text style={styles.label}>Height (cm)</Text>
        <TextInput
          style={styles.input}
          value={profile.height}
          onChangeText={(text) => setProfile({ ...profile, height: text })}
          placeholder="Enter your height"
          placeholderTextColor="#999"
          keyboardType="numeric"
        />

        <TouchableOpacity style={styles.saveButton} onPress={handleSaveProfile}>
          <Text style={styles.saveButtonText}>Save Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Goals Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Daily Goals</Text>
        
        <Text style={styles.label}>Water Goal (ml)</Text>
        <TextInput
          style={styles.input}
          value={goals.water.toString()}
          onChangeText={(text) => setGoals({ ...goals, water: parseInt(text) || 0 })}
          placeholder="e.g., 2000"
          placeholderTextColor="#999"
          keyboardType="numeric"
        />

        <Text style={styles.label}>Calorie Goal (kcal)</Text>
        <TextInput
          style={styles.input}
          value={goals.calories.toString()}
          onChangeText={(text) => setGoals({ ...goals, calories: parseInt(text) || 0 })}
          placeholder="e.g., 2000"
          placeholderTextColor="#999"
          keyboardType="numeric"
        />

        <TouchableOpacity style={styles.saveButton} onPress={handleSaveGoals}>
          <Text style={styles.saveButtonText}>Save Goals</Text>
        </TouchableOpacity>
      </View>

      {/* Notifications Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <Text style={styles.notificationText}>
          Enable reminders for water intake and workouts
        </Text>
        <TouchableOpacity
          style={[
            styles.notificationButton,
            notificationsEnabled && styles.notificationButtonActive,
          ]}
          onPress={handleEnableNotifications}
        >
          <Text
            style={[
              styles.notificationButtonText,
              notificationsEnabled && styles.notificationButtonTextActive,
            ]}
          >
            {notificationsEnabled ? '✓ Notifications Enabled' : 'Enable Notifications'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* App Info */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>FitTrack Pro v1.0.0</Text>
        <Text style={styles.footerText}>Track your fitness journey</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#6C5CE7',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFF',
  },
  subtitle: {
    fontSize: 16,
    color: '#FFF',
    marginTop: 5,
  },
  section: {
    backgroundColor: '#FFF',
    margin: 15,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 15,
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
    color: '#333',
  },
  saveButton: {
    backgroundColor: '#6C5CE7',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  notificationText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  notificationButton: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  notificationButtonActive: {
    backgroundColor: '#6C5CE7',
    borderColor: '#6C5CE7',
  },
  notificationButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  notificationButtonTextActive: {
    color: '#FFF',
  },
  footer: {
    padding: 30,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    marginBottom: 5,
  },
});

