/**
 * AGS Thangamaligai — Domain Types: Notification
 *
 * Relationships:
 *   Notification *──1 User
 *   Notification optionally references Scheme or Payment
 *
 * Shown as: bell badge count on AppHeader, notification list (future screen)
 */

import type { ISODateString } from './api.types';
import type { Notification as ExpoNotification } from 'expo-notifications';

// ─── Enums ────────────────────────────────────────────────────────────────────

export enum NotificationType {
  /** Instalment due reminder */
  PAYMENT_DUE = 'PAYMENT_DUE',
  /** Payment confirmed */
  PAYMENT_SUCCESS = 'PAYMENT_SUCCESS',
  /** Payment failed */
  PAYMENT_FAILED = 'PAYMENT_FAILED',
  /** Scheme matured / completed */
  SCHEME_MATURED = 'SCHEME_MATURED',
  /** Scheme overdue */
  SCHEME_OVERDUE = 'SCHEME_OVERDUE',
  /** User successfully joined a scheme */
  SCHEME_JOIN = 'SCHEME_JOIN',
  /** New gold rate alert */
  RATE_ALERT = 'RATE_ALERT',
  /** Promotional offer */
  PROMOTIONAL = 'PROMOTIONAL',
  /** System / account notice */
  SYSTEM = 'SYSTEM',
  /** Security PIN was changed */
  PIN_UPDATED = 'PIN_UPDATED',
}

export enum NotificationPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

// ─── Notification ─────────────────────────────────────────────────────────────

export interface Notification {
  id: string;
  /** Foreign key → User.id */
  userId: string;
  /** Notification category */
  type: NotificationType;
  /** Priority level */
  priority: NotificationPriority;
  /** Short title for notification tray */
  title: string;
  /** Full message body */
  body: string;
  /** Whether user has read it */
  isRead: boolean;
  /** Deep link route within the app */
  actionRoute?: string;
  /** Route params if needed */
  actionParams?: Record<string, string>;
  /** Optional reference to related scheme */
  schemeId?: string;
  /** Optional reference to related payment */
  paymentId?: string;
  /** Optional image URL for rich notifications */
  imageUrl?: string;
  /** When the notification was created */
  createdAt: ISODateString;
  /** When it was read */
  readAt?: ISODateString;
  /** Auto-expire time (null = persistent) */
  expiresAt?: ISODateString;
}

// ─── Notification Summary ────────────────────────────────────────────────────

/** Lightweight count for AppHeader bell badge */
export interface NotificationCount {
  total: number;
  unread: number;
}

// ─── Notification Payloads ───────────────────────────────────────────────────

export interface MarkReadPayload {
  notificationIds: string[];
}

export interface NotificationListParams {
  isRead?: boolean;
  type?: NotificationType;
  page?: number;
  limit?: number;
}

// ─── Push Notification / FCM ─────────────────────────────────────────────────

/**
 * Shape of the data payload that arrives inside
 * `notification.request.content.data` from an FCM push message.
 *
 * The backend must include these fields when constructing the FCM message.
 */
export interface FCMPushData {
  /** Notification event type — maps to NotificationType */
  type: NotificationType;
  /** Optional deep-link route within the app (e.g. '/(app)/schemes/123') */
  url?: string;
  /** Related scheme ID */
  schemeId?: string;
  /** Related payment ID */
  paymentId?: string;
  /** Scheme display name */
  schemeName?: string;
  /** Payment amount as string (avoid float serialisation issues) */
  amount?: string;
}

/**
 * Request body sent to the backend when registering / unregistering
 * a device's Expo Push Token.
 */
export interface PushTokenPayload {
  /** Expo push token string — e.g. ExponentPushToken[xxxx] */
  expoPushToken: string;
  /** Device platform */
  platform: 'ios' | 'android';
}

/** Re-export Expo's Notification type for convenience across the app */
export type { ExpoNotification };
