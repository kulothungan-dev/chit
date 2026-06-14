/**
 * AGS Thangamaligai — Domain Types: Payment
 *
 * Relationships:
 *   Payment *──1 User
 *   Payment *──1 Scheme
 *   Payment 1──1 Instalment  (optional — Flexi may not map 1:1)
 *   Payment 1──1 PaymentGatewayResult
 */

import type { ISODateString, AgsId, RupeeAmount, WeightGrams } from './api.types';
import type { MetalType } from './scheme.types';

// ─── Enums ────────────────────────────────────────────────────────────────────

export enum PaymentStatus {
  SUCCESS = 'SUCCESS',
  PENDING = 'PENDING',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
  PARTIALLY_REFUNDED = 'PARTIALLY_REFUNDED',
}

export enum PaymentMethod {
  UPI = 'UPI',
  NET_BANKING = 'NET_BANKING',
  DEBIT_CARD = 'DEBIT_CARD',
  CREDIT_CARD = 'CREDIT_CARD',
  WALLET = 'WALLET',
  CASH = 'CASH',
}

export enum PaymentType {
  INSTALMENT = 'INSTALMENT',
  ADVANCE = 'ADVANCE',
  MATURITY_REDEMPTION = 'MATURITY_REDEMPTION',
  REFUND = 'REFUND',
}

// ─── Payment ──────────────────────────────────────────────────────────────────

/**
 * A single financial transaction.
 * Shown in Payment History screen and Scheme Detail timeline.
 */
export interface Payment {
  /** Internal DB id */
  id: string;
  /** AGS payment reference e.g. "PAY-2026-00421" */
  paymentRef: AgsId;
  /** Foreign key → User.id */
  userId: string;
  /** Foreign key → Scheme.id */
  schemeId: string;
  /** Scheme display name — denormalized for history display */
  schemeName: string;
  /** Scheme AGS ID — denormalized */
  schemeAgsId: AgsId;
  /** Optional foreign key → Instalment.id */
  instalmentId?: string;
  /** Instalment month number (for display) */
  instalmentMonth?: number;

  // Financials
  /** Amount paid in ₹ */
  amount: RupeeAmount;
  /** Payment method used */
  method: PaymentMethod;
  /** Payment category */
  type: PaymentType;
  /** Transaction status */
  status: PaymentStatus;

  // Gold details
  /** Metal type for this scheme */
  metal: MetalType;
  /** Gold/silver rate applied at time of payment (₹/gram) */
  rateApplied: RupeeAmount;
  /** Weight of metal earned/credited */
  weightCredited: WeightGrams;

  // Gateway
  /** Payment gateway transaction ID */
  gatewayTransactionId?: string;
  /** Gateway name e.g. "Razorpay", "PayU" */
  gatewayName?: string;
  /** Gateway response code */
  gatewayResponseCode?: string;

  // Refund (if applicable)
  refundAmount?: RupeeAmount;
  refundedAt?: ISODateString;
  refundReason?: string;

  // Timestamps
  /** When payment was initiated */
  initiatedAt: ISODateString;
  /** When payment was confirmed/settled */
  confirmedAt?: ISODateString;
  createdAt: ISODateString;
}

// ─── Payment List & Filters ───────────────────────────────────────────────────

export interface PaymentListParams {
  schemeId?: string;
  status?: PaymentStatus;
  method?: PaymentMethod;
  fromDate?: ISODateString;
  toDate?: ISODateString;
  page?: number;
  limit?: number;
}

/** Lightweight payment row for list display in Payment History */
export interface PaymentSummary
  extends Pick<
    Payment,
    | 'id'
    | 'paymentRef'
    | 'schemeName'
    | 'schemeAgsId'
    | 'amount'
    | 'status'
    | 'metal'
    | 'weightCredited'
    | 'rateApplied'
    | 'confirmedAt'
    | 'method'
  > {}

// ─── Pay Now Request / Response ───────────────────────────────────────────────

export interface PayNowPayload {
  schemeId: string;
  instalmentId?: string;
  amount: RupeeAmount;
  method: PaymentMethod;
}

export interface PayNowResponse {
  payment: Payment;
  /** Gateway checkout URL / intent for UPI/NetBanking */
  gatewayCheckoutUrl?: string;
  /** UPI intent deep link */
  upiIntent?: string;
}
