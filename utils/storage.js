import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  WORKOUTS: 'workouts',
  MEALS: 'meals',
  WATER: 'water',
  GOALS: 'goals',
  LAST_RESET_DATE: 'lastResetDate',
  PROFILE: 'profile',
};

// Get today's date string in YYYY-MM-DD format
export const getTodayDate = () => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

// Check if we need to reset daily data
export const checkAndResetDailyData = async () => {
  try {
    const lastResetDate = await AsyncStorage.getItem(STORAGE_KEYS.LAST_RESET_DATE);
    const today = getTodayDate();
    
    if (lastResetDate !== today) {
      // Reset daily data
      await AsyncStorage.setItem(STORAGE_KEYS.WATER, JSON.stringify({ date: today, amount: 0 }));
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_RESET_DATE, today);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error checking/resetting daily data:', error);
    return false;
  }
};

// Workout Storage
export const saveWorkout = async (workout) => {
  try {
    const today = getTodayDate();
    const workouts = await getWorkouts();
    const todayWorkouts = workouts[today] || [];
    todayWorkouts.push({ ...workout, id: Date.now().toString() });
    
    workouts[today] = todayWorkouts;
    await AsyncStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(workouts));
    return true;
  } catch (error) {
    console.error('Error saving workout:', error);
    return false;
  }
};

export const getWorkouts = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.WORKOUTS);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Error getting workouts:', error);
    return {};
  }
};

export const getTodayWorkouts = async () => {
  try {
    const today = getTodayDate();
    const workouts = await getWorkouts();
    return workouts[today] || [];
  } catch (error) {
    console.error('Error getting today workouts:', error);
    return [];
  }
};

// Meal Storage
export const saveMeal = async (meal) => {
  try {
    const today = getTodayDate();
    const meals = await getMeals();
    const todayMeals = meals[today] || [];
    todayMeals.push({ ...meal, id: Date.now().toString() });
    
    meals[today] = todayMeals;
    await AsyncStorage.setItem(STORAGE_KEYS.MEALS, JSON.stringify(meals));
    return true;
  } catch (error) {
    console.error('Error saving meal:', error);
    return false;
  }
};

export const getMeals = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.MEALS);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Error getting meals:', error);
    return {};
  }
};

export const getTodayMeals = async () => {
  try {
    const today = getTodayDate();
    const meals = await getMeals();
    return meals[today] || [];
  } catch (error) {
    console.error('Error getting today meals:', error);
    return [];
  }
};

// Water Storage
export const addWater = async (amount) => {
  try {
    const today = getTodayDate();
    const waterData = await getWaterData();
    
    if (waterData.date !== today) {
      waterData.date = today;
      waterData.amount = 0;
    }
    
    waterData.amount += amount;
    await AsyncStorage.setItem(STORAGE_KEYS.WATER, JSON.stringify(waterData));
    return true;
  } catch (error) {
    console.error('Error adding water:', error);
    return false;
  }
};

export const getWaterData = async () => {
  try {
    const today = getTodayDate();
    const data = await AsyncStorage.getItem(STORAGE_KEYS.WATER);
    const waterData = data ? JSON.parse(data) : { date: today, amount: 0 };
    
    // Reset if date changed
    if (waterData.date !== today) {
      waterData.date = today;
      waterData.amount = 0;
      await AsyncStorage.setItem(STORAGE_KEYS.WATER, JSON.stringify(waterData));
    }
    
    return waterData;
  } catch (error) {
    console.error('Error getting water data:', error);
    return { date: getTodayDate(), amount: 0 };
  }
};

// Goals Storage
export const saveGoals = async (goals) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
    return true;
  } catch (error) {
    console.error('Error saving goals:', error);
    return false;
  }
};

export const getGoals = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.GOALS);
    return data ? JSON.parse(data) : { water: 2000, calories: 2000 };
  } catch (error) {
    console.error('Error getting goals:', error);
    return { water: 2000, calories: 2000 };
  }
};

// Profile Storage
export const saveProfile = async (profile) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    return true;
  } catch (error) {
    console.error('Error saving profile:', error);
    return false;
  }
};

export const getProfile = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.PROFILE);
    return data ? JSON.parse(data) : { name: '', age: '', weight: '', height: '' };
  } catch (error) {
    console.error('Error getting profile:', error);
    return { name: '', age: '', weight: '', height: '' };
  }
};

// Weekly Data
export const getWeeklyData = async () => {
  try {
    const workouts = await getWorkouts();
    const meals = await getMeals();
    const waterData = await getWaterData();
    const goals = await getGoals();
    
    const weekData = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const dayWorkouts = workouts[dateStr] || [];
      const dayMeals = meals[dateStr] || [];
      
      const totalCalories = 
        dayWorkouts.reduce((sum, w) => sum + (w.calories || 0), 0) +
        dayMeals.reduce((sum, m) => sum + (m.calories || 0), 0);
      
      const totalWater = dateStr === waterData.date ? waterData.amount : 0;
      
      weekData.push({
        date: dateStr,
        calories: totalCalories,
        water: totalWater,
        workouts: dayWorkouts.length,
        waterPercentage: goals.water > 0 ? (totalWater / goals.water) * 100 : 0,
        caloriesPercentage: goals.calories > 0 ? (totalCalories / goals.calories) * 100 : 0,
      });
    }
    
    return weekData;
  } catch (error) {
    console.error('Error getting weekly data:', error);
    return [];
  }
};

