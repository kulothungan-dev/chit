/**
 * AGS Thangamaligai — Domain Types: Settings
 *
 * Relationships:
 *   Settings 1──1 User  (userId FK — one settings record per user)
 *
 * Settings are a mix of:
 *   - Server-persisted (language, notification prefs)
 *   - Device-local via Zustand persist (biometric, theme)
 */

import type { ISODateString } from './api.types';

// ─── Enums ────────────────────────────────────────────────────────────────────

export enum AppLanguage {
  ENGLISH = 'en',
  TAMIL = 'ta',
  HINDI = 'hi',
  TELUGU = 'te',
  KANNADA = 'kn',
  MALAYALAM = 'ml',
}

export enum AppTheme {
  /** Follows device system setting */
  SYSTEM = 'SYSTEM',
  LIGHT = 'LIGHT',
  DARK = 'DARK',
}

export enum RateAlertFrequency {
  NEVER = 'NEVER',
  DAILY = 'DAILY',
  ON_SIGNIFICANT_CHANGE = 'ON_SIGNIFICANT_CHANGE',
}

// ─── Notification Preferences ────────────────────────────────────────────────

export interface NotificationPreferences {
  /** Payment due reminders */
  paymentDueReminders: boolean;
  /** Days before due date to remind */
  paymentReminderDays: number; // e.g. 3
  /** Payment success/failure alerts */
  paymentAlerts: boolean;
  /** Scheme maturity alerts */
  schemeMaturityAlerts: boolean;
  /** Gold rate movement alerts */
  rateAlerts: boolean;
  /** Rate alert frequency */
  rateAlertFrequency: RateAlertFrequency;
  /** Rate change threshold to trigger alert (%) */
  rateAlertThresholdPercent: number; // e.g. 1.5
  /** Promotional / marketing notifications */
  promotionalNotifications: boolean;
}

// ─── Security Settings ───────────────────────────────────────────────────────

export interface SecuritySettings {
  /** Biometric login enabled on this device */
  isBiometricEnabled: boolean;
  /** Auto-lock after inactivity (seconds, 0 = disabled) */
  autoLockSeconds: number;
  /** Whether PIN has ever been set */
  isPinSet: boolean;
  /** Number of failed PIN attempts */
  failedPinAttempts: number;
  /** Account locked until (if too many failed attempts) */
  lockedUntil?: ISODateString;
}

// ─── Display Settings ────────────────────────────────────────────────────────

export interface DisplaySettings {
  /** Selected app language */
  language: AppLanguage;
  /** App colour theme */
  theme: AppTheme;
  /** Show amounts in full or masked e.g. "₹ **,***" */
  maskAmounts: boolean;
  /** Weight display unit */
  weightUnit: 'g' | 'mg';
  /** Currency display format */
  currencyFormat: 'INR' | 'symbol'; // "₹" vs "INR"
}

// ─── Settings (composed) ─────────────────────────────────────────────────────

/**
 * Full settings object.
 * Server-side persisted fields are synced via PUT /user/settings.
 * Device-local fields live only in Zustand persist storage.
 */
export interface Settings {
  /** Foreign key → User.id */
  userId: string;
  notifications: NotificationPreferences;
  security: SecuritySettings;
  display: DisplaySettings;
  /** Last synced with server */
  syncedAt?: ISODateString;
  updatedAt: ISODateString;
}

// ─── Partial Update Payloads ─────────────────────────────────────────────────

export type UpdateNotificationPrefsPayload = Partial<NotificationPreferences>;
export type UpdateDisplaySettingsPayload = Partial<DisplaySettings>;

export interface UpdateSettingsPayload {
  notifications?: UpdateNotificationPrefsPayload;
  display?: UpdateDisplaySettingsPayload;
}
