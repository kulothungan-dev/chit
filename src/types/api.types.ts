/**
 * AGS Thangamaligai — API Response Envelope Types
 *
 * Generic wrappers for every API response shape.
 * Feature-level types extend these, never raw objects.
 */

// ─── Base Response Wrappers ───────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
  timestamp: string; // ISO-8601
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: ApiFieldError[];
  statusCode: number;
  timestamp: string;
}

export interface ApiFieldError {
  field: string;
  message: string;
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

// ─── Shared Primitives ───────────────────────────────────────────────────────

/** ISO-8601 date-time string e.g. "2026-06-14T08:30:00Z" */
export type ISODateString = string;

/** Currency amount in paise (integer) or rupees (float string for display) */
export type RupeeAmount = number;

/** Weight in grams */
export type WeightGrams = number;

/** AGS entity ID e.g. "AGS-0082", "AGS-2023-1149" */
export type AgsId = string;
