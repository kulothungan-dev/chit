/**
 * AGS Thangamaligai — Design Token: Border Radius
 *
 * Derived from the design: cards use ~12px, buttons ~8px,
 * pills/badges are fully rounded.
 */

export const Radius = {
  /** 0 — sharp corners */
  none: 0,
  /** 2 — barely rounded */
  xs: 2,
  /** 4 — subtle rounding (input underlines, thin chips) */
  sm: 4,
  /** 8 — buttons, small cards */
  md: 8,
  /** 12 — standard cards, modals */
  lg: 12,
  /** 16 — large cards, bottom sheets */
  xl: 16,
  /** 20 — hero cards, featured banners */
  '2xl': 20,
  /** 24 — extra large panels */
  '3xl': 24,
  /** 32 — very rounded containers */
  '4xl': 32,
  /** 9999 — pill badges, tags, full circles */
  full: 9999,
} as const;

// ─── Semantic Radius Aliases ──────────────────────────────────────────────────
export const ComponentRadius = {
  /** PAY NOW button, primary CTA */
  button: Radius.md,           // 8
  /** Small action button */
  buttonSm: Radius.sm,         // 4
  /** Pill-style badge (ACTIVE, status) */
  badge: Radius.full,          // 9999
  /** Standard content card */
  card: Radius.lg,             // 12
  /** Featured / hero card */
  cardFeatured: Radius.xl,     // 16
  /** Text input field */
  input: Radius.md,            // 8
  /** Bottom sheet top corners */
  bottomSheet: Radius.xl,      // 16
  /** Modal dialog */
  modal: Radius.xl,            // 16
  /** Avatar image */
  avatar: Radius.full,         // 9999
  /** Icon container box */
  iconBox: Radius.md,          // 8
  /** Chip / tag */
  chip: Radius.full,           // 9999
  /** Tooltip */
  tooltip: Radius.md,          // 8
  /** Tab indicator underline */
  tabIndicator: Radius.full,   // 9999
  /** Rate chart dot/point */
  chartDot: Radius.full,       // 9999
  /** Progress bar */
  progressBar: Radius.full,    // 9999
  /** Navigation drawer */
  drawer: Radius.none,         // 0 (full edge)
} as const;

export type RadiusToken = typeof Radius;
export type ComponentRadiusToken = typeof ComponentRadius;
