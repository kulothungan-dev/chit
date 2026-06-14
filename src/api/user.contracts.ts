/**
 * AGS Thangamaligai — API Contracts: User Module
 *
 * Base path: /user
 * Auth:       All endpoints require Bearer token 🔒
 */

import type { Profile, Address } from '../types/user.types';
import type { Settings, UpdateSettingsPayload } from '../types/settings.types';
import type { ISODateString } from '../types/api.types';

// ─────────────────────────────────────────────────────────────────────────────
// GET /user/profile
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Fetch the authenticated user's full profile.
 * Used on: Profile screen hero section, Drawer user card.
 */

export interface GetProfileResponse {
  profile: Profile;
}

export interface GetProfileError {
  code: 'PROFILE_NOT_FOUND' | 'UNAUTHORIZED';
  message: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// PUT /user/profile
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Update editable profile fields.
 * Note: phone and memberId are immutable.
 */

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  address?: Partial<Address>;
  preferredLanguage?: string;
}

export interface UpdateProfileResponse {
  profile: Profile;
  updatedAt: ISODateString;
}

export interface UpdateProfileError {
  code: 'VALIDATION_ERROR' | 'EMAIL_ALREADY_USED' | 'UNAUTHORIZED';
  message: string;
  fields?: { field: keyof UpdateProfileRequest; message: string }[];
}

// ─────────────────────────────────────────────────────────────────────────────
// PUT /user/avatar    (multipart/form-data)
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Upload a new profile picture.
 * Content-Type: multipart/form-data
 * Field name: "avatar" (image/jpeg | image/png, max 5MB)
 */

export interface UploadAvatarRequest {
  /** FormData field — image file */
  avatar: FormData;
}

export interface UploadAvatarResponse {
  /** Cloudinary / CDN URL of the new profile image */
  profileImageUrl: string;
  updatedAt: ISODateString;
}

export interface UploadAvatarError {
  code: 'FILE_TOO_LARGE' | 'INVALID_FILE_TYPE' | 'UPLOAD_FAILED' | 'UNAUTHORIZED';
  message: string;
  /** Max size in bytes */
  maxSizeBytes?: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /user/settings
// ─────────────────────────────────────────────────────────────────────────────

export interface GetSettingsResponse {
  settings: Settings;
}

// ─────────────────────────────────────────────────────────────────────────────
// PUT /user/settings
// ─────────────────────────────────────────────────────────────────────────────

export interface UpdateSettingsRequest extends UpdateSettingsPayload {}

export interface UpdateSettingsResponse {
  settings: Settings;
  updatedAt: ISODateString;
}

export interface UpdateSettingsError {
  code: 'VALIDATION_ERROR' | 'UNAUTHORIZED';
  message: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /user/account
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Permanently delete account.
 * Requires PIN confirmation in body for safety.
 * Server will revoke all tokens on success.
 */

export interface DeleteAccountRequest {
  /** Current PIN — required to confirm deletion */
  pin: string;
  /** Reason for deletion (optional analytics) */
  reason?: string;
}

export interface DeleteAccountResponse {
  message: string;
  deletedAt: ISODateString;
}

export interface DeleteAccountError {
  code: 'WRONG_PIN' | 'ACTIVE_SCHEMES_EXIST' | 'PENDING_PAYMENTS_EXIST' | 'UNAUTHORIZED';
  message: string;
  /** If ACTIVE_SCHEMES_EXIST, list of blocking scheme IDs */
  blockingSchemeIds?: string[];
}
