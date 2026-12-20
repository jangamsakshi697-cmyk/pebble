import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { api } from './api';

// Remote push does not work in Expo Go: it needs a development build or APK.
export async function registerPush() {
  if (Platform.OS !== 'android' || Constants.executionEnvironment === 'storeClient') return;
  try {
    const Notifications = require('expo-notifications');
    await Notifications.setNotificationChannelAsync('default', { name: 'Messages', importance: Notifications.AndroidImportance.HIGH });
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    const { data } = await Notifications.getDevicePushTokenAsync(); // FCM token
    await api('/users/push-token', { method: 'PUT', body: { token: data } });
  } catch (e) { console.log('Push setup skipped:', e.message); }
}
