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
import { getTodayMeals, saveMeal } from '../utils/storage';

export default function MealTracker({ navigation }) {
  const [meals, setMeals] = useState([]);
  const [food, setFood] = useState('');
  const [calories, setCalories] = useState('');

  useEffect(() => {
    loadMeals();
    const unsubscribe = navigation.addListener('focus', loadMeals);
    return unsubscribe;
  }, [navigation]);

  const loadMeals = async () => {
    const todayMeals = await getTodayMeals();
    setMeals(todayMeals);
  };

  const handleAddMeal = async () => {
    if (!food || !calories) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const meal = {
      food: food.trim(),
      calories: parseInt(calories),
    };

    const success = await saveMeal(meal);
    if (success) {
      Alert.alert('Success', 'Meal logged!');
      setFood('');
      setCalories('');
      loadMeals();
    } else {
      Alert.alert('Error', 'Failed to save meal');
    }
  };

  const totalCalories = meals.reduce((sum, meal) => sum + (meal.calories || 0), 0);

  const renderMeal = ({ item }) => (
    <View style={styles.mealItem}>
      <View style={styles.mealInfo}>
        <Text style={styles.mealFood}>{item.food}</Text>
        <Text style={styles.mealCalories}>{item.calories} kcal</Text>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Meal Tracker</Text>
        <Text style={styles.subtitle}>Log your daily meals</Text>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Total Calories Today</Text>
        <Text style={styles.summaryValue}>{totalCalories} kcal</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Food Item</Text>
        <TextInput
          style={styles.input}
          value={food}
          onChangeText={setFood}
          placeholder="e.g., Grilled Chicken Salad"
        />

        <Text style={styles.label}>Calories</Text>
        <TextInput
          style={styles.input}
          value={calories}
          onChangeText={setCalories}
          placeholder="e.g., 350"
          keyboardType="numeric"
        />

        <TouchableOpacity style={styles.addButton} onPress={handleAddMeal}>
          <Text style={styles.addButtonText}>Add Meal</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.listContainer}>
        <Text style={styles.listTitle}>Today's Meals ({meals.length})</Text>
        {meals.length > 0 ? (
          <FlatList
            data={meals}
            renderItem={renderMeal}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No meals logged today</Text>
            <Text style={styles.emptySubtext}>Start tracking your nutrition!</Text>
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
    backgroundColor: '#95E1D3',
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
  summaryCard: {
    backgroundColor: '#FFF',
    margin: 15,
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  summaryValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#95E1D3',
  },
  form: {
    backgroundColor: '#FFF',
    margin: 15,
    marginTop: 0,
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
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#F9F9F9',
  },
  addButton: {
    backgroundColor: '#95E1D3',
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
  mealItem: {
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
  mealInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mealFood: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  mealCalories: {
    fontSize: 14,
    color: '#95E1D3',
    fontWeight: '600',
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

