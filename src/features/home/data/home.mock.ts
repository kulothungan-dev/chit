/**
 * AGS Thangamaligai — Feature: Home — Mock Data
 * Mirrors the exact values visible in the design screenshot.
 */

import type {
  CurrentRates,
  HomeBanner,
  SchemeCategory,
  CertificationInfo,
} from '../types/home.types';

// ─── Rates ────────────────────────────────────────────────────────────────────

export const mockCurrentRates: CurrentRates = {
  gold: {
    metal: 'GOLD',
    ratePerGram: 13860.0,
    unit: 'Per Gram',
    lastUpdatedAt: '2026-06-12T11:52:46.000Z',
  },
  silver: {
    metal: 'SILVER',
    ratePerGram: 270.0,
    unit: 'Per Gram',
    lastUpdatedAt: '2026-06-12T11:52:46.000Z',
  },
  lastUpdatedAt: '2026-06-12T11:52:46.000Z',
};

// ─── Banners ──────────────────────────────────────────────────────────────────

export const mockBanners: HomeBanner[] = [
  {
    id: 'banner-1',
    title: 'Traditional Treasures',
    subtitle: 'Crafted for generations',
    backgroundColor: '#3D1A0A',
    overlayColor: 'rgba(0,0,0,0.55)',
  },
  {
    id: 'banner-2',
    title: 'Festival Collection',
    subtitle: 'Exclusive gold jewellery',
    backgroundColor: '#1A0A0A',
    overlayColor: 'rgba(139,0,0,0.45)',
  },
  {
    id: 'banner-3',
    title: 'Bridal Jewellery',
    subtitle: 'Made for your special day',
    backgroundColor: '#0A1A10',
    overlayColor: 'rgba(0,0,0,0.50)',
  },
];

// ─── Scheme Categories ────────────────────────────────────────────────────────

export const mockSchemeCategories: SchemeCategory[] = [
  {
    id: 'cat-flexi',
    type: 'FLEXI_GOLD',
    name: 'Flexi Gold',
    tagline: 'Pay anytime, grow always',
    backgroundColor: '#FFF8E7',
    accentColor: '#C9920A',
    iconName: 'piggy-bank-outline',
    iconLibrary: 'MCI',
  },
  {
    id: 'cat-fixed',
    type: 'FIXED_TERM',
    name: 'Fixed Term',
    tagline: 'Maximized returns over 11 months',
    backgroundColor: '#C0001E',
    accentColor: '#FFFFFF',
    iconName: 'lock-outline',
    iconLibrary: 'MCI',
  },
];

// ─── Certification ────────────────────────────────────────────────────────────

export const mockCertification: CertificationInfo = {
  title: '100% Certified Jewellery',
  description:
    'Every piece you get is checked for quality and authenticity by the Bureau.',
  badgeText: 'BIS Hallmarked',
};
