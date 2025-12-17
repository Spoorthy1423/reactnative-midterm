import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { getWaterData, addWater, getGoals } from '../utils/storage';

const WATER_AMOUNTS = [100, 200, 250, 300, 500];

export default function WaterTracker({ navigation }) {
  const [waterAmount, setWaterAmount] = useState(0);
  const [goals, setGoals] = useState({ water: 2000 });

  useEffect(() => {
    loadData();
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation]);

  const loadData = async () => {
    const waterData = await getWaterData();
    const userGoals = await getGoals();
    setWaterAmount(waterData.amount);
    setGoals(userGoals);
  };

  const handleAddWater = async (amount) => {
    const success = await addWater(amount);
    if (success) {
      await loadData();
    } else {
      Alert.alert('Error', 'Failed to add water');
    }
  };

  const waterPercentage = goals.water > 0 ? (waterAmount / goals.water) * 100 : 0;
  const remaining = Math.max(0, goals.water - waterAmount);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Water Tracker</Text>
        <Text style={styles.subtitle}>Stay hydrated!</Text>
      </View>

      <View style={styles.content}>
        {/* Water Progress Circle */}
        <View style={styles.progressContainer}>
          <View style={styles.circle}>
            <Text style={styles.circleAmount}>{waterAmount}</Text>
            <Text style={styles.circleUnit}>ml</Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${Math.min(waterPercentage, 100)}%` }]}
            />
          </View>
          <Text style={styles.progressText}>
            {waterPercentage.toFixed(0)}% of {goals.water}ml goal
          </Text>
          <Text style={styles.remainingText}>
            {remaining}ml remaining
          </Text>
        </View>

        {/* Quick Add Buttons */}
        <View style={styles.quickAddSection}>
          <Text style={styles.sectionTitle}>Quick Add</Text>
          <View style={styles.quickAddButtons}>
            {WATER_AMOUNTS.map((amount) => (
              <TouchableOpacity
                key={amount}
                style={styles.quickAddButton}
                onPress={() => handleAddWater(amount)}
              >
                <Text style={styles.quickAddButtonText}>+{amount}ml</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Custom Amount */}
        <View style={styles.customSection}>
          <Text style={styles.sectionTitle}>Custom Amount</Text>
          <View style={styles.customButtons}>
            <TouchableOpacity
              style={styles.customButton}
              onPress={() => handleAddWater(50)}
            >
              <Text style={styles.customButtonText}>+50ml</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.customButton}
              onPress={() => handleAddWater(150)}
            >
              <Text style={styles.customButtonText}>+150ml</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.customButton}
              onPress={() => handleAddWater(250)}
            >
              <Text style={styles.customButtonText}>+250ml</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Tips */}
        <View style={styles.tipsSection}>
          <Text style={styles.tipsTitle}>💡 Hydration Tips</Text>
          <Text style={styles.tipText}>• Drink water first thing in the morning</Text>
          <Text style={styles.tipText}>• Keep a water bottle with you</Text>
          <Text style={styles.tipText}>• Drink before you feel thirsty</Text>
          <Text style={styles.tipText}>• Set reminders throughout the day</Text>
        </View>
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
  content: {
    padding: 20,
  },
  progressContainer: {
    backgroundColor: '#FFF',
    padding: 30,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  circle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#E8F8F7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  circleAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#4ECDC4',
  },
  circleUnit: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  progressBar: {
    width: '100%',
    height: 15,
    backgroundColor: '#E0E0E0',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4ECDC4',
    borderRadius: 10,
  },
  progressText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    marginTop: 10,
  },
  remainingText: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  quickAddSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  quickAddButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickAddButton: {
    width: '48%',
    backgroundColor: '#4ECDC4',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  quickAddButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  customSection: {
    marginBottom: 20,
  },
  customButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  customButton: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 5,
    borderWidth: 2,
    borderColor: '#4ECDC4',
  },
  customButtonText: {
    color: '#4ECDC4',
    fontSize: 14,
    fontWeight: '600',
  },
  tipsSection: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  tipText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    lineHeight: 20,
  },
});

