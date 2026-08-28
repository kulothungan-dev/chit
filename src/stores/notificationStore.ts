/**
 * AGS Thangamaligai — Store: Notification State (Zustand)
 *
 * Manages:
 *  - Device Expo Push Token
 *  - Latest foreground push notification
 *  - In-app notification list (with seed data for the 5 dynamic events)
 *  - Unread badge counter
 *  - Actions for marking notifications as read/unread and deleting items
 */

import { create } from 'zustand';
import type { Notification, ExpoNotification, FCMPushData } from '@/types/notification.types';
import { NotificationType, NotificationPriority } from '@/types/notification.types';

// ─── Initial Seed Data for Dynamic Events ─────────────────────────────────────

const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif_1',
    userId: 'user_1',
    type: NotificationType.SCHEME_JOIN,
    priority: NotificationPriority.HIGH,
    title: 'Scheme Joined! 🎉',
    body: 'Successfully joined scheme Gold Savings Plus.',
    isRead: false,
    actionRoute: '/(app)/schemes/scheme_123',
    schemeId: 'scheme_123',
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 mins ago
  },
  {
    id: 'notif_2',
    userId: 'user_1',
    type: NotificationType.PAYMENT_SUCCESS,
    priority: NotificationPriority.HIGH,
    title: 'Payment Received ✅',
    body: 'Payment of ₹5,000 received for Gold Savings Plus.',
    isRead: false,
    actionRoute: '/(app)/schemes/scheme_123',
    schemeId: 'scheme_123',
    paymentId: 'pay_987654',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
  },
  {
    id: 'notif_3',
    userId: 'user_1',
    type: NotificationType.PAYMENT_FAILED,
    priority: NotificationPriority.HIGH,
    title: 'Payment Failed ❌',
    body: 'Payment failed for Gold Savings Plus. Please try again.',
    isRead: true,
    actionRoute: '/(app)/pay?schemeId=scheme_123&schemeName=Gold+Savings+Plus&amount=5000',
    schemeId: 'scheme_123',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
  },
  {
    id: 'notif_4',
    userId: 'user_1',
    type: NotificationType.SCHEME_MATURED,
    priority: NotificationPriority.HIGH,
    title: 'Scheme Completed 🏆',
    body: 'Congratulations! Your scheme Gold Savings Plus is completed.',
    isRead: true,
    actionRoute: '/(app)/schemes/scheme_123',
    schemeId: 'scheme_123',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 days ago
  },
  {
    id: 'notif_5',
    userId: 'user_1',
    type: NotificationType.PIN_UPDATED,
    priority: NotificationPriority.CRITICAL,
    title: 'Security PIN Updated 🔒',
    body: 'Your security PIN was updated successfully.',
    isRead: true,
    actionRoute: '/(app)/change-pin',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(), // 3 days ago
  },
];

// ─── State Shape ─────────────────────────────────────────────────────────────

interface NotificationState {
  /** Expo Push Token string */
  expoPushToken: string | null;
  /** Most recently received foreground Expo notification */
  lastNotification: ExpoNotification | null;
  /** Registration loading flag */
  isRegistering: boolean;
  /** In-app notification list */
  notifications: Notification[];

  // ── Computed / Helper getters ──────────────────────────────────────────────
  unreadCount: () => number;

  // ── Actions ────────────────────────────────────────────────────────────────
  setExpoPushToken: (token: string | null) => void;
  setLastNotification: (notification: ExpoNotification | null) => void;
  setIsRegistering: (value: boolean) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  addNotification: (notification: Notification) => void;
  clearNotificationState: () => void;
}

// ─── Store Creation ──────────────────────────────────────────────────────────

export const useNotificationStore = create<NotificationState>((set, get) => ({
  expoPushToken: null,
  lastNotification: null,
  isRegistering: false,
  notifications: INITIAL_NOTIFICATIONS,

  unreadCount: () => get().notifications.filter((n) => !n.isRead).length,

  setExpoPushToken: (token) => set({ expoPushToken: token }),

  setLastNotification: (notification) => {
    if (!notification) {
      set({ lastNotification: null });
      return;
    }

    const data = (notification.request.content.data as unknown) as FCMPushData | undefined;
    const eventType = data?.type || NotificationType.SYSTEM;

    const newItem: Notification = {
      id: `notif_${Date.now()}`,
      userId: 'user_1',
      type: eventType,
      priority: NotificationPriority.HIGH,
      title: notification.request.content.title || 'Notification',
      body: notification.request.content.body || '',
      isRead: false,
      actionRoute: data?.url,
      schemeId: data?.schemeId,
      paymentId: data?.paymentId,
      createdAt: new Date().toISOString(),
    };

    set((state) => ({
      lastNotification: notification,
      notifications: [newItem, ...state.notifications],
    }));
  },

  setIsRegistering: (value) => set({ isRegistering: value }),

  markAsRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n
      ),
    })),

  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({
        ...n,
        isRead: true,
        readAt: n.readAt || new Date().toISOString(),
      })),
    })),

  deleteNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  addNotification: (newItem) =>
    set((state) => ({
      notifications: [newItem, ...state.notifications],
    })),

  clearNotificationState: () =>
    set({
      expoPushToken: null,
      lastNotification: null,
      isRegistering: false,
    }),
}));
