/**
 * AGS Thangamaligai — Store: Scheme Payment State (Zustand)
 *
 * Tracks in-app payment records for enrolled schemes.
 * When a payment is confirmed on the Pay screen, `recordPayment` is called
 * with the scheme's display ID (e.g. "DIGI-50"), incrementing its
 * `monthsCompleted` count by 1.
 *
 * The schemes screen reads this store inside `resolvedSchemes` to derive
 * the live payment progress and automatically promote fully-paid ACTIVE
 * schemes to COMPLETED status.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandAsyncStorage } from '../utils/storage';
import { Scheme } from '@/types';
import { mockSchemes } from '@/features/schemes/data/schemes.mock';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SchemeTransaction {
  id: string;
  status: 'Success' | 'Failed';
  date: string;
  amount: string;
  weight: string;
  method: string;
  receiptNo?: string;
}

/**
 * Per-scheme override: how many additional months/dues have been paid
 * in-app since the mock data baseline, and detailed history of payment attempts.
 */
export interface SchemePaymentEntry {
  /** Total additional dues paid via the in-app Pay screen */
  additionalPaid: number;
  /** Timestamps for when each payment was made */
  paymentTimes?: string[];
  /** Detailed payment attempt history (both success and failed) */
  attempts?: SchemeTransaction[];
}

export interface SchemeStoreState {
  /** List of enrolled schemes */
  schemes: Scheme[];
  /** Action to add a newly joined scheme */
  addScheme: (scheme: Scheme) => void;
  /** Map from schemeId → payment entry */
  payments: Record<string, SchemePaymentEntry>;
  /**
   * Call this after a successful payment on the Pay screen.
   * Increments the in-app paid count for the given schemeId by 1.
   */
  recordPayment: (schemeId: string) => void;
  /**
   * Record a payment attempt (either Success or Failed) with precise details.
   */
  recordPaymentAttempt: (schemeId: string, status: 'Success' | 'Failed', amount: number, method: string) => void;
  /** Returns how many additional dues have been paid for a scheme */
  getAdditionalPaid: (schemeId: string) => number;
  /** Resets all in-app payment records (e.g. on logout) */
  resetPayments: () => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useSchemeStore = create<SchemeStoreState>()(
  persist(
    (set, get) => ({
      schemes: mockSchemes,
      addScheme: (scheme: Scheme) =>
        set((state) => ({
          schemes: [...state.schemes, scheme],
        })),
      payments: {},

      recordPayment: (schemeId: string) => {
        get().recordPaymentAttempt(schemeId, 'Success', 5000, 'UPI (GPay)');
      },

      recordPaymentAttempt: (schemeId: string, status: 'Success' | 'Failed', amount: number, method: string) =>
        set((state) => {
          const existing = state.payments[schemeId] ?? { additionalPaid: 0, paymentTimes: [], attempts: [] };
          
          const now = new Date();
          const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
          const istTime = new Date(utc + (3600000 * 5.5));
          
          const day = String(istTime.getDate()).padStart(2, '0');
          const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          const month = months[istTime.getMonth()];
          const year = istTime.getFullYear();
          
          let hours = istTime.getHours();
          const ampm = hours >= 12 ? 'PM' : 'AM';
          hours = hours % 12;
          hours = hours ? hours : 12;
          const minutes = String(istTime.getMinutes()).padStart(2, '0');
          
          const formattedDateTime = `${day} ${month} ${year}, ${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
          
          const nextAttemptIdx = (existing.attempts?.length ?? 0) + 1;
          const txnId = `TXN-GEN-${schemeId}-${1000 + nextAttemptIdx}`;
          const receiptNo = `REC-GEN-${schemeId}-${1000 + nextAttemptIdx}`;
          
          const newAttempt: SchemeTransaction = {
            id: txnId,
            status,
            date: formattedDateTime,
            amount: `₹${amount.toLocaleString('en-IN')}`,
            weight: `${(amount / 7200).toFixed(3)} g`,
            method,
            receiptNo: status === 'Success' ? receiptNo : undefined,
          };
          
          const updatedAttempts = [...(existing.attempts ?? []), newAttempt];
          const updatedPaid = status === 'Success' ? existing.additionalPaid + 1 : existing.additionalPaid;
          const updatedTimes = status === 'Success' ? [...(existing.paymentTimes ?? []), formattedDateTime] : (existing.paymentTimes ?? []);

          return {
            payments: {
              ...state.payments,
              [schemeId]: {
                additionalPaid: updatedPaid,
                paymentTimes: updatedTimes,
                attempts: updatedAttempts,
              },
            },
          };
        }),

      getAdditionalPaid: (schemeId: string) => {
        return get().payments[schemeId]?.additionalPaid ?? 0;
      },

      resetPayments: () => set({ payments: {}, schemes: mockSchemes }),
    }),
    {
      name: 'ags-scheme-payments',
      storage: createJSONStorage(() => zustandAsyncStorage),
    }
  )
);
