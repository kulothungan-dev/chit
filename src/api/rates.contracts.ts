/**
 * AGS Thangamaligai — API Contracts: Rates Module
 *
 * Base path: /rates
 * Auth:       Public (no token required) — rates are publicly visible
 *             Exception: /rates/export requires auth 🔒
 */

import type { GoldRate, CurrentRates, RateHistory, RateChartData } from '../types/rate.types';
import type { RateDuration } from '../types/rate.types';
import type { MetalType } from '../types/scheme.types';
import type { PaginatedResponse, ISODateString } from '../types/api.types';

// ─────────────────────────────────────────────────────────────────────────────
// GET /rates/current?metal=GOLD
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Fetch the current / latest rate for one or both metals.
 * Used on: Home MetalRateCard, Rate Chart header.
 *
 * Polling interval: every 60 seconds (React Query refetchInterval).
 */

export interface GetCurrentRateRequest {
  /** Omit to receive both metals */
  metal?: MetalType;
}

export interface GetCurrentRateResponse {
  /** Present when metal=GOLD or no filter */
  gold?: GoldRate;
  /** Present when metal=SILVER or no filter */
  silver?: GoldRate;
  lastUpdatedAt: ISODateString;
}

export interface GetCurrentRateError {
  code: 'RATE_UNAVAILABLE' | 'INVALID_METAL';
  message: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /rates/chart?metal=GOLD&duration=1W
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Fetch rate data points for the line chart.
 * Aggregated and normalized by duration.
 * Used on: RateLineChart component.
 */

export interface GetRateChartRequest {
  metal: MetalType;
  duration: RateDuration;
}

export interface GetRateChartResponse {
  chart: RateChartData;
}

export interface GetRateChartError {
  code: 'INVALID_METAL' | 'INVALID_DURATION' | 'DATA_UNAVAILABLE';
  message: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /rates/history?metal=GOLD&page=1&limit=10
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Paginated daily historical rates table.
 * Used on: Rate Chart screen "Historical Daily Rates" table.
 */

export interface GetRateHistoryRequest {
  metal: MetalType;
  /** Optional date range filter */
  fromDate?: ISODateString;
  toDate?: ISODateString;
  page?: number;
  limit?: number;
}

export interface GetRateHistoryResponse extends PaginatedResponse<RateHistory> {}

export interface GetRateHistoryError {
  code: 'INVALID_METAL' | 'INVALID_DATE_RANGE' | 'DATA_UNAVAILABLE';
  message: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /rates/export?metal=GOLD&fromDate=...&toDate=...    🔒 Auth required
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Export historical rates as CSV or PDF.
 * Used on: "Export ↗" button on Rate Chart screen.
 * Response: binary file (application/csv or application/pdf).
 */

export interface ExportRatesRequest {
  metal: MetalType;
  format: 'csv' | 'pdf';
  fromDate?: ISODateString;
  toDate?: ISODateString;
}

export interface ExportRatesResponse {
  /** Signed CDN download URL — valid for 15 minutes */
  downloadUrl: string;
  /** File name for download prompt */
  filename: string;
  /** Expiry of the download URL */
  expiresAt: ISODateString;
}

export interface ExportRatesError {
  code: 'INVALID_METAL' | 'INVALID_FORMAT' | 'DATE_RANGE_TOO_LARGE' | 'UNAUTHORIZED';
  message: string;
  /** Max allowed days in range */
  maxDays?: number;
}
