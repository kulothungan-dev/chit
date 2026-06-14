/**
 * AGS Thangamaligai — Domain Types: User & Profile
 *
 * Relationships:
 *   User 1──1 Profile
 *   User 1──* Scheme
 *   User 1──* Notification
 *   User 1──1 Settings
 */

import type { ISODateString, AgsId } from './api.types';

// ─── Enums ────────────────────────────────────────────────────────────────────

export enum MemberType {
  STANDARD = 'STANDARD',
  PREMIUM = 'PREMIUM',
  VIP = 'VIP',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
}

export enum AuthMethod {
  PIN = 'PIN',
  OTP = 'OTP',
  BIOMETRIC = 'BIOMETRIC',
}

// ─── User ─────────────────────────────────────────────────────────────────────

/**
 * Core authentication entity.
 * Returned by login · stored in authStore.
 */
export interface User {
  /** Internal DB id */
  id: string;
  /** AGS member ID e.g. "AGS-8829" */
  memberId: AgsId;
  /** Registered mobile number (masked in display: "012345****") */
  phone: string;
  /** JWT access token */
  accessToken: string;
  /** JWT refresh token */
  refreshToken: string;
  /** Token expiry timestamp */
  tokenExpiresAt: ISODateString;
  /** Account status */
  status: UserStatus;
  /** When the user account was created */
  createdAt: ISODateString;
  /** Timestamp of last successful login */
  lastLoginAt: ISODateString;
}

// ─── Profile ─────────────────────────────────────────────────────────────────

/**
 * Extended user display information.
 * Fetched separately from User — can be stale-while-revalidated.
 */
export interface Profile {
  /** Foreign key → User.id */
  userId: string;
  /** AGS member ID — duplicated for display convenience */
  memberId: AgsId;
  /** Full display name e.g. "John Doe Test" */
  fullName: string;
  /** First name only */
  firstName: string;
  /** Last name */
  lastName: string;
  /** Primary mobile number */
  phone: string;
  /** Email address (optional — not shown in current design) */
  email?: string;
  /** Cloudinary / CDN URL for profile picture */
  profileImageUrl?: string;
  /** Member tier */
  memberType: MemberType;
  /** Date member enrolled */
  memberSince: ISODateString;
  /** KYC verification status */
  isKycVerified: boolean;
  /** Whether biometric login is enabled on this device */
  isBiometricEnabled: boolean;
  /** Preferred app language code e.g. "en", "ta" */
  preferredLanguage: string;
  /** Address details (optional) */
  address?: Address;
  /** Profile last updated */
  updatedAt: ISODateString;
}

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

// ─── Auth Payloads ────────────────────────────────────────────────────────────

export interface LoginPayload {
  phone: string;
  pin: string;
}

export interface LoginResponse {
  user: User;
  profile: Profile;
}

export interface ChangePinPayload {
  currentPin: string;
  newPin: string;
  confirmPin: string;
}

export interface OtpRequestPayload {
  phone: string;
}

export interface OtpVerifyPayload {
  phone: string;
  otp: string;
}
