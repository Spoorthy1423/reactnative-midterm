import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { getWeeklyData, getGoals } from '../utils/storage';

const screenWidth = Dimensions.get('window').width;

export default function WeeklyReport({ navigation }) {
  const [weekData, setWeekData] = useState([]);
  const [goals, setGoals] = useState({ water: 2000, calories: 2000 });

  useEffect(() => {
    loadData();
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation]);

  const loadData = async () => {
    const data = await getWeeklyData();
    const userGoals = await getGoals();
    setWeekData(data);
    setGoals(userGoals);
  };

  const getDayLabel = (dateStr) => {
    const date = new Date(dateStr);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[date.getDay()];
  };

  const caloriesData = {
    labels: weekData.map((d) => getDayLabel(d.date)),
    datasets: [
      {
        data: weekData.map((d) => d.calories),
        color: (opacity = 1) => `rgba(255, 107, 107, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  const waterData = {
    labels: weekData.map((d) => getDayLabel(d.date)),
    datasets: [
      {
        data: weekData.map((d) => d.water),
        color: (opacity = 1) => `rgba(78, 205, 196, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#ffa726',
    },
  };

  const totalCalories = weekData.reduce((sum, d) => sum + d.calories, 0);
  const totalWater = weekData.reduce((sum, d) => sum + d.water, 0);
  const totalWorkouts = weekData.reduce((sum, d) => sum + d.workouts, 0);
  const avgCalories = weekData.length > 0 ? Math.round(totalCalories / weekData.length) : 0;
  const avgWater = weekData.length > 0 ? Math.round(totalWater / weekData.length) : 0;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Weekly Report</Text>
        <Text style={styles.subtitle}>7-Day Progress Overview</Text>
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{totalCalories}</Text>
          <Text style={styles.summaryLabel}>Total Calories</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{totalWater}ml</Text>
          <Text style={styles.summaryLabel}>Total Water</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{totalWorkouts}</Text>
          <Text style={styles.summaryLabel}>Total Workouts</Text>
        </View>
      </View>

      {/* Calories Chart */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>🔥 Calories Burned</Text>
        <Text style={styles.chartSubtitle}>Avg: {avgCalories} kcal/day</Text>
        {weekData.length > 0 ? (
          <LineChart
            data={caloriesData}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
            withInnerLines={true}
            withOuterLines={true}
            withVerticalLabels={true}
            withHorizontalLabels={true}
            yAxisLabel=""
            yAxisSuffix=" kcal"
          />
        ) : (
          <View style={styles.emptyChart}>
            <Text style={styles.emptyChartText}>No data available</Text>
          </View>
        )}
      </View>

      {/* Water Chart */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>💧 Water Intake</Text>
        <Text style={styles.chartSubtitle}>Avg: {avgWater}ml/day</Text>
        {weekData.length > 0 ? (
          <LineChart
            data={waterData}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
            withInnerLines={true}
            withOuterLines={true}
            withVerticalLabels={true}
            withHorizontalLabels={true}
            yAxisLabel=""
            yAxisSuffix=" ml"
          />
        ) : (
          <View style={styles.emptyChart}>
            <Text style={styles.emptyChartText}>No data available</Text>
          </View>
        )}
      </View>

      {/* Daily Breakdown */}
      <View style={styles.breakdownContainer}>
        <Text style={styles.breakdownTitle}>Daily Breakdown</Text>
        {weekData.map((day, index) => (
          <View key={index} style={styles.dayRow}>
            <View style={styles.dayInfo}>
              <Text style={styles.dayLabel}>{getDayLabel(day.date)}</Text>
              <Text style={styles.dayDate}>{day.date}</Text>
            </View>
            <View style={styles.dayStats}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{day.calories}</Text>
                <Text style={styles.statLabel}>kcal</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{day.water}</Text>
                <Text style={styles.statLabel}>ml</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{day.workouts}</Text>
                <Text style={styles.statLabel}>workouts</Text>
              </View>
            </View>
          </View>
        ))}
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
    backgroundColor: '#FFA726',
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
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFA726',
    marginBottom: 5,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  chartContainer: {
    backgroundColor: '#FFF',
    margin: 15,
    padding: 15,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  chartSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  emptyChart: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyChartText: {
    fontSize: 14,
    color: '#999',
  },
  breakdownContainer: {
    margin: 15,
    marginTop: 0,
  },
  breakdownTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  dayRow: {
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  dayInfo: {
    flex: 1,
  },
  dayLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  dayDate: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  dayStats: {
    flexDirection: 'row',
    flex: 2,
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFA726',
  },
  statLabel: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
});

