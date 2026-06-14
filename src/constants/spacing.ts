/**
 * AGS Thangamaligai — Design Token: Spacing
 *
 * Base unit: 4px
 * Scale: 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 64, 80, 96
 *
 * Usage: Spacing[4] → 16px
 */

// ─── Base Spacing Scale ───────────────────────────────────────────────────────
export const Spacing = {
  /** 0px */
  0: 0,
  /** 2px — hairline */
  0.5: 2,
  /** 4px — micro gap */
  1: 4,
  /** 6px */
  1.5: 6,
  /** 8px — compact spacing */
  2: 8,
  /** 10px */
  2.5: 10,
  /** 12px — inner card padding */
  3: 12,
  /** 14px */
  3.5: 14,
  /** 16px — base unit, default padding */
  4: 16,
  /** 20px — medium spacing */
  5: 20,
  /** 24px — card padding, section gap */
  6: 24,
  /** 28px */
  7: 28,
  /** 32px — section spacing */
  8: 32,
  /** 36px */
  9: 36,
  /** 40px — large section gap */
  10: 40,
  /** 48px — hero sections */
  12: 48,
  /** 56px */
  14: 56,
  /** 64px — screen-level spacing */
  16: 64,
  /** 80px */
  20: 80,
  /** 96px — bottom tab clearance */
  24: 96,
  /** 128px */
  32: 128,
} as const;

// ─── Semantic Spacing Aliases ─────────────────────────────────────────────────
export const Layout = {
  // Screen
  /** Horizontal screen padding */
  screenPaddingH: Spacing[4],       // 16
  /** Vertical screen padding top */
  screenPaddingV: Spacing[5],       // 20

  // Header
  /** App header height */
  headerHeight: 56,
  /** Header horizontal padding */
  headerPaddingH: Spacing[4],       // 16

  // Card
  /** Card inner padding */
  cardPadding: Spacing[4],          // 16
  /** Card inner padding (compact) */
  cardPaddingCompact: Spacing[3],   // 12
  /** Gap between cards in a list */
  cardGap: Spacing[3],              // 12

  // Sections
  /** Vertical space between page sections */
  sectionGap: Spacing[6],           // 24
  /** Section title bottom margin */
  sectionTitleGap: Spacing[3],      // 12

  // List items
  /** Row height — standard list item */
  listItemHeight: 52,
  /** Row padding horizontal */
  listItemPaddingH: Spacing[4],     // 16
  /** Row padding vertical */
  listItemPaddingV: Spacing[3],     // 12
  /** Gap between list items */
  listItemGap: Spacing[2],          // 8

  // Buttons
  /** Full-width button height */
  buttonHeightLg: 52,
  /** Medium button height */
  buttonHeightMd: 44,
  /** Small button height */
  buttonHeightSm: 36,
  /** Compact button height */
  buttonHeightXs: 28,
  /** Button horizontal padding */
  buttonPaddingH: Spacing[6],       // 24

  // Inputs
  /** Text input height */
  inputHeight: 52,
  /** Input horizontal padding */
  inputPaddingH: Spacing[4],        // 16

  // Bottom Tab
  /** Bottom tab bar height */
  tabBarHeight: 64,
  /** Tab bar icon + label container size */
  tabItemWidth: 64,

  // Icon sizes
  iconXs: 14,
  iconSm: 16,
  iconMd: 20,
  iconLg: 24,
  iconXl: 28,
  icon2Xl: 32,
  icon3Xl: 48,

  // Avatar
  avatarXs: 28,
  avatarSm: 36,
  avatarMd: 48,
  avatarLg: 72,
  avatarXl: 96,

  // Badge / Chip
  badgeHeight: 20,
  badgePaddingH: Spacing[2],        // 8

  // Divider
  dividerThickness: 1,
  dividerMarginV: Spacing[3],       // 12
} as const;

export type SpacingToken = typeof Spacing;
export type LayoutToken = typeof Layout;
