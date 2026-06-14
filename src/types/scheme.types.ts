/**
 * AGS Thangamaligai — Domain Types: Scheme & Instalment
 *
 * Relationships:
 *   User 1──* Scheme
 *   Scheme 1──* Instalment
 *   Scheme 1──* Payment         (via Instalment)
 *   Scheme *──1 SchemeType
 */

import type { ISODateString, AgsId, RupeeAmount, WeightGrams } from './api.types';

// ─── Enums ────────────────────────────────────────────────────────────────────

export enum SchemeType {
  /** Flexible monthly payment — pay anytime */
  FLEXI_GOLD = 'FLEXI_GOLD',
  /** Fixed monthly instalment over defined tenure */
  FIXED_TERM = 'FIXED_TERM',
}

export enum SchemeStatus {
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  DEFAULTED = 'DEFAULTED',
  CANCELLED = 'CANCELLED',
}

export enum InstalmentStatus {
  PAID = 'PAID',
  PENDING = 'PENDING',
  OVERDUE = 'OVERDUE',
  SKIPPED = 'SKIPPED',
}

export enum MetalType {
  GOLD = 'GOLD',
  SILVER = 'SILVER',
}

// ─── Scheme Type Definition ───────────────────────────────────────────────────

/**
 * Master definition of a scheme product (not a user enrollment).
 * Used on Home screen scheme category cards.
 */
export interface SchemeTypeDefinition {
  type: SchemeType;
  /** Display name e.g. "Flexi Gold", "Fixed Term" */
  name: string;
  /** Short tagline e.g. "Pay anytime, grow always" */
  tagline: string;
  /** Available tenures in months */
  availableTenures: number[];
  /** Minimum monthly instalment in ₹ */
  minimumInstalment: RupeeAmount;
  /** Gold purity */
  purity: string; // e.g. "24K"
  /** Icon key from AppIcons */
  iconKey: string;
}

// ─── User Scheme (Enrollment) ─────────────────────────────────────────────────

/**
 * A user's enrolled saving scheme.
 * Shown on My Schemes screen and Scheme Detail.
 */
export interface Scheme {
  /** Internal DB id */
  id: string;
  /** AGS scheme ID e.g. "AGS-2024-0082" */
  schemeId: AgsId;
  /** Foreign key → User.id */
  userId: string;
  /** Scheme product type */
  type: SchemeType;
  /** Display name — user-assigned or default e.g. "Gold Harvest Plan" */
  name: string;
  /** Active / Completed / Defaulted */
  status: SchemeStatus;
  /** Metal being saved */
  metal: MetalType;

  // Tenure
  /** Total tenure in months e.g. 11 */
  totalMonths: number;
  /** Number of completed instalments e.g. 8 */
  monthsCompleted: number;

  // Financials
  /** Monthly instalment amount in ₹ */
  monthlyInstalment: RupeeAmount;
  /** Total ₹ saved to date */
  totalSavedAmount: RupeeAmount;
  /** Total gold/silver weight accumulated in grams */
  totalWeightSaved: WeightGrams;
  /** Gold rate locked at scheme enrollment (₹/gram) */
  rateAtEnrollment: RupeeAmount;

  // Dates
  /** Scheme start date */
  startDate: ISODateString;
  /** Scheme end / maturity date */
  maturityDate: ISODateString;
  /** Next instalment due date */
  nextDueDate: ISODateString;
  /** Date of last payment made */
  lastPaidAt?: ISODateString;

  // Metadata
  createdAt: ISODateString;
  updatedAt: ISODateString;

  // Nested (eager-loaded on detail screen)
  instalments?: Instalment[];
}

// ─── Instalment ───────────────────────────────────────────────────────────────

/**
 * Individual monthly instalment within a Scheme.
 * Shown in Scheme Detail payment timeline.
 */
export interface Instalment {
  id: string;
  /** Foreign key → Scheme.id */
  schemeId: string;
  /** Month number within scheme e.g. 1, 2 … 11 */
  monthNumber: number;
  /** Due date for this instalment */
  dueDate: ISODateString;
  /** Amount due in ₹ */
  amountDue: RupeeAmount;
  /** Amount paid (may differ from due if partial) */
  amountPaid?: RupeeAmount;
  /** Gold weight earned for this instalment */
  weightEarned?: WeightGrams;
  /** Gold rate at the time of payment */
  rateAtPayment?: RupeeAmount;
  /** Payment status */
  status: InstalmentStatus;
  /** Date payment was made */
  paidAt?: ISODateString;
  /** Foreign key → Payment.id */
  paymentId?: string;
}

// ─── Scheme Filter & Summary ──────────────────────────────────────────────────

export interface SchemeListParams {
  status?: SchemeStatus;
  type?: SchemeType;
  page?: number;
  limit?: number;
}

/** Lightweight scheme summary for list views */
export interface SchemeSummary
  extends Pick<
    Scheme,
    | 'id'
    | 'schemeId'
    | 'name'
    | 'type'
    | 'status'
    | 'totalMonths'
    | 'monthsCompleted'
    | 'totalSavedAmount'
    | 'totalWeightSaved'
    | 'nextDueDate'
    | 'monthlyInstalment'
  > {}
