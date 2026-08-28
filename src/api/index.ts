/**
 * AGS Thangamaligai — API Layer: Barrel Export
 *
 * Usage:
 *   import { Endpoints } from '@/api';
 *   import type { LoginRequest, LoginResponse } from '@/api';
 */

// HTTP Client
export { apiClient } from './client';

// Endpoints registry
export { Endpoints } from './endpoints';

// Auth contracts
export type {
  LoginRequest,
  LoginResponse,
  LoginError,
  SendOtpRequest,
  SendOtpResponse,
  SendOtpError,
  VerifyOtpRequest,
  VerifyOtpResponse,
  VerifyOtpError,
  RefreshTokenRequest,
  RefreshTokenResponse,
  RefreshTokenError,
  ChangePinRequest,
  ChangePinResponse,
  ChangePinError,
  LogoutRequest,
  LogoutResponse,
} from './auth.contracts';

// User contracts
export type {
  GetProfileResponse,
  GetProfileError,
  UpdateProfileRequest,
  UpdateProfileResponse,
  UpdateProfileError,
  UploadAvatarRequest,
  UploadAvatarResponse,
  UploadAvatarError,
  GetSettingsResponse,
  UpdateSettingsRequest,
  UpdateSettingsResponse,
  UpdateSettingsError,
  DeleteAccountRequest,
  DeleteAccountResponse,
  DeleteAccountError,
} from './user.contracts';

// Schemes contracts
export type {
  GetSchemesRequest,
  GetSchemesResponse,
  GetSchemesError,
  GetSchemeDetailRequest,
  GetSchemeDetailResponse,
  GetSchemeDetailError,
  GetInstalmentsRequest,
  GetInstalmentsResponse,
  GetInstalmentsError,
  GetSchemeTypesResponse,
  SchemeErrorCode,
} from './schemes.contracts';

// Payments contracts
export type {
  GetPaymentsRequest,
  GetPaymentsResponse,
  GetPaymentsError,
  GetPaymentDetailRequest,
  GetPaymentDetailResponse,
  GetPaymentDetailError,
  PayNowRequest,
  PayNowResponse,
  PayNowError,
  VerifyPaymentRequest,
  VerifyPaymentResponse,
  VerifyPaymentError,
} from './payments.contracts';

// Rates contracts
export type {
  GetCurrentRateRequest,
  GetCurrentRateResponse,
  GetCurrentRateError,
  GetRateChartRequest,
  GetRateChartResponse,
  GetRateChartError,
  GetRateHistoryRequest,
  GetRateHistoryResponse,
  GetRateHistoryError,
  ExportRatesRequest,
  ExportRatesResponse,
  ExportRatesError,
} from './rates.contracts';
