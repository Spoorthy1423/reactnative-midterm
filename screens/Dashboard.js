import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import {
  getTodayWorkouts,
  getTodayMeals,
  getWaterData,
  getGoals,
  checkAndResetDailyData,
} from '../utils/storage';

export default function Dashboard({ navigation }) {
  const [workouts, setWorkouts] = useState([]);
  const [meals, setMeals] = useState([]);
  const [water, setWater] = useState(0);
  const [goals, setGoals] = useState({ water: 2000, calories: 2000 });
  const [refreshing, setRefreshing] = useState(false);
  const [totalCalories, setTotalCalories] = useState(0);

  const loadData = async () => {
    await checkAndResetDailyData();
    const todayWorkouts = await getTodayWorkouts();
    const todayMeals = await getTodayMeals();
    const waterData = await getWaterData();
    const userGoals = await getGoals();

    setWorkouts(todayWorkouts);
    setMeals(todayMeals);
    setWater(waterData.amount);
    setGoals(userGoals);

    const workoutCalories = todayWorkouts.reduce((sum, w) => sum + (w.calories || 0), 0);
    const mealCalories = todayMeals.reduce((sum, m) => sum + (m.calories || 0), 0);
    setTotalCalories(workoutCalories + mealCalories);
  };

  useEffect(() => {
    loadData();
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const waterPercentage = goals.water > 0 ? (water / goals.water) * 100 : 0;
  const caloriesPercentage = goals.calories > 0 ? (totalCalories / goals.calories) * 100 : 0;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>Today's Progress</Text>
      </View>

      {/* Water Tracker Card */}
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('Water Tracker')}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>💧 Water Intake</Text>
          <Text style={styles.cardValue}>{water}ml / {goals.water}ml</Text>
        </View>
        <View style={styles.progressBar}>
          <View
            style={[styles.progressFill, { width: `${Math.min(waterPercentage, 100)}%` }]}
          />
        </View>
        <Text style={styles.percentage}>{waterPercentage.toFixed(0)}%</Text>
      </TouchableOpacity>

      {/* Calories Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>🔥 Calories</Text>
          <Text style={styles.cardValue}>{totalCalories} / {goals.calories} kcal</Text>
        </View>
        <View style={styles.progressBar}>
          <View
            style={[styles.progressFill, { width: `${Math.min(caloriesPercentage, 100)}%`, backgroundColor: '#FF6B6B' }]}
          />
        </View>
        <Text style={styles.percentage}>{caloriesPercentage.toFixed(0)}%</Text>
      </View>

      {/* Workouts Summary */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>🏋️ Workouts Today</Text>
          <Text style={styles.cardValue}>{workouts.length} workouts</Text>
        </View>
        {workouts.length > 0 ? (
          <View style={styles.list}>
            {workouts.slice(0, 3).map((workout) => (
              <View key={workout.id} style={styles.listItem}>
                <Text style={styles.listItemText}>{workout.type}</Text>
                <Text style={styles.listItemSubtext}>
                  {workout.duration} min • {workout.calories} kcal
                </Text>
              </View>
            ))}
            {workouts.length > 3 && (
              <TouchableOpacity
                onPress={() => navigation.navigate('Workout Tracker')}
              >
                <Text style={styles.seeMore}>See all workouts →</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => navigation.navigate('Workout Tracker')}
          >
            <Text style={styles.emptyButtonText}>Add your first workout</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Meals Summary */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>🍽️ Meals Today</Text>
          <Text style={styles.cardValue}>{meals.length} meals</Text>
        </View>
        {meals.length > 0 ? (
          <View style={styles.list}>
            {meals.slice(0, 3).map((meal) => (
              <View key={meal.id} style={styles.listItem}>
                <Text style={styles.listItemText}>{meal.food}</Text>
                <Text style={styles.listItemSubtext}>{meal.calories} kcal</Text>
              </View>
            ))}
            {meals.length > 3 && (
              <TouchableOpacity
                onPress={() => navigation.navigate('Meal Tracker')}
              >
                <Text style={styles.seeMore}>See all meals →</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => navigation.navigate('Meal Tracker')}
          >
            <Text style={styles.emptyButtonText}>Log your first meal</Text>
          </TouchableOpacity>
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
    backgroundColor: '#4ECDC4',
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
  card: {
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  cardValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4ECDC4',
  },
  progressBar: {
    height: 10,
    backgroundColor: '#E0E0E0',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4ECDC4',
    borderRadius: 5,
  },
  percentage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'right',
  },
  list: {
    marginTop: 10,
  },
  listItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  listItemText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  listItemSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  seeMore: {
    fontSize: 14,
    color: '#4ECDC4',
    fontWeight: '600',
    marginTop: 10,
    textAlign: 'right',
  },
  emptyButton: {
    padding: 15,
    backgroundColor: '#F0F0F0',
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  emptyButtonText: {
    fontSize: 14,
    color: '#666',
  },
});

