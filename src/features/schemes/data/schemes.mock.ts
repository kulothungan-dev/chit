/**
 * AGS Thangamaligai — Feature: Schemes — Mock Data
 */

import { Scheme, SchemeStatus, SchemeType, MetalType } from '@/types';

export const mockSchemes: Scheme[] = [
  {
    id: 'scheme-1',
    schemeId: 'DIGI-50',
    userId: 'user-1',
    type: SchemeType.FLEXI_GOLD,
    name: 'DIGI GOLD',
    status: SchemeStatus.ACTIVE,
    metal: MetalType.GOLD,
    totalMonths: 11,
    monthsCompleted: 11 / 30, // 11/30 * 30 = 11 dues completed
    monthlyInstalment: 100,
    totalSavedAmount: 2100,
    totalWeightSaved: 0.149,
    rateAtEnrollment: 14093.96,
    startDate: '2026-01-30T00:00:00.000Z',
    maturityDate: '2026-12-30T00:00:00.000Z',
    nextDueDate: '', // empty string will render as N/A in formatDate
    lastPaidAt: '2026-04-30T00:00:00.000Z',
    createdAt: '2026-01-30T00:00:00.000Z',
    updatedAt: '2026-04-30T00:00:00.000Z',
  },
  {
    id: 'scheme-2',
    schemeId: 'MCB-75',
    userId: 'user-1',
    type: SchemeType.FIXED_TERM,
    name: 'MONTHLY CASH 1000',
    status: SchemeStatus.COMPLETED,
    metal: MetalType.GOLD,
    totalMonths: 11,
    monthsCompleted: 11,
    monthlyInstalment: 1000,
    totalSavedAmount: 11000,
    totalWeightSaved: 0.000,
    rateAtEnrollment: 7200,
    startDate: '2025-04-01T00:00:00.000Z',
    maturityDate: '2026-03-01T00:00:00.000Z',
    nextDueDate: '2026-03-01T00:00:00.000Z',
    lastPaidAt: '2026-03-01T00:00:00.000Z',
    createdAt: '2025-04-01T00:00:00.000Z',
    updatedAt: '2026-03-01T00:00:00.000Z',
  },
];
