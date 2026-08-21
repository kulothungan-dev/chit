import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { usePushNotifications } from './hooks/usePushNotifications';
import { useEffect } from 'react';

export default function App() {
  const { expoPushToken, notification } = usePushNotifications();

  useEffect(() => {
    if (expoPushToken) {
      console.log('Push token in App component:', expoPushToken);
    }
  }, [expoPushToken]);

  return (
    <View style={styles.container}>
      <Text>Open up App.tsx to start working on your app!</Text>
      
      <Text style={styles.tokenText}>
        Expo Push Token: {expoPushToken ? expoPushToken : 'Loading or Error...'}
      </Text>
      
      {notification && (
        <View style={styles.notificationBox}>
          <Text style={styles.notificationTitle}>Latest Notification:</Text>
          <Text>Title: {notification.request.content.title}</Text>
          <Text>Body: {notification.request.content.body}</Text>
        </View>
      )}

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  tokenText: {
    marginTop: 20,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  notificationBox: {
    marginTop: 20,
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    alignItems: 'center',
  },
  notificationTitle: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
});
