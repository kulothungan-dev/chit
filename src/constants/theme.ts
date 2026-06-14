/**
 * AGS Thangamaligai — Design Token: Theme Constants
 *
 * The master theme object. Import `Theme` for everything.
 * All tokens are composed here from individual token files.
 */

import { Colors } from './colors';
import { FontFamily, FontSize, FontWeight, LineHeight, LetterSpacing, TextStyle } from './typography';
import { Spacing, Layout } from './spacing';
import { Radius, ComponentRadius } from './radius';
import { Shadows, ComponentShadows } from './shadows';
import { Icons } from './icons';

// ─── Animation / Motion ───────────────────────────────────────────────────────
export const Animation = {
  /** Duration in ms */
  duration: {
    instant: 0,
    fast: 100,
    normal: 200,
    slow: 300,
    slower: 500,
    page: 350,
  },
  /** Easing names for Animated / Reanimated */
  easing: {
    linear: 'linear',
    ease: 'ease',
    easeIn: 'easeIn',
    easeOut: 'easeOut',
    easeInOut: 'easeInOut',
    spring: 'spring',
  },
} as const;

// ─── Z-Index Layers ───────────────────────────────────────────────────────────
export const ZIndex = {
  base: 0,
  raised: 10,
  dropdown: 20,
  sticky: 30,
  overlay: 40,
  modal: 50,
  toast: 60,
  tooltip: 70,
} as const;

// ─── Opacity ─────────────────────────────────────────────────────────────────
export const Opacity = {
  /** Fully invisible */
  0: 0,
  /** Ghost / hint */
  subtle: 0.04,
  /** Muted surfaces */
  muted: 0.08,
  /** Dividers, borders */
  divider: 0.12,
  /** Disabled content */
  disabled: 0.38,
  /** Medium emphasis */
  medium: 0.60,
  /** High emphasis */
  high: 0.87,
  /** Fully opaque */
  1: 1,
} as const;

// ─── Border ───────────────────────────────────────────────────────────────────
export const Border = {
  /** Hairline — table dividers */
  hairline: 0.5,
  /** Thin — default card border */
  thin: 1,
  /** Medium — input borders */
  medium: 1.5,
  /** Thick — active/focus ring */
  thick: 2,
  /** Heavy — tab indicator */
  heavy: 3,
} as const;

// ─── Screen / Breakpoints ─────────────────────────────────────────────────────
export const Breakpoint = {
  /** Small phone — iPhone SE */
  sm: 375,
  /** Standard phone */
  md: 390,
  /** Large phone */
  lg: 430,
  /** Tablet portrait */
  xl: 768,
  /** Tablet landscape */
  '2xl': 1024,
} as const;

// ─── App-specific Constants ───────────────────────────────────────────────────
export const AppConstants = {
  /** App name */
  appName: 'AGS Thangamaligai',
  /** App short name */
  appShortName: 'AGS',
  /** Tagline on home / splash */
  tagline: 'Crafting trust through generations.',
  /** Bottom disclaimer on rate chart */
  rateDisclaimer:
    'Rates are subject to change based on international market conditions. Rates mentioned above are per gram of 24K pure gold.',
  /** Premium member label */
  premiumMember: 'Premium Member',
  /** ID prefix for scheme IDs */
  schemeIdPrefix: 'AGS-',
  /** Gold purity label */
  goldPurity: '24K Pure Gold',
  /** Currency symbol */
  currency: '₹',
  /** Currency code */
  currencyCode: 'INR',
  /** Weight unit */
  weightUnit: 'g',
  /** Default pagination page size */
  pageSize: 10,
} as const;

// ─── Gradient Presets ─────────────────────────────────────────────────────────
export const Gradients = {
  /** Brand red gradient — header, primary banner */
  brand: {
    colors: ['#C0001E', '#8B0000'] as string[],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  /** Gold shimmer gradient — rate card, featured items */
  gold: {
    colors: ['#F0C040', '#C9920A', '#9A6E00'] as string[],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  /** Dark overlay for hero images */
  darkOverlay: {
    colors: ['transparent', 'rgba(0,0,0,0.70)'] as string[],
    start: { x: 0, y: 0 },
    end: { x: 0, y: 1 },
  },
  /** Subtle light overlay for card backgrounds */
  lightOverlay: {
    colors: ['rgba(255,255,255,0)', 'rgba(255,255,255,0.08)'] as string[],
    start: { x: 0, y: 0 },
    end: { x: 0, y: 1 },
  },
} as const;

// ─── Composed Master Theme ────────────────────────────────────────────────────
export const Theme = {
  colors: Colors,
  typography: {
    fontFamily: FontFamily,
    fontSize: FontSize,
    fontWeight: FontWeight,
    lineHeight: LineHeight,
    letterSpacing: LetterSpacing,
    textStyle: TextStyle,
  },
  spacing: Spacing,
  layout: Layout,
  radius: Radius,
  componentRadius: ComponentRadius,
  shadows: Shadows,
  componentShadows: ComponentShadows,
  icons: Icons,
  animation: Animation,
  zIndex: ZIndex,
  opacity: Opacity,
  border: Border,
  breakpoint: Breakpoint,
  app: AppConstants,
  gradients: Gradients,
} as const;

export type Theme = typeof Theme;

// ─── Default export ───────────────────────────────────────────────────────────
export default Theme;
