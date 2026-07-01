/**
 * AGS Thangamaligai — Feature: Home — Types
 */

export type MetalType = 'GOLD' | 'SILVER';
export type SchemeType = 'FLEXI_GOLD' | 'FIXED_TERM';

// ─── Rate Card ────────────────────────────────────────────────────────────────

export interface MetalRate {
  metal: MetalType;
  /** ₹ per gram */
  ratePerGram: number;
  unit: string;
  lastUpdatedAt: string; // ISO-8601
}

export interface CurrentRates {
  gold: MetalRate;
  silver: MetalRate;
  lastUpdatedAt: string;
}

// ─── Banner ───────────────────────────────────────────────────────────────────

export interface HomeBanner {
  id: string;
  title: string;
  subtitle: string;
  /** Local require() or remote URL string */
  imageSource?: number | { uri: string };
  /** Fallback background when no image */
  backgroundColor: string;
  /** Overlay gradient start color */
  overlayColor: string;
}

// ─── Scheme Category ──────────────────────────────────────────────────────────

export interface SchemeCategory {
  id: string;
  type: SchemeType;
  name: string;
  tagline: string;
  backgroundColor: string;
  accentColor: string;
  iconName: string;
  iconLibrary: 'MI' | 'MCI';
}

// ─── Certification ────────────────────────────────────────────────────────────

export interface CertificationInfo {
  title: string;
  description: string;
  badgeText: string;
}

// ─── Saving Scheme Product ──────────────────────────────────────────────────
export interface SavingSchemeProduct {
  id: string;
  name: string;
  type: SchemeType;
  badges: string[];
  description: string;
  backgroundColor: string;
  overlayColor?: string;
  textColor?: string;
  imageUri?: string;
}
