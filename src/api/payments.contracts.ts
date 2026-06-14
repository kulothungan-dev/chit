/**
 * AGS Thangamaligai — API Contracts: Payments Module
 *
 * Base path: /payments  and  /schemes/:id/pay
 * Auth:       All endpoints require Bearer token 🔒
 */

import type { Payment, PaymentSummary } from '../types/payment.types';
import type { PaymentStatus, PaymentMethod, PaymentType } from '../types/payment.types';
import type { PaginatedResponse, ISODateString, RupeeAmount } from '../types/api.types';

// ─────────────────────────────────────────────────────────────────────────────
// GET /payments?page=1&limit=20
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Paginated payment history for the authenticated user.
 * Supports filters by scheme, status, method, date range.
 * Used on: Payment History screen.
 */

export interface GetPaymentsRequest {
  schemeId?: string;
  status?: PaymentStatus;
  method?: PaymentMethod;
  type?: PaymentType;
  /** ISO date — filter from this date */
  fromDate?: ISODateString;
  /** ISO date — filter to this date */
  toDate?: ISODateString;
  page?: number;
  limit?: number;
}

export interface GetPaymentsResponse extends PaginatedResponse<PaymentSummary> {
  /** Total amount paid across the filtered result set */
  totalAmount: RupeeAmount;
}

export interface GetPaymentsError {
  code: 'UNAUTHORIZED' | 'INVALID_DATE_RANGE' | 'INVALID_FILTER';
  message: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /payments/:id
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Full payment detail — gateway info, refund status.
 * Used on: Payment detail modal / screen (future).
 */

export interface GetPaymentDetailRequest {
  id: string;
}

export interface GetPaymentDetailResponse {
  payment: Payment;
}

export interface GetPaymentDetailError {
  code: 'PAYMENT_NOT_FOUND' | 'FORBIDDEN' | 'UNAUTHORIZED';
  message: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /schemes/:schemeId/pay
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Initiate a payment for a scheme instalment.
 * Returns payment record + optional gateway redirect/intent.
 * Used on: PAY NOW button in SchemeCard and Scheme Detail.
 */

export interface PayNowRequest {
  /** Which instalment this covers — optional for Flexi schemes */
  instalmentId?: string;
  /** Amount to pay in ₹ */
  amount: RupeeAmount;
  /** Selected payment method */
  method: PaymentMethod;
  /** Device/app generated idempotency key to prevent double charges */
  idempotencyKey: string;
}

export interface PayNowResponse {
  payment: Payment;
  /** Present for web redirect methods (NetBanking, card) */
  gatewayCheckoutUrl?: string;
  /** UPI intent string for UPI method */
  upiIntent?: string;
  /** Razorpay / PayU order ID for SDK-based checkout */
  gatewayOrderId?: string;
}

export interface PayNowError {
  code:
    | 'SCHEME_NOT_FOUND'
    | 'SCHEME_COMPLETED'
    | 'INSTALMENT_ALREADY_PAID'
    | 'INVALID_AMOUNT'
    | 'AMOUNT_MISMATCH'
    | 'PAYMENT_GATEWAY_ERROR'
    | 'DUPLICATE_REQUEST'
    | 'FORBIDDEN'
    | 'UNAUTHORIZED';
  message: string;
  /** Expected amount (when AMOUNT_MISMATCH) */
  expectedAmount?: RupeeAmount;
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /payments/:id/verify
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Verify payment status after gateway callback.
 * Called client-side after gateway redirect/webhook.
 */

export interface VerifyPaymentRequest {
  id: string;
  /** Gateway's own transaction reference */
  gatewayTransactionId: string;
  /** Raw signature from gateway (for HMAC verification on server) */
  gatewaySignature?: string;
}

export interface VerifyPaymentResponse {
  payment: Payment;
  /** Whether payment is confirmed settled */
  isSettled: boolean;
}

export interface VerifyPaymentError {
  code: 'PAYMENT_NOT_FOUND' | 'SIGNATURE_MISMATCH' | 'PAYMENT_FAILED' | 'UNAUTHORIZED';
  message: string;
}
