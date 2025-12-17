import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  FlatList,
} from 'react-native';
import { getTodayWorkouts, saveWorkout } from '../utils/storage';

const WORKOUT_TYPES = [
  'Running', 'Cycling', 'Swimming', 'Walking', 'Weight Lifting',
  'Yoga', 'Pilates', 'HIIT', 'Dancing', 'Other'
];

export default function WorkoutTracker({ navigation }) {
  const [workouts, setWorkouts] = useState([]);
  const [type, setType] = useState('');
  const [duration, setDuration] = useState('');
  const [calories, setCalories] = useState('');

  useEffect(() => {
    loadWorkouts();
    const unsubscribe = navigation.addListener('focus', loadWorkouts);
    return unsubscribe;
  }, [navigation]);

  const loadWorkouts = async () => {
    const todayWorkouts = await getTodayWorkouts();
    setWorkouts(todayWorkouts);
  };

  const handleAddWorkout = async () => {
    if (!type || !duration || !calories) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const workout = {
      type: type.trim(),
      duration: parseInt(duration),
      calories: parseInt(calories),
    };

    const success = await saveWorkout(workout);
    if (success) {
      Alert.alert('Success', 'Workout added!');
      setType('');
      setDuration('');
      setCalories('');
      loadWorkouts();
    } else {
      Alert.alert('Error', 'Failed to save workout');
    }
  };

  const renderWorkout = ({ item }) => (
    <View style={styles.workoutItem}>
      <View style={styles.workoutInfo}>
        <Text style={styles.workoutType}>{item.type}</Text>
        <Text style={styles.workoutDetails}>
          {item.duration} min • {item.calories} kcal
        </Text>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Workout Tracker</Text>
        <Text style={styles.subtitle}>Log your daily workouts</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Workout Type</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
          {WORKOUT_TYPES.map((workoutType) => (
            <TouchableOpacity
              key={workoutType}
              style={[
                styles.typeButton,
                type === workoutType && styles.typeButtonActive,
              ]}
              onPress={() => setType(workoutType)}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  type === workoutType && styles.typeButtonTextActive,
                ]}
              >
                {workoutType}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.label}>Duration (minutes)</Text>
        <TextInput
          style={styles.input}
          value={duration}
          onChangeText={setDuration}
          placeholder="e.g., 30"
          keyboardType="numeric"
        />

        <Text style={styles.label}>Calories Burned</Text>
        <TextInput
          style={styles.input}
          value={calories}
          onChangeText={setCalories}
          placeholder="e.g., 300"
          keyboardType="numeric"
        />

        <TouchableOpacity style={styles.addButton} onPress={handleAddWorkout}>
          <Text style={styles.addButtonText}>Add Workout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.listContainer}>
        <Text style={styles.listTitle}>Today's Workouts ({workouts.length})</Text>
        {workouts.length > 0 ? (
          <FlatList
            data={workouts}
            renderItem={renderWorkout}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No workouts logged today</Text>
            <Text style={styles.emptySubtext}>Start tracking your fitness journey!</Text>
          </View>
        )}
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
    backgroundColor: '#FF6B6B',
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
  form: {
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
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 15,
    marginBottom: 10,
  },
  typeScroll: {
    marginVertical: 10,
  },
  typeButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    marginRight: 10,
  },
  typeButtonActive: {
    backgroundColor: '#FF6B6B',
  },
  typeButtonText: {
    fontSize: 14,
    color: '#666',
  },
  typeButtonTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#F9F9F9',
  },
  addButton: {
    backgroundColor: '#FF6B6B',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  addButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  listContainer: {
    margin: 15,
    marginTop: 0,
  },
  listTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  workoutItem: {
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  workoutInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  workoutType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  workoutDetails: {
    fontSize: 14,
    color: '#666',
  },
  emptyState: {
    backgroundColor: '#FFF',
    padding: 40,
    borderRadius: 10,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 5,
  },
});

