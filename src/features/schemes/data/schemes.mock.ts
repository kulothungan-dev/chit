/**
 * AGS Thangamaligai — Feature: Schemes — Mock Data
 */

import { Scheme, SchemeStatus, SchemeType, MetalType } from '@/types';

export const mockSchemes: Scheme[] = [
  {
    // 10 of 11 months paid — ONE payment away from completion.
    // Tapping Pay once will move this to the Completed tab.
    id: 'scheme-1',
    schemeId: 'DIGI-50',
    userId: 'user-1',
    type: SchemeType.FIXED_TERM,
    name: 'DIGI GOLD',
    status: SchemeStatus.ACTIVE,
    metal: MetalType.GOLD,
    totalMonths: 11,
    monthsCompleted: 10,
    monthlyInstalment: 5000,
    totalSavedAmount: 50000,
    totalWeightSaved: 6.944,
    rateAtEnrollment: 7200,
    startDate: '2025-09-01T00:00:00.000Z',
    maturityDate: '2026-08-01T00:00:00.000Z',
    nextDueDate: '2026-07-01T00:00:00.000Z',
    lastPaidAt: '2026-06-01T00:00:00.000Z',
    createdAt: '2025-09-01T00:00:00.000Z',
    updatedAt: '2026-06-01T00:00:00.000Z',
  },
  {
    // 5 of 11 months paid — active with 6 pending dues remaining.
    id: 'scheme-3',
    schemeId: 'AGS-GOLD',
    userId: 'user-1',
    type: SchemeType.FIXED_TERM,
    name: 'AGS SWARNA SAKTHI',
    status: SchemeStatus.ACTIVE,
    metal: MetalType.GOLD,
    totalMonths: 11,
    monthsCompleted: 5,
    monthlyInstalment: 3000,
    totalSavedAmount: 15000,
    totalWeightSaved: 2.083,
    rateAtEnrollment: 7200,
    startDate: '2026-01-01T00:00:00.000Z',
    maturityDate: '2026-12-01T00:00:00.000Z',
    nextDueDate: '2026-07-01T00:00:00.000Z',
    lastPaidAt: '2026-06-01T00:00:00.000Z',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-06-01T00:00:00.000Z',
  },
  {
    // Fully paid — already in Completed tab.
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
    totalWeightSaved: 1.528,
    rateAtEnrollment: 7200,
    startDate: '2025-04-01T00:00:00.000Z',
    maturityDate: '2026-03-01T00:00:00.000Z',
    nextDueDate: '2026-03-01T00:00:00.000Z',
    lastPaidAt: '2026-03-01T00:00:00.000Z',
    createdAt: '2025-04-01T00:00:00.000Z',
    updatedAt: '2026-03-01T00:00:00.000Z',
  },
];
