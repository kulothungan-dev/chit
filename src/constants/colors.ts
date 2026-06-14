/**
 * AGS Thangamaligai — Design Token: Colors
 *
 * Extracted from the app design.
 * All values are in hex. Opacity variants are expressed as hex alpha.
 */

// ─── Brand / Primary ─────────────────────────────────────────────────────────
export const BrandColors = {
  /** Deep crimson — headers, active tabs, primary buttons */
  primary: '#C0001E',
  /** Darker maroon — app header bar background */
  primaryDark: '#8B0000',
  /** Deepest shade — pressed states, overlays */
  primaryDeep: '#6B0000',
  /** Lighter crimson — hover, focus rings */
  primaryLight: '#E5001F',
  /** Translucent primary for overlays */
  primaryAlpha12: 'rgba(192, 0, 30, 0.12)',
  primaryAlpha24: 'rgba(192, 0, 30, 0.24)',
} as const;

// ─── Gold (Metal) ─────────────────────────────────────────────────────────────
export const GoldColors = {
  /** Core gold — icons, rate highlights */
  gold: '#C9920A',
  /** Bright gold — badges, shimmer highlights */
  goldLight: '#F0C040',
  /** Deep gold — pressed states */
  goldDark: '#9A6E00',
  /** Gold surface — the rate card warm background */
  goldSurface: '#FFF8E7',
  /** Gold border — card strokes */
  goldBorder: '#E8C96A',
  goldAlpha20: 'rgba(201, 146, 10, 0.20)',
} as const;

// ─── Silver (Metal) ───────────────────────────────────────────────────────────
export const SilverColors = {
  /** Core silver — silver rate display */
  silver: '#B0B0B0',
  silverLight: '#D6D6D6',
  silverDark: '#8A8A8A',
  silverSurface: '#F5F5F5',
} as const;

// ─── Neutrals ────────────────────────────────────────────────────────────────
export const NeutralColors = {
  /** Pure white — card surfaces, text on dark */
  white: '#FFFFFF',
  /** Off-white — subtle backgrounds */
  gray50: '#FAFAFA',
  gray100: '#F5F5F5',
  gray200: '#EEEEEE',
  gray300: '#E0E0E0',
  gray400: '#BDBDBD',
  gray500: '#9E9E9E',
  gray600: '#757575',
  gray700: '#616161',
  gray800: '#424242',
  gray900: '#212121',
  /** Pure black */
  black: '#000000',
} as const;

// ─── Background ───────────────────────────────────────────────────────────────
export const BackgroundColors = {
  /** Main app shell — near-black charcoal */
  app: '#1A1A1A',
  /** Slightly elevated dark surface */
  elevated: '#242424',
  /** Bottom nav / tab bar */
  tabBar: '#1E1E1E',
  /** White card surface */
  card: '#FFFFFF',
  /** Muted light surface — section backgrounds */
  muted: '#F5F5F5',
  /** Overlay scrim */
  overlay: 'rgba(0, 0, 0, 0.60)',
  /** Modal backdrop */
  backdrop: 'rgba(0, 0, 0, 0.75)',
} as const;

// ─── Text ─────────────────────────────────────────────────────────────────────
export const TextColors = {
  /** Primary text — on white cards */
  primary: '#1A1A1A',
  /** Secondary / captions */
  secondary: '#666666',
  /** Placeholder / disabled */
  muted: '#9E9E9E',
  /** Text on dark backgrounds */
  inverse: '#FFFFFF',
  /** Brand-colored text — links, labels */
  brand: '#C0001E',
  /** Gold-colored text — rate values */
  gold: '#C9920A',
  /** Positive change values */
  positive: '#1E7E34',
  /** Negative change values */
  negative: '#C0001E',
} as const;

// ─── Semantic / Status ───────────────────────────────────────────────────────
export const SemanticColors = {
  // Success
  success: '#1B8A3C',
  successLight: '#00C853',
  successSurface: '#E8F5E9',
  successBorder: '#A5D6A7',

  // Error
  error: '#C0001E',
  errorLight: '#E53935',
  errorSurface: '#FFEBEE',
  errorBorder: '#EF9A9A',

  // Warning
  warning: '#E65100',
  warningLight: '#FF8F00',
  warningSurface: '#FFF3E0',
  warningBorder: '#FFCC80',

  // Info
  info: '#0277BD',
  infoLight: '#039BE5',
  infoSurface: '#E1F5FE',
  infoBorder: '#81D4FA',
} as const;

// ─── Border ───────────────────────────────────────────────────────────────────
export const BorderColors = {
  default: '#E0E0E0',
  muted: '#EEEEEE',
  strong: '#BDBDBD',
  brand: '#C0001E',
  gold: '#E8C96A',
  dark: '#333333',
} as const;

// ─── Chart / Data Visualization ──────────────────────────────────────────────
export const ChartColors = {
  line: '#C0001E',
  lineArea: 'rgba(192, 0, 30, 0.10)',
  positive: '#00C853',
  negative: '#E53935',
  neutral: '#9E9E9E',
  grid: '#E0E0E0',
  tooltip: '#1A1A1A',
  tooltipText: '#FFFFFF',
} as const;

// ─── Composed palette (single import) ────────────────────────────────────────
export const Colors = {
  brand: BrandColors,
  gold: GoldColors,
  silver: SilverColors,
  neutral: NeutralColors,
  background: BackgroundColors,
  text: TextColors,
  semantic: SemanticColors,
  border: BorderColors,
  chart: ChartColors,
} as const;

export type ColorToken = typeof Colors;
