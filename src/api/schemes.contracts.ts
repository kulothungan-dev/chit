/**
 * AGS Thangamaligai — API Contracts: Schemes Module
 *
 * Base path: /schemes
 * Auth:       All endpoints require Bearer token 🔒
 */

import type { Scheme, SchemeSummary, Instalment, SchemeTypeDefinition } from '../types/scheme.types';
import type { SchemeStatus, SchemeType, MetalType } from '../types/scheme.types';
import type { PaginatedResponse, ISODateString } from '../types/api.types';

// ─────────────────────────────────────────────────────────────────────────────
// GET /schemes?status=active&page=1&limit=10
// ─────────────────────────────────────────────────────────────────────────────
/**
 * List all schemes for the authenticated user.
 * Supports status filter and pagination.
 * Used on: My Schemes screen (Active / Completed tabs).
 */

export interface GetSchemesRequest {
  /** Filter by scheme status */
  status?: SchemeStatus;
  /** Filter by scheme type */
  type?: SchemeType;
  page?: number;
  limit?: number;
}

export interface GetSchemesResponse extends PaginatedResponse<SchemeSummary> {}

export interface GetSchemesError {
  code: 'UNAUTHORIZED' | 'INVALID_FILTER';
  message: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /schemes/:id
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Full detail for a single scheme including instalments.
 * Used on: Scheme Detail screen.
 */

export interface GetSchemeDetailRequest {
  /** Path param — Scheme internal id */
  id: string;
  /** Optionally embed instalments in the same call */
  include?: 'instalments';
}

export interface GetSchemeDetailResponse {
  scheme: Scheme;
}

export interface GetSchemeDetailError {
  code: 'SCHEME_NOT_FOUND' | 'FORBIDDEN' | 'UNAUTHORIZED';
  message: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /schemes/:id/instalments
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Paginated instalment schedule for a scheme.
 * Used on: Scheme Detail payment timeline.
 */

export interface GetInstalmentsRequest {
  id: string;
  page?: number;
  limit?: number;
}

export interface GetInstalmentsResponse extends PaginatedResponse<Instalment> {}

export interface GetInstalmentsError {
  code: 'SCHEME_NOT_FOUND' | 'FORBIDDEN' | 'UNAUTHORIZED';
  message: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /schemes/types
// ─────────────────────────────────────────────────────────────────────────────
/**
 * Fetch available scheme product types.
 * Used on: Home screen Flexi Gold / Fixed Term category cards.
 */

export interface GetSchemeTypesResponse {
  types: SchemeTypeDefinition[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Common Scheme Errors (shared across endpoints)
// ─────────────────────────────────────────────────────────────────────────────
export type SchemeErrorCode =
  | 'SCHEME_NOT_FOUND'
  | 'SCHEME_ALREADY_COMPLETED'
  | 'SCHEME_CANCELLED'
  | 'FORBIDDEN'
  | 'UNAUTHORIZED'
  | 'INVALID_FILTER'
  | 'VALIDATION_ERROR';
