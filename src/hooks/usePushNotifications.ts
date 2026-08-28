/**
 * AGS Thangamaligai — Hook: usePushNotifications
 *
 * Encapsulates the full push notification lifecycle for the application.
 *
 * Features:
 *  - Calls setupNotificationHandler() once at mount
 *  - Registers device and saves token to Expo SecureStore
 *  - Subscribes to foreground notification events
 *  - Handles notification TAP events (foreground & background)
 *  - Deep-links using expo-router on tap events
 *  - Returns `{ expoPushToken, notification }` for UI testing
 *
 * Usage:
 *   const { expoPushToken, notification } = usePushNotifications(authToken);
 */

import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import {
  setupNotificationHandler,
  registerForPushNotifications,
  unregisterPushToken,
  getSavedPushToken,
} from '@/services/pushNotificationService';
import { useNotificationStore } from '@/stores/notificationStore';
import type { FCMPushData } from '@/types/notification.types';

// ─── Deep-link handler ────────────────────────────────────────────────────────

function handleDeepLink(notification: Notifications.Notification): void {
  const data = (notification.request.content.data as unknown) as FCMPushData | undefined;
  if (data?.url) {
    try {
      router.push(data.url as never);
    } catch (error) {
      console.warn('[PushNotifications] Deep link navigation failed:', error);
    }
  }
}

// ─── Hook Return Interface ───────────────────────────────────────────────────

export interface UsePushNotificationsResult {
  expoPushToken: string | null;
  notification: Notifications.Notification | null;
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function usePushNotifications(authToken?: string | null): UsePushNotificationsResult {
  const setExpoPushToken = useNotificationStore((s) => s.setExpoPushToken);
  const setLastNotification = useNotificationStore((s) => s.setLastNotification);
  const setIsRegistering = useNotificationStore((s) => s.setIsRegistering);
  const expoPushToken = useNotificationStore((s) => s.expoPushToken);
  const lastNotification = useNotificationStore((s) => s.lastNotification);
  const clearNotificationState = useNotificationStore((s) => s.clearNotificationState);

  const prevAuthToken = useRef<string | null>(null);

  // ── Step 1: Configure foreground handler once ──
  useEffect(() => {
    setupNotificationHandler();
    // Load previously saved token from SecureStore if available
    getSavedPushToken().then((savedToken) => {
      if (savedToken && !expoPushToken) {
        setExpoPushToken(savedToken);
      }
    });
  }, []);

  // ── Step 2: Register device when active ──
  useEffect(() => {
    // If no authToken parameter is passed, default to active registration
    const isExplicitCall = authToken !== undefined;
    const isLoggedIn = isExplicitCall ? authToken !== null : true;
    const wasLoggedIn = prevAuthToken.current !== null;

    const justLoggedIn = isExplicitCall ? !wasLoggedIn && isLoggedIn : true;
    const justLoggedOut = isExplicitCall ? wasLoggedIn && !isLoggedIn : false;

    if (justLoggedIn && !expoPushToken) {
      setIsRegistering(true);
      registerForPushNotifications()
        .then((token) => {
          if (token) setExpoPushToken(token);
        })
        .catch((err) => {
          console.warn('[usePushNotifications] Registration error:', err);
        })
        .finally(() => {
          setIsRegistering(false);
        });
    }

    if (justLoggedOut && expoPushToken) {
      unregisterPushToken(expoPushToken).finally(() => {
        clearNotificationState();
      });
    }

    if (isExplicitCall) {
      prevAuthToken.current = authToken;
    }
  }, [authToken, expoPushToken]);

  // ── Step 3: Cold-start notification tap handler ──
  useEffect(() => {
    const lastResponse = Notifications.getLastNotificationResponse();
    if (lastResponse?.notification) {
      handleDeepLink(lastResponse.notification);
    }
  }, []);

  // ── Step 4: Runtime notification listeners ──
  useEffect(() => {
    const receivedSub = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log('[PushNotifications] Foreground notification received:', {
          type: ((notification.request.content.data as unknown) as FCMPushData)?.type,
          title: notification.request.content.title,
        });
        setLastNotification(notification);
      }
    );

    const responseSub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        console.log('[PushNotifications] Notification tapped:', {
          type: ((response.notification.request.content.data as unknown) as FCMPushData)?.type,
        });
        handleDeepLink(response.notification);
      }
    );

    return () => {
      receivedSub.remove();
      responseSub.remove();
    };
  }, []);

  return {
    expoPushToken,
    notification: lastNotification,
  };
}
