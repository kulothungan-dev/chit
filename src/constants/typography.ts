/**
 * AGS Thangamaligai — Design Token: Typography
 *
 * Font: Inter (primary) — clean, financial-grade legibility
 * Font: Playfair Display (display) — premium jewellery brand feel for hero text
 */

import { Platform } from 'react-native';

// ─── Font Families ────────────────────────────────────────────────────────────
export const FontFamily = {
  /** Primary UI font — all body, labels, numbers */
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extraBold: 'Inter_800ExtraBold',

  /** Display / hero font — screen titles, brand moments */
  displayRegular: 'PlayfairDisplay_400Regular',
  displayBold: 'PlayfairDisplay_700Bold',

  /** Monospaced — gold/silver rate numbers, prices */
  mono: Platform.select({
    ios: 'Courier New',
    android: 'monospace',
    default: 'monospace',
  }),
} as const;

// ─── Font Sizes ───────────────────────────────────────────────────────────────
export const FontSize = {
  /** 10 — micro labels, badges */
  xs: 10,
  /** 11 — caption-2, fine print */
  '2xs': 11,
  /** 12 — caption, secondary labels */
  sm: 12,
  /** 13 — small body */
  '2sm': 13,
  /** 14 — default body text */
  md: 14,
  /** 15 — slightly prominent body */
  '2md': 15,
  /** 16 — large body, list items */
  lg: 16,
  /** 18 — sub-heading */
  xl: 18,
  /** 20 — section heading */
  '2xl': 20,
  /** 22 — card heading */
  '3xl': 22,
  /** 24 — screen title */
  '4xl': 24,
  /** 28 — rate value, hero number */
  '5xl': 28,
  /** 32 — large hero */
  '6xl': 32,
  /** 36 — display */
  '7xl': 36,
} as const;

// ─── Font Weights ────────────────────────────────────────────────────────────
export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semiBold: '600' as const,
  bold: '700' as const,
  extraBold: '800' as const,
} as const;

// ─── Line Heights ─────────────────────────────────────────────────────────────
/** Rule: lineHeight = fontSize * 1.4 (body) | 1.2 (headings) | 1.0 (numbers) */
export const LineHeight = {
  xs: 14,
  '2xs': 16,
  sm: 18,
  '2sm': 20,
  md: 20,
  '2md': 22,
  lg: 24,
  xl: 26,
  '2xl': 28,
  '3xl': 30,
  '4xl': 32,
  '5xl': 34,
  '6xl': 40,
  '7xl': 44,
  /** Tight — headings, rate numbers */
  tight: 1.15,
  /** Normal — body text */
  normal: 1.4,
  /** Relaxed — description text */
  relaxed: 1.6,
} as const;

// ─── Letter Spacing ──────────────────────────────────────────────────────────
export const LetterSpacing = {
  /** Tight — display numbers, prices */
  tight: -0.5,
  /** Normal — default */
  normal: 0,
  /** Wide — button labels */
  wide: 0.5,
  /** Wider — ALL CAPS labels */
  wider: 1.0,
  /** Widest — badge text, fine print caps */
  widest: 1.5,
} as const;

// ─── Composed Text Styles (semantic) ─────────────────────────────────────────
/** Ready-to-spread style objects for React Native Text components */
export const TextStyle = {
  // Display
  displayLarge: {
    fontFamily: FontFamily.displayBold,
    fontSize: FontSize['7xl'],
    lineHeight: LineHeight['7xl'],
    letterSpacing: LetterSpacing.tight,
  },
  displayMedium: {
    fontFamily: FontFamily.displayBold,
    fontSize: FontSize['6xl'],
    lineHeight: LineHeight['6xl'],
    letterSpacing: LetterSpacing.tight,
  },

  // Headings
  h1: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['4xl'],
    lineHeight: LineHeight['4xl'],
    letterSpacing: LetterSpacing.tight,
  },
  h2: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['3xl'],
    lineHeight: LineHeight['3xl'],
    letterSpacing: LetterSpacing.tight,
  },
  h3: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize['2xl'],
    lineHeight: LineHeight['2xl'],
    letterSpacing: LetterSpacing.normal,
  },
  h4: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    lineHeight: LineHeight.xl,
    letterSpacing: LetterSpacing.normal,
  },
  h5: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    lineHeight: LineHeight.lg,
    letterSpacing: LetterSpacing.normal,
  },

  // Body
  bodyLarge: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.lg,
    lineHeight: LineHeight.lg,
    letterSpacing: LetterSpacing.normal,
  },
  bodyMedium: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    lineHeight: LineHeight.md,
    letterSpacing: LetterSpacing.normal,
  },
  bodySmall: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    lineHeight: LineHeight.sm,
    letterSpacing: LetterSpacing.normal,
  },

  // Label / UI
  labelLarge: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.md,
    lineHeight: LineHeight.md,
    letterSpacing: LetterSpacing.wide,
  },
  labelMedium: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    lineHeight: LineHeight.sm,
    letterSpacing: LetterSpacing.wide,
  },
  labelSmall: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    lineHeight: LineHeight.xs,
    letterSpacing: LetterSpacing.wider,
  },

  // Caption
  caption: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    lineHeight: LineHeight.sm,
    letterSpacing: LetterSpacing.normal,
  },
  captionBold: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    lineHeight: LineHeight.sm,
    letterSpacing: LetterSpacing.normal,
  },

  // Numbers / Prices (monospaced for alignment)
  priceHero: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['5xl'],
    lineHeight: LineHeight['5xl'],
    letterSpacing: LetterSpacing.tight,
  },
  priceLarge: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['3xl'],
    lineHeight: LineHeight['3xl'],
    letterSpacing: LetterSpacing.tight,
  },
  priceMedium: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    lineHeight: LineHeight.xl,
    letterSpacing: LetterSpacing.tight,
  },

  // Button
  buttonLarge: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    lineHeight: LineHeight.md,
    letterSpacing: LetterSpacing.wider,
  },
  buttonMedium: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    lineHeight: LineHeight.sm,
    letterSpacing: LetterSpacing.wider,
  },

  // Tab / Nav
  tabLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    lineHeight: LineHeight.xs,
    letterSpacing: LetterSpacing.wide,
  },
} as const;

export type TypographyToken = {
  FontFamily: typeof FontFamily;
  FontSize: typeof FontSize;
  FontWeight: typeof FontWeight;
  LineHeight: typeof LineHeight;
  LetterSpacing: typeof LetterSpacing;
  TextStyle: typeof TextStyle;
};
