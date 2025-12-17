import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure notification behavior (only on native platforms)
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

// Request permissions
export const requestPermissions = async () => {
  // Notifications are not available on web
  if (Platform.OS === 'web') {
    console.log('Notifications are not available on web platform');
    return false;
  }

  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return false;
    }
    
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }
    
    return true;
  } catch (error) {
    console.error('Error requesting permissions:', error);
    return false;
  }
};

// Schedule all reminders
export const scheduleAllReminders = async () => {
  // Notifications are not available on web
  if (Platform.OS === 'web') {
    console.log('Notifications are not available on web platform');
    return [];
  }

  try {
    // Cancel existing notifications first
    await Notifications.cancelAllScheduledNotificationsAsync();
    
    const notificationIds = [];
    
    // Schedule water reminders every 2 hours from 8 AM to 8 PM
    for (let hour = 8; hour <= 20; hour += 2) {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '💧 Water Reminder',
          body: 'Time to hydrate! Drink a glass of water.',
          sound: true,
        },
        trigger: {
          hour: hour,
          minute: 0,
          repeats: true,
        },
      });
      notificationIds.push(notificationId);
    }
    
    // Schedule workout reminder at 6 PM daily
    const workoutNotificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: '🏋️ Workout Reminder',
        body: 'Don\'t forget to log your workout today!',
        sound: true,
      },
      trigger: {
        hour: 18,
        minute: 0,
        repeats: true,
      },
    });
    notificationIds.push(workoutNotificationId);
    
    return notificationIds;
  } catch (error) {
    console.error('Error scheduling reminders:', error);
    return [];
  }
};

// Schedule water reminder (kept for backward compatibility)
export const scheduleWaterReminder = async () => {
  return scheduleAllReminders();
};

// Schedule workout reminder (kept for backward compatibility)
export const scheduleWorkoutReminder = async () => {
  return scheduleAllReminders();
};

// Cancel all notifications
export const cancelAllNotifications = async () => {
  // Notifications are not available on web
  if (Platform.OS === 'web') {
    console.log('Notifications are not available on web platform');
    return;
  }

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Error canceling notifications:', error);
  }
};

