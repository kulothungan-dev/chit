/**
 * AGS Thangamaligai — Types: Barrel Export
 *
 * Import all domain types from here.
 *
 * Usage:
 *   import type { User, Profile, Scheme, Payment } from '@/types';
 */

// API envelope
export type {
  ApiResponse,
  ApiErrorResponse,
  ApiFieldError,
  PaginatedResponse,
  PaginationParams,
  ISODateString,
  RupeeAmount,
  WeightGrams,
  AgsId,
} from './api.types';

// User & Auth
export type {
  User,
  Profile,
  Address,
  LoginPayload,
  LoginResponse,
  ChangePinPayload,
  OtpRequestPayload,
  OtpVerifyPayload,
} from './user.types';
export { MemberType, UserStatus, AuthMethod } from './user.types';

// Scheme
export type {
  Scheme,
  Instalment,
  SchemeTypeDefinition,
  SchemeListParams,
  SchemeSummary,
} from './scheme.types';
export { SchemeType, SchemeStatus, InstalmentStatus, MetalType } from './scheme.types';

// Payment
export type {
  Payment,
  PaymentSummary,
  PaymentListParams,
  PayNowPayload,
  PayNowResponse,
} from './payment.types';
export { PaymentStatus, PaymentMethod, PaymentType } from './payment.types';

// Rates
export type {
  GoldRate,
  CurrentRates,
  RateHistory,
  RateChartData,
  RateChartPoint,
  RateHistoryParams,
} from './rate.types';
export { RateDuration, RateTrend } from './rate.types';

// Notifications
export type {
  Notification,
  NotificationCount,
  MarkReadPayload,
  NotificationListParams,
} from './notification.types';
export { NotificationType, NotificationPriority } from './notification.types';

// Settings
export type {
  Settings,
  NotificationPreferences,
  SecuritySettings,
  DisplaySettings,
  UpdateSettingsPayload,
  UpdateNotificationPrefsPayload,
  UpdateDisplaySettingsPayload,
} from './settings.types';
export { AppLanguage, AppTheme, RateAlertFrequency } from './settings.types';

// Navigation
export type { RootParamList, DrawerNavigationState } from './navigation.types';
