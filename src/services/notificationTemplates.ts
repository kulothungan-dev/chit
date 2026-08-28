/**
 * AGS Thangamaligai — Service: Centralized Notification Templates & Dispatcher
 *
 * Centralizes all 5 dynamic event titles, bodies, channel targets, and deep links.
 * Exposes a single entry-point function `sendAppNotification(type, payload)`
 * for all app components to fire notifications.
 *
 * Usage:
 *   import { sendAppNotification } from '@/services/notificationTemplates';
 *   import { NotificationType } from '@/types';
 *
 *   sendAppNotification(NotificationType.PAYMENT_SUCCESS, {
 *     amount: 5000,
 *     schemeName: 'Gold Savings Plus',
 *     schemeId: 'scheme_123',
 *   });
 */

import * as Notifications from 'expo-notifications';
import { NotificationType } from '@/types/notification.types';
import type { FCMPushData } from '@/types/notification.types';
import {
  CHANNEL_DEFAULT,
  CHANNEL_PAYMENTS,
  CHANNEL_SCHEMES,
  CHANNEL_SECURITY,
} from './pushNotificationService';

export interface AppNotificationPayload {
  schemeName?: string;
  schemeId?: string;
  amount?: number | string;
  paymentId?: string;
  url?: string;
}

export interface NotificationTemplate {
  title: string;
  body: string;
  channelId: string;
  defaultUrl: string;
}

/**
 * Centralized registry of notification message templates, channel IDs, and deep links.
 */
export const NOTIFICATION_TEMPLATES: Record<
  NotificationType,
  (payload: AppNotificationPayload) => NotificationTemplate
> = {
  [NotificationType.SCHEME_JOIN]: (payload) => ({
    title: 'Scheme Joined! 🎉',
    body: `Successfully joined scheme ${payload.schemeName || 'Gold Savings Plus'}.`,
    channelId: CHANNEL_SCHEMES,
    defaultUrl: payload.schemeId
      ? `/(app)/schemes/${payload.schemeId}`
      : '/(app)/(tabs)/schemes',
  }),

  [NotificationType.PAYMENT_SUCCESS]: (payload) => {
    const formattedAmount =
      typeof payload.amount === 'number'
        ? `₹${payload.amount.toLocaleString('en-IN')}`
        : payload.amount
        ? `₹${payload.amount}`
        : '₹5,000';
    return {
      title: 'Payment Received ✅',
      body: `Payment of ${formattedAmount} received for ${payload.schemeName || 'Gold Savings Plus'}.`,
      channelId: CHANNEL_PAYMENTS,
      defaultUrl: payload.schemeId
        ? `/(app)/schemes/${payload.schemeId}`
        : '/(app)/(tabs)/schemes',
    };
  },

  [NotificationType.PAYMENT_FAILED]: (payload) => ({
    title: 'Payment Failed ❌',
    body: `Payment failed for ${payload.schemeName || 'Gold Savings Plus'}. Please try again.`,
    channelId: CHANNEL_PAYMENTS,
    defaultUrl: payload.schemeId
      ? `/(app)/pay?schemeId=${payload.schemeId}&schemeName=${encodeURIComponent(
          payload.schemeName || ''
        )}`
      : '/(app)/(tabs)/schemes',
  }),

  [NotificationType.SCHEME_MATURED]: (payload) => ({
    title: 'Scheme Completed 🏆',
    body: `Congratulations! Your scheme ${payload.schemeName || 'Gold Savings Plus'} is completed.`,
    channelId: CHANNEL_SCHEMES,
    defaultUrl: payload.schemeId
      ? `/(app)/schemes/${payload.schemeId}`
      : '/(app)/(tabs)/schemes',
  }),

  [NotificationType.PIN_UPDATED]: () => ({
    title: 'Security PIN Updated 🔒',
    body: 'Your security PIN was updated successfully.',
    channelId: CHANNEL_SECURITY,
    defaultUrl: '/(app)/change-pin',
  }),

  [NotificationType.PAYMENT_DUE]: (payload) => ({
    title: 'Payment Due Reminder ⏰',
    body: `Instalment due for ${payload.schemeName || 'Gold Savings Plus'}. Pay today to avoid overdue charges.`,
    channelId: CHANNEL_PAYMENTS,
    defaultUrl: '/(app)/(tabs)/schemes',
  }),

  [NotificationType.SCHEME_OVERDUE]: (payload) => ({
    title: 'Scheme Overdue Notice ⚠️',
    body: `Your scheme ${payload.schemeName || 'Gold Savings Plus'} has an overdue payment.`,
    channelId: CHANNEL_PAYMENTS,
    defaultUrl: '/(app)/(tabs)/schemes',
  }),

  [NotificationType.RATE_ALERT]: () => ({
    title: 'Live Gold Rate Update 📈',
    body: 'Today gold rate updated. Check live rate chart now.',
    channelId: CHANNEL_DEFAULT,
    defaultUrl: '/(app)/(tabs)/rate-chart',
  }),

  [NotificationType.PROMOTIONAL]: () => ({
    title: 'Special Offer 🎉',
    body: 'Exclusive festive bonus on gold scheme enrollments!',
    channelId: CHANNEL_DEFAULT,
    defaultUrl: '/(app)/(tabs)/schemes',
  }),

  [NotificationType.SYSTEM]: () => ({
    title: 'AGS Account Notice',
    body: 'You have a new update in your account.',
    channelId: CHANNEL_DEFAULT,
    defaultUrl: '/(app)/(tabs)',
  }),
};

/**
 * Single entry-point function for components to fire notifications.
 *
 * Resolves title/body from notificationTemplates, attaches FCMPushData,
 * and presents the local notification.
 *
 * @param type The NotificationType enum value
 * @param payload Payload parameters (schemeName, amount, schemeId, paymentId, etc.)
 */
export async function sendAppNotification(
  type: NotificationType,
  payload: AppNotificationPayload = {}
): Promise<string> {
  const getTemplate =
    NOTIFICATION_TEMPLATES[type] || NOTIFICATION_TEMPLATES[NotificationType.SYSTEM];
  const template = getTemplate(payload);

  const dataPayload: FCMPushData = {
    type,
    url: payload.url || template.defaultUrl,
    schemeId: payload.schemeId,
    paymentId: payload.paymentId,
    schemeName: payload.schemeName,
    amount: payload.amount?.toString(),
  };

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: template.title,
      body: template.body,
      data: dataPayload as unknown as Record<string, unknown>,
      sound: true,
    },
    trigger: null,
  });

  console.log(`[sendAppNotification] Fired notification [${type}]: id=${notificationId}`);
  return notificationId;
}
