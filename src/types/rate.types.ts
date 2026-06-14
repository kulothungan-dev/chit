/**
 * AGS Thangamaligai — Domain Types: GoldRate & RateHistory
 *
 * Relationships:
 *   GoldRate ──* RateHistory  (current is the latest in history)
 *   GoldRate ──* Scheme       (rateAtEnrollment, rateAtPayment)
 *   GoldRate ──* Payment      (rateApplied)
 *
 * Displayed on: Home (MetalRateCard), Rate Chart screen (chart + table)
 */

import type { ISODateString, RupeeAmount } from './api.types';
import type { MetalType } from './scheme.types';

// ─── Enums ────────────────────────────────────────────────────────────────────

export enum RateDuration {
  ONE_WEEK = '1W',
  ONE_MONTH = '1M',
  THREE_MONTHS = '3M',
  SIX_MONTHS = '6M',
  ONE_YEAR = '1Y',
  ALL = 'ALL',
}

export enum RateTrend {
  UP = 'UP',
  DOWN = 'DOWN',
  FLAT = 'FLAT',
}

// ─── Current Rate ─────────────────────────────────────────────────────────────

/**
 * Real-time / latest metal rate.
 * Shown in Home MetalRateCard and Rate Chart header.
 */
export interface GoldRate {
  /** Metal type */
  metal: MetalType;
  /** Current rate in ₹ per gram */
  ratePerGram: RupeeAmount;
  /** Rate purity e.g. "24K" */
  purity: string;
  /** Day-over-day absolute change in ₹ */
  change: RupeeAmount;
  /** Day-over-day percentage change */
  changePercent: number;
  /** Direction of change */
  trend: RateTrend;
  /** When this rate was last updated */
  updatedAt: ISODateString;
  /** Source / market reference */
  source?: string;
}

/** Both metals returned together for Home screen efficiency */
export interface CurrentRates {
  gold: GoldRate;
  silver: GoldRate;
  lastUpdatedAt: ISODateString;
}

// ─── Rate History ─────────────────────────────────────────────────────────────

/**
 * A single day's rate data point.
 * Used in:
 *   - RateLineChart (x: date, y: ratePerGram)
 *   - RateHistoryRow (date, rate, change display)
 */
export interface RateHistory {
  id: string;
  metal: MetalType;
  /** Date of this rate e.g. "June 11, 2026" */
  date: ISODateString;
  /** Rate per gram on this date */
  ratePerGram: RupeeAmount;
  /** Opening rate */
  openRate?: RupeeAmount;
  /** Day's high */
  highRate?: RupeeAmount;
  /** Day's low */
  lowRate?: RupeeAmount;
  /** Absolute change vs previous day */
  change: RupeeAmount;
  /** Percentage change vs previous day */
  changePercent: number;
  /** Direction */
  trend: RateTrend;
}

// ─── Chart Data ───────────────────────────────────────────────────────────────

/**
 * Aggregated response for the rate chart —
 * includes both chart points and metadata.
 */
export interface RateChartData {
  metal: MetalType;
  duration: RateDuration;
  /** Ordered list of data points for the line chart */
  dataPoints: RateChartPoint[];
  /** Min value in dataset — for Y-axis range */
  minRate: RupeeAmount;
  /** Max value in dataset — for Y-axis range */
  maxRate: RupeeAmount;
  /** Overall change across the selected duration */
  periodChange: RupeeAmount;
  periodChangePercent: number;
  periodTrend: RateTrend;
}

/** Minimal shape used by the chart renderer */
export interface RateChartPoint {
  /** ISO date string */
  date: ISODateString;
  /** Rate value for this point */
  rate: RupeeAmount;
}

// ─── Rate List Params ────────────────────────────────────────────────────────

export interface RateHistoryParams {
  metal: MetalType;
  duration?: RateDuration;
  fromDate?: ISODateString;
  toDate?: ISODateString;
  page?: number;
  limit?: number;
}
