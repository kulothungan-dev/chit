/**
 * AGS Thangamaligai — Store: Scheme Payment State (Zustand)
 *
 * ─── Single source of truth for: ────────────────────────────────────────────
 *  • schemes[]             — enrolled scheme list
 *  • payments{}            — per-scheme payment ledger
 *    ├ additionalPaid      — successful payment count (paidCount)
 *    ├ attempts[]          — full transaction history (receipts)
 *    └ paymentTimes[]      — IST timestamps of successful payments
 *
 * ─── Global update flow: ────────────────────────────────────────────────────
 *  Any screen that processes a payment calls:
 *    recordPaymentAttempt(schemeId, status, amount, method, goldRatePerGram?, idempotencyKey?)
 *
 *  Zustand notifies all subscribers immediately → all screens re-render
 *  without any manual refresh.
 *
 * ─── Idempotency: ───────────────────────────────────────────────────────────
 *  Pass a unique `idempotencyKey` (e.g. a transactionId from the gateway).
 *  Duplicate keys are silently ignored, preventing double-counting.
 *
 * ─── Accuracy: ──────────────────────────────────────────────────────────────
 *  Each transaction stores the goldRatePerGram at time of payment so that
 *  weight calculations (totalWeightSaved) are exact for that instalment.
 *  resolvedSchemes in schemes.tsx sums per-payment weight for accuracy.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandAsyncStorage } from '../utils/storage';
import { Scheme } from '@/types';
import { mockSchemes } from '@/features/schemes/data/schemes.mock';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SchemeTransaction {
  id: string;
  /** Idempotency key — duplicate keys are rejected */
  idempotencyKey?: string;
  status: 'Success' | 'Failed';
  date: string;
  /** Formatted amount string e.g. "₹5,000" */
  amount: string;
  /** Raw amount in ₹ for calculations */
  amountRaw: number;
  /** Gold weight credited, formatted e.g. "0.361 g" */
  weight: string;
  /** Raw weight in grams for calculations */
  weightRaw: number;
  /** Board rate (₹/gram) applied at this payment */
  goldRatePerGram: number;
  method: string;
  receiptNo?: string;
}

/**
 * Per-scheme override: payment ledger tracked in-app.
 * additionalPaid = paidCount since mock baseline.
 * dueCount is derived: scheme.totalMonths - scheme.monthsCompleted - additionalPaid.
 */
export interface SchemePaymentEntry {
  /** Number of successful payments recorded in-app (paidCount) */
  additionalPaid: number;
  /** IST-formatted timestamps of each successful payment */
  paymentTimes?: string[];
  /** Full transaction history (success + failed) */
  attempts?: SchemeTransaction[];
  /** Set of idempotency keys already processed — prevents duplicates */
  processedKeys?: string[];
}

export interface SchemeStoreState {
  /** Enrolled schemes — source of truth */
  schemes: Scheme[];
  /** Add a newly joined scheme (called from investment.tsx) */
  addScheme: (scheme: Scheme) => void;

  /** Map from schemeId → payment ledger */
  payments: Record<string, SchemePaymentEntry>;

  /**
   * Record a payment attempt with full details.
   *
   * @param schemeId        Global scheme ID (e.g. "AGS-2026-1234")
   * @param status          'Success' | 'Failed'
   * @param amount          Instalment amount in ₹
   * @param method          Payment method label e.g. "UPI"
   * @param goldRatePerGram Live board rate at time of payment (₹/gram).
   *                        Falls back to 7200 if omitted (legacy compat).
   * @param idempotencyKey  Optional unique key to prevent double-processing.
   */
  recordPaymentAttempt: (
    schemeId: string,
    status: 'Success' | 'Failed',
    amount: number,
    method: string,
    goldRatePerGram?: number,
    idempotencyKey?: string,
  ) => void;

  /**
   * Simple success-only wrapper (used by legacy/simple callers).
   * Internally calls recordPaymentAttempt with 'Success'.
   */
  recordPayment: (schemeId: string, amount?: number, goldRatePerGram?: number) => void;

  /** How many additional in-app payments have been made for this scheme */
  getAdditionalPaid: (schemeId: string) => number;

  /** Reset all payment records (e.g. on logout) */
  resetPayments: () => void;
}

// ─── IST timestamp helper ─────────────────────────────────────────────────────

function formatISTDateTime(): string {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const ist = new Date(utc + 3600000 * 5.5);

  const dd = String(ist.getDate()).padStart(2, '0');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const mm = months[ist.getMonth()];
  const yyyy = ist.getFullYear();

  let hh = ist.getHours();
  const ampm = hh >= 12 ? 'PM' : 'AM';
  hh = hh % 12 || 12;
  const min = String(ist.getMinutes()).padStart(2, '0');

  return `${dd} ${mm} ${yyyy}, ${String(hh).padStart(2, '0')}:${min} ${ampm}`;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useSchemeStore = create<SchemeStoreState>()(
  persist(
    (set, get) => ({
      schemes: mockSchemes,

      addScheme: (scheme: Scheme) =>
        set((state) => ({ schemes: [...state.schemes, scheme] })),

      payments: {},

      recordPaymentAttempt: (
        schemeId,
        status,
        amount,
        method,
        goldRatePerGram = 7200,
        idempotencyKey,
      ) =>
        set((state) => {
          const existing: SchemePaymentEntry = state.payments[schemeId] ?? {
            additionalPaid: 0,
            paymentTimes: [],
            attempts: [],
            processedKeys: [],
          };

          // ── Idempotency check ──────────────────────────────────────────────
          if (idempotencyKey && existing.processedKeys?.includes(idempotencyKey)) {
            // Already processed — silently skip, return unchanged state
            return state;
          }

          const formattedDate = formatISTDateTime();
          const nextIdx = (existing.attempts?.length ?? 0) + 1;
          const txnId = `TXN-${schemeId}-${Date.now()}-${nextIdx}`;
          const receiptNo = status === 'Success'
            ? `REC-${schemeId}-${Date.now()}-${nextIdx}`
            : undefined;

          // ── Accurate weight using live board rate ──────────────────────────
          const weightRaw = status === 'Success' ? amount / goldRatePerGram : 0;

          const newTxn: SchemeTransaction = {
            id: txnId,
            idempotencyKey,
            status,
            date: formattedDate,
            amount: `₹${amount.toLocaleString('en-IN')}`,
            amountRaw: amount,
            weight: `${weightRaw.toFixed(4)} g`,
            weightRaw,
            goldRatePerGram,
            method,
            receiptNo,
          };

          const updatedAttempts = [...(existing.attempts ?? []), newTxn];
          const updatedPaid = status === 'Success'
            ? existing.additionalPaid + 1
            : existing.additionalPaid;
          const updatedTimes = status === 'Success'
            ? [...(existing.paymentTimes ?? []), formattedDate]
            : (existing.paymentTimes ?? []);
          const updatedKeys = idempotencyKey
            ? [...(existing.processedKeys ?? []), idempotencyKey]
            : (existing.processedKeys ?? []);

          return {
            payments: {
              ...state.payments,
              [schemeId]: {
                additionalPaid: updatedPaid,
                paymentTimes: updatedTimes,
                attempts: updatedAttempts,
                processedKeys: updatedKeys,
              },
            },
          };
        }),

      recordPayment: (schemeId, amount = 5000, goldRatePerGram = 7200) => {
        get().recordPaymentAttempt(schemeId, 'Success', amount, 'UPI (GPay)', goldRatePerGram);
      },

      getAdditionalPaid: (schemeId) =>
        get().payments[schemeId]?.additionalPaid ?? 0,

      resetPayments: () => set({ payments: {}, schemes: [] }),
    }),
    {
      name: 'ags-scheme-payments',
      storage: createJSONStorage(() => zustandAsyncStorage),
    }
  )
);
