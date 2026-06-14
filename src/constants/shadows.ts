/**
 * AGS Thangamaligai — Design Token: Shadows
 *
 * React Native shadow tokens (iOS shadowXxx + Android elevation).
 * Each token exports a ready-to-spread style object.
 *
 * Usage: <View style={[styles.card, Shadows.card]} />
 */

import { Platform } from 'react-native';

type ShadowStyle = {
  // iOS
  shadowColor: string;
  shadowOffset: { width: number; height: number };
  shadowOpacity: number;
  shadowRadius: number;
  // Android
  elevation: number;
};

const makeShadow = (
  color: string,
  offsetY: number,
  opacity: number,
  radius: number,
  elevation: number,
): ShadowStyle => ({
  shadowColor: color,
  shadowOffset: { width: 0, height: offsetY },
  shadowOpacity: opacity,
  shadowRadius: radius,
  elevation,
});

// ─── Shadow Scale ─────────────────────────────────────────────────────────────
export const Shadows = {
  /** No shadow — flat surfaces */
  none: makeShadow('#000000', 0, 0, 0, 0),

  /** Hairline — subtle card lift on white backgrounds */
  xs: makeShadow('#000000', 1, 0.04, 2, 1),

  /** Soft — default card shadow */
  sm: makeShadow('#000000', 2, 0.06, 4, 2),

  /** Medium — elevated cards, dropdowns */
  md: makeShadow('#000000', 4, 0.08, 8, 4),

  /** Large — modals, bottom sheets */
  lg: makeShadow('#000000', 8, 0.10, 16, 8),

  /** Extra large — dialogs */
  xl: makeShadow('#000000', 12, 0.12, 24, 12),

  /** Full-screen overlay panels */
  '2xl': makeShadow('#000000', 20, 0.16, 32, 20),
} as const;

// ─── Semantic Shadow Aliases ──────────────────────────────────────────────────
export const ComponentShadows = {
  /** Standard content card */
  card: Shadows.sm,

  /** Featured / hero card (gold, jewellery banner) */
  cardFeatured: Shadows.md,

  /** PAY NOW / primary action button */
  button: Shadows.sm,

  /** Floating action button (+) */
  fab: Shadows.lg,

  /** Bottom tab bar */
  tabBar: makeShadow('#000000', -2, 0.10, 8, 8),

  /** App header bar */
  header: makeShadow('#000000', 2, 0.08, 4, 4),

  /** Bottom sheet */
  bottomSheet: Shadows.xl,

  /** Dropdown / popover */
  dropdown: Shadows.lg,

  /** Modal dialog */
  modal: Shadows['2xl'],

  /** Rate chart tooltip */
  tooltip: Shadows.md,

  /** Gold-tinted card (special premium feel) */
  goldCard: {
    ...Platform.select({
      ios: {
        shadowColor: '#C9920A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.20,
        shadowRadius: 8,
      },
      android: {},
    }),
    elevation: 4,
  },

  /** Brand-tinted button shadow */
  brandButton: {
    ...Platform.select({
      ios: {
        shadowColor: '#C0001E',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.30,
        shadowRadius: 8,
      },
      android: {},
    }),
    elevation: 6,
  },
} as const;

export type ShadowToken = typeof Shadows;
export type ComponentShadowToken = typeof ComponentShadows;
