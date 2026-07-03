/**
 * AGS Thangamaligai — Feature: Home — Mock Data
 * Mirrors the exact values visible in the design screenshot.
 */

import type {
  CurrentRates,
  HomeBanner,
  SchemeCategory,
  CertificationInfo,
  SavingSchemeProduct,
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

export const mockBanners: HomeBanner[] = [
  {
    id: 'banner-1',
    title: 'GOLD & DIAMONDS',
    subtitle: 'Elegance and purity in every detail',
    backgroundColor: '#0A4C4C',
    overlayColor: 'rgba(10, 76, 76, 0.40)',
    imageSource: { uri: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=600&auto=format&fit=crop' },
  },
  {
    id: 'banner-2',
    title: 'Traditional Treasures',
    subtitle: 'Exquisitely crafted for generations',
    backgroundColor: '#3D1A0A',
    overlayColor: 'rgba(0,0,0,0.50)',
    imageSource: { uri: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?q=80&w=600&auto=format&fit=crop' },
  },
  {
    id: 'banner-3',
    title: 'Bridal Masterpieces',
    subtitle: 'Signature designs for your special day',
    backgroundColor: '#540C15',
    overlayColor: 'rgba(0,0,0,0.45)',
    imageSource: { uri: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=600&auto=format&fit=crop' },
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
    'Every piece you get is fully checked for quality and authenticity by the Bureau of Indian Standards (BIS).',
  badgeText: 'BIS Hallmarked',
};

export const mockSavingSchemes: SavingSchemeProduct[] = [
  {
    id: 'prod-golden-seed',
    name: 'GOLDEN SEED HARVEST SCHEME - MONTHLY',
    type: 'FIXED_TERM',
    badges: ['WEIGHT BASED', '50% WASTAGE DISCOUNT'],
    description: 'Save gold systematically based on gold weight each month and receive a massive 50% discount on making/wastage charges.',
    backgroundColor: '#3D1A0A',
    overlayColor: 'rgba(0,0,0,0.50)',
    imageUri: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'prod-golden-money',
    name: 'GOLDEN MONEY HARVEST SCHEME - MONTHLY',
    type: 'FIXED_TERM',
    badges: ['AMOUNT BASED', '0% WASTAGE', '(OR)', '1 MONTHS BONUS'],
    description: 'Disciplined monthly cash saving plan with flexible maturity benefit of 0% wastage or 1 full month instalment bonus.',
    backgroundColor: '#540C15',
    overlayColor: 'rgba(139,0,0,0.40)',
    imageUri: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'prod-daily-savings',
    name: 'DAILY SAVINGS',
    type: 'FLEXI_GOLD',
    badges: ['AMOUNT BASED', '0% WASTAGE'],
    description: 'Flexible daily saving option allowing you to save money step-by-step with zero wastage upon redemption.',
    backgroundColor: '#0D2A1A',
    overlayColor: 'rgba(0,0,0,0.45)',
    imageUri: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'prod-one-time',
    name: 'ONE TIME INVESTMENT SCHEME',
    type: 'FIXED_TERM',
    badges: ['PAY ONE TIME', 'GET 0% WASTAGE SCHEME'],
    description: 'Pay a single one-time lump sum and buy your dream jewellery with 100% wastage discount upon maturity.',
    backgroundColor: '#0F1E36',
    overlayColor: 'rgba(0,0,0,0.50)',
    imageUri: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'prod-digi-gold',
    name: 'DIGI GOLD',
    type: 'FLEXI_GOLD',
    badges: ['WEIGHT BASED'],
    description: 'Start accumulating pure gold digitally from the comfort of your home starting from just ₹100.',
    backgroundColor: '#422A03',
    overlayColor: 'rgba(0,0,0,0.45)',
    imageUri: 'https://images.unsplash.com/photo-1610375228911-c4ab646e7fdf?q=80&w=600&auto=format&fit=crop',
  },
];
