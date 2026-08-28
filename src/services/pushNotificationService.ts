/**
 * AGS Thangamaligai — Service: Push Notification Service & Local Event Triggers
 *
 * Handles:
 *  1. Setup foreground notification handler (call once at app boot)
 *  2. Setup Android notification channels with appropriate priorities
 *  3. Permission prompt & Expo Push Token generation
 *  4. Secure local persistence of push token in Expo Secure Store (`expo_push_token`)
 *  5. Modular token sync abstraction (saves locally & attempts backend upload when available)
 *  6. Local Notification Trigger Methods for testing all 5 dynamic app events:
 *     - Scheme Join ('SCHEME_JOIN')
 *     - Payment Success ('PAYMENT_SUCCESS')
 *     - Payment Failure ('PAYMENT_FAILED')
 *     - Scheme Completion ('SCHEME_MATURED')
 *     - PIN Update ('PIN_UPDATED')
 */

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { apiClient } from '@/api';
import { Endpoints } from '@/api/endpoints';
import { saveSecureItem, getSecureItem, deleteSecureItem } from '@/utils/storage';
import { NotificationMessages } from '@/utils/notificationMessages';
import {
  NotificationType,
  PushTokenPayload,
  FCMPushData,
} from '@/types/notification.types';

// ─── Secure Store Key ─────────────────────────────────────────────────────────

export const SECURE_PUSH_TOKEN_KEY = 'expo_push_token';

// ─── Android Channel IDs ──────────────────────────────────────────────────────

export const CHANNEL_DEFAULT  = 'default';
export const CHANNEL_PAYMENTS = 'payments';
export const CHANNEL_SCHEMES  = 'schemes';
export const CHANNEL_SECURITY = 'security';

// ─── Foreground Handler ───────────────────────────────────────────────────────

/**
 * Configure how notifications are presented when the app is in the FOREGROUND.
 * Call this once at app boot.
 */
export function setupNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

// ─── Android Notification Channels ─────────────────────────────────────────────

/**
 * Setup high-priority notification channels on Android.
 */
export async function setupAndroidChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync(CHANNEL_DEFAULT, {
    name: 'General Alerts',
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#C0001E',
  });

  await Notifications.setNotificationChannelAsync(CHANNEL_PAYMENTS, {
    name: 'Payment Alerts',
    description: 'Notifications for payment success and failure',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 300, 100, 300],
    lightColor: '#00C853',
  });

  await Notifications.setNotificationChannelAsync(CHANNEL_SCHEMES, {
    name: 'Scheme Updates',
    description: 'Notifications for scheme enrollment and completion',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#C0001E',
  });

  await Notifications.setNotificationChannelAsync(CHANNEL_SECURITY, {
    name: 'Security Alerts',
    description: 'PIN changes and security alerts',
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 500, 100, 500],
    lightColor: '#FF6D00',
  });
}

// ─── Token Persistence Helpers ───────────────────────────────────────────────

/**
 * Retrieves locally persisted Expo Push Token from Expo Secure Store.
 */
export async function getSavedPushToken(): Promise<string | null> {
  return getSecureItem(SECURE_PUSH_TOKEN_KEY);
}

/**
 * Saves generated push token into Expo Secure Store.
 */
export async function savePushTokenLocally(token: string): Promise<void> {
  await saveSecureItem(SECURE_PUSH_TOKEN_KEY, token);
}

/**
 * Removes push token from Expo Secure Store on logout.
 */
export async function removeSavedPushToken(): Promise<void> {
  await deleteSecureItem(SECURE_PUSH_TOKEN_KEY);
}

// ─── Push Token Registration & Modular Sync ─────────────────────────────────

/**
 * Main registration flow for Push Notifications.
 * 1. Checks physical device / platform eligibility
 * 2. Prepares Android channels
 * 3. Requests OS permission
 * 4. Obtains Expo Push Token from Expo Notification service
 * 5. Persists token in Secure Store and attempts modular sync to backend
 */
export async function registerForPushNotifications(): Promise<string | null> {
  if (!Device.isDevice || Platform.OS === 'web') {
    console.log('[PushNotifications] Registration skipped — not a physical mobile device.');
    return null;
  }

  await setupAndroidChannels();

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.warn('[PushNotifications] Notification permissions denied by user.');
    return null;
  }

  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId;

  if (!projectId) {
    console.error('[PushNotifications] EAS projectId missing in app.json extra.eas.projectId.');
    return null;
  }

  let token: string;
  try {
    const result = await Notifications.getExpoPushTokenAsync({ projectId });
    token = result.data;
    console.log('[PushNotifications] Generated Expo Push Token:', token);
  } catch (error: any) {
    if (error?.message?.includes('FirebaseApp is not initialized')) {
      console.warn(
        '[PushNotifications] FirebaseApp is not initialized. Rebuild native app (`npx expo run:android`) to apply google-services.json.'
      );
    } else {
      console.warn('[PushNotifications] Could not retrieve Expo push token:', error?.message || error);
    }
    return null;
  }

  // 1. Save locally in Expo Secure Store
  await savePushTokenLocally(token);

  // 2. Sync to Backend (modular call — fails gracefully when backend is offline/unbuilt)
  await syncTokenToBackend(token);

  return token;
}

/**
 * Syncs Push Token with Backend server when API is online.
 */
async function syncTokenToBackend(expoPushToken: string): Promise<void> {
  try {
    const payload: PushTokenPayload = {
      expoPushToken,
      platform: Platform.OS as 'ios' | 'android',
    };
    await apiClient.post(Endpoints.notifications.registerToken, payload);
    console.log('[PushNotifications] Push token uploaded to backend API.');
  } catch (error) {
    console.log('[PushNotifications] Backend API offline/unbuilt. Token saved locally in Secure Store.');
  }
}

/**
 * Removes token from backend and local secure storage on logout.
 */
export async function unregisterPushToken(expoPushToken: string): Promise<void> {
  await removeSavedPushToken();

  if (!expoPushToken) return;

  try {
    await apiClient.delete(Endpoints.notifications.unregisterToken, {
      data: { expoPushToken },
    });
    console.log('[PushNotifications] Token deleted from backend API.');
  } catch (error) {
    console.log('[PushNotifications] Backend API unregister call bypassed.');
  }
}

// ─── Local Event Notification Triggers (Frontend Development & Testing) ─────

export interface LocalNotificationOptions {
  schemeName?: string;
  schemeId?: string;
  amount?: number;
  paymentId?: string;
  url?: string;
}

/**
 * Main helper method to trigger a local notification for any of the 5 dynamic app events.
 * Uses local notification scheduling (`trigger: null`) for immediate presentation.
 *
 * @param eventType One of the 5 dynamic notification types
 * @param options Event parameter options (schemeName, amount, etc.)
 */
export async function triggerLocalEventNotification(
  eventType: NotificationType,
  options: LocalNotificationOptions = {}
): Promise<string> {
  const { schemeName = 'Gold Savings Scheme', amount = 5000, schemeId, paymentId, url } = options;

  let title = '';
  let body = '';
  let channelId = CHANNEL_DEFAULT;

  switch (eventType) {
    case NotificationType.SCHEME_JOIN: {
      const msg = NotificationMessages.schemeJoin(schemeName);
      title = msg.title;
      body = msg.body;
      channelId = CHANNEL_SCHEMES;
      break;
    }
    case NotificationType.PAYMENT_SUCCESS: {
      const msg = NotificationMessages.paymentSuccess(amount, schemeName);
      title = msg.title;
      body = msg.body;
      channelId = CHANNEL_PAYMENTS;
      break;
    }
    case NotificationType.PAYMENT_FAILED: {
      const msg = NotificationMessages.paymentFailed(schemeName);
      title = msg.title;
      body = msg.body;
      channelId = CHANNEL_PAYMENTS;
      break;
    }
    case NotificationType.SCHEME_MATURED: {
      const msg = NotificationMessages.schemeCompleted(schemeName);
      title = msg.title;
      body = msg.body;
      channelId = CHANNEL_SCHEMES;
      break;
    }
    case NotificationType.PIN_UPDATED: {
      const msg = NotificationMessages.pinUpdated();
      title = msg.title;
      body = msg.body;
      channelId = CHANNEL_SECURITY;
      break;
    }
    default: {
      title = 'AGS Thangamaligai Notification';
      body = 'You have a new notice in your chit account.';
    }
  }

  const dataPayload: FCMPushData = {
    type: eventType,
    url: url || (schemeId ? `/(app)/schemes/${schemeId}` : '/(app)/(tabs)/schemes'),
    schemeId,
    paymentId,
    schemeName,
    amount: amount.toString(),
  };

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data: dataPayload as unknown as Record<string, unknown>,
      sound: true,
    },
    trigger: null,
  });

  console.log(`[PushNotifications] Local event notification triggered [${eventType}]: id=${notificationId}`);
  return notificationId;
}

// ─── Specific Helper Wrappers for the 5 Dynamic Events ───────────────────────

/**
 * 1. Trigger Scheme Join notification locally
 */
export function triggerSchemeJoinNotification(schemeName: string, schemeId?: string) {
  return triggerLocalEventNotification(NotificationType.SCHEME_JOIN, { schemeName, schemeId });
}

/**
 * 2. Trigger Payment Success notification locally
 */
export function triggerPaymentSuccessNotification(amount: number, schemeName: string, paymentId?: string, schemeId?: string) {
  return triggerLocalEventNotification(NotificationType.PAYMENT_SUCCESS, { amount, schemeName, paymentId, schemeId });
}

/**
 * 3. Trigger Payment Failed notification locally
 */
export function triggerPaymentFailedNotification(schemeName: string, schemeId?: string) {
  return triggerLocalEventNotification(NotificationType.PAYMENT_FAILED, { schemeName, schemeId });
}

/**
 * 4. Trigger Scheme Completed notification locally
 */
export function triggerSchemeCompletedNotification(schemeName: string, schemeId?: string) {
  return triggerLocalEventNotification(NotificationType.SCHEME_MATURED, { schemeName, schemeId });
}

/**
 * 5. Trigger Security PIN Updated notification locally
 */
export function triggerPinUpdatedNotification() {
  return triggerLocalEventNotification(NotificationType.PIN_UPDATED);
}
