import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { usePushNotifications } from './src/hooks/usePushNotifications';
import { useEffect } from 'react';
import { sendAppNotification } from './src/services/notificationTemplates';
import { NotificationType } from './src/types/notification.types';

export default function App() {
  const { expoPushToken, notification } = usePushNotifications();

  useEffect(() => {
    if (expoPushToken) {
      console.log('Push token in App component:', expoPushToken);
    }
  }, [expoPushToken]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.headerTitle}>AGS Push Notification Test</Text>

      <Text style={styles.tokenText}>
        Expo Push Token: {expoPushToken ? expoPushToken : 'Loading or Error...'}
      </Text>

      {/* Local Notification Event Trigger Buttons */}
      <View style={styles.buttonContainer}>
        <Text style={styles.sectionTitle}>Test 5 Dynamic Local Events:</Text>

        <TouchableOpacity
          style={[styles.btn, { backgroundColor: '#0284C7' }]}
          onPress={() =>
            sendAppNotification(NotificationType.SCHEME_JOIN, {
              schemeName: 'Gold Savings Plus',
              schemeId: 'scheme_123',
            })
          }
        >
          <Text style={styles.btnText}>1. Scheme Join</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, { backgroundColor: '#16A34A' }]}
          onPress={() =>
            sendAppNotification(NotificationType.PAYMENT_SUCCESS, {
              amount: 5000,
              schemeName: 'Gold Savings Plus',
              schemeId: 'scheme_123',
              paymentId: 'pay_987654',
            })
          }
        >
          <Text style={styles.btnText}>2. Payment Success</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, { backgroundColor: '#DC2626' }]}
          onPress={() =>
            sendAppNotification(NotificationType.PAYMENT_FAILED, {
              schemeName: 'Gold Savings Plus',
              schemeId: 'scheme_123',
            })
          }
        >
          <Text style={styles.btnText}>3. Payment Failure</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, { backgroundColor: '#D97706' }]}
          onPress={() =>
            sendAppNotification(NotificationType.SCHEME_MATURED, {
              schemeName: 'Gold Savings Plus',
              schemeId: 'scheme_123',
            })
          }
        >
          <Text style={styles.btnText}>4. Scheme Completion</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, { backgroundColor: '#4F46E5' }]}
          onPress={() => sendAppNotification(NotificationType.PIN_UPDATED)}
        >
          <Text style={styles.btnText}>5. Security PIN Updated</Text>
        </TouchableOpacity>
      </View>

      {notification && (
        <View style={styles.notificationBox}>
          <Text style={styles.notificationTitle}>Latest Notification Received:</Text>
          <Text style={styles.notifText}>Title: {notification.request.content.title}</Text>
          <Text style={styles.notifText}>Body: {notification.request.content.body}</Text>
        </View>
      )}

      <StatusBar style="auto" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#C0001E',
    marginBottom: 10,
  },
  tokenText: {
    marginTop: 10,
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#4B5563',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 12,
    color: '#1F2937',
  },
  buttonContainer: {
    width: '100%',
    marginTop: 24,
  },
  btn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  btnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  notificationBox: {
    marginTop: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    width: '100%',
  },
  notificationTitle: {
    fontWeight: 'bold',
    fontSize: 15,
    marginBottom: 6,
    color: '#111827',
  },
  notifText: {
    fontSize: 13,
    color: '#374151',
    marginTop: 2,
  },
});
