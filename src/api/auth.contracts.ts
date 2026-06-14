/**
 * AGS Thangamaligai — API Contracts: Authentication Module
 *
 * Base path: /auth
 * Auth:       Public (no token required unless noted)
 */

import type { ISODateString } from '../types/api.types';
import type { User, Profile } from '../types/user.types';

// ─────────────────────────────────────────────────────────────────────────────
// POST /auth/login
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Authenticate with phone number + PIN.
 * Returns JWT access + refresh tokens.
 */

export interface LoginRequest {
  /** Registered mobile number — digits only, 10 chars */
  phone: string;
  /** 4 or 6 digit PIN */
  pin: string;
  /** Device identifier for session tracking */
  deviceId?: string;
  /** FCM / APNS push token for notifications */
  fcmToken?: string;
}

export interface LoginResponse {
  user: User;
  profile: Profile;
}

export interface LoginError {
  /** "INVALID_CREDENTIALS" | "ACCOUNT_SUSPENDED" | "TOO_MANY_ATTEMPTS" | "ACCOUNT_LOCKED" */
  code: string;
  message: string;
  /** Present when code is ACCOUNT_LOCKED */
  lockedUntil?: ISODateString;
  /** Remaining attempts before lockout */
  attemptsRemaining?: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /auth/send-otp
// ─────────────────────────────────────────────────────────────────────────────
export interface SendOtpRequest {
  phone: string;
  /** "LOGIN" | "RESET_PIN" | "VERIFY_ACCOUNT" */
  purpose: 'LOGIN' | 'RESET_PIN' | 'VERIFY_ACCOUNT';
}

export interface SendOtpResponse {
  /** Masked phone e.g. "XXXXXX7890" */
  maskedPhone: string;
  /** OTP validity in seconds e.g. 300 */
  expiresInSeconds: number;
  /** Resend allowed after (seconds) */
  resendAfterSeconds: number;
}

export interface SendOtpError {
  code: 'PHONE_NOT_REGISTERED' | 'TOO_MANY_OTP_REQUESTS' | 'SERVICE_UNAVAILABLE';
  message: string;
  retryAfterSeconds?: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /auth/verify-otp
// ─────────────────────────────────────────────────────────────────────────────
export interface VerifyOtpRequest {
  phone: string;
  otp: string;
  purpose: 'LOGIN' | 'RESET_PIN' | 'VERIFY_ACCOUNT';
}

export interface VerifyOtpResponse {
  /** Short-lived token to authorize the next action (e.g. set new PIN) */
  verificationToken: string;
  /** Expiry of verificationToken */
  tokenExpiresAt: ISODateString;
}

export interface VerifyOtpError {
  code: 'INVALID_OTP' | 'EXPIRED_OTP' | 'TOO_MANY_ATTEMPTS';
  message: string;
  attemptsRemaining?: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /auth/refresh-token
// ─────────────────────────────────────────────────────────────────────────────
export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
  tokenExpiresAt: ISODateString;
}

export interface RefreshTokenError {
  code: 'TOKEN_EXPIRED' | 'TOKEN_INVALID' | 'TOKEN_REVOKED';
  message: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// PUT /auth/change-pin          🔒 Requires valid accessToken
// ─────────────────────────────────────────────────────────────────────────────
export interface ChangePinRequest {
  currentPin: string;
  newPin: string;
  confirmPin: string;
}

export interface ChangePinResponse {
  message: string;
  changedAt: ISODateString;
}

export interface ChangePinError {
  code: 'WRONG_CURRENT_PIN' | 'PIN_SAME_AS_OLD' | 'PIN_MISMATCH' | 'WEAK_PIN';
  message: string;
  attemptsRemaining?: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /auth/logout             🔒 Requires valid accessToken
// ─────────────────────────────────────────────────────────────────────────────
export interface LogoutRequest {
  /** Revoke all devices or just this one */
  allDevices?: boolean;
}

export interface LogoutResponse {
  message: string;
}
