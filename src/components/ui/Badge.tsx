/**
 * AGS Thangamaligai — Component: Badge
 *
 * Micro feedback label for status (e.g. ACTIVE, COMPLETED, OVERDUE).
 */

import React, { memo } from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Colors, FontFamily, FontSize, FontWeight, Radius, Spacing } from '../../constants';

// ─── Types ─────────────────────────────────────────────────────────────────────

export type BadgeVariant = 'primary' | 'success' | 'warning' | 'error' | 'info';

export interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

// ─── Variant Config ────────────────────────────────────────────────────────────

const VARIANT_CONFIG: Record<
  BadgeVariant,
  { bg: string; text: string }
> = {
  primary: {
    bg: Colors.brand.primaryAlpha12,
    text: Colors.brand.primary,
  },
  success: {
    bg: Colors.semantic.successSurface,
    text: Colors.semantic.success,
  },
  warning: {
    bg: Colors.semantic.warningSurface,
    text: Colors.semantic.warning,
  },
  error: {
    bg: Colors.semantic.errorSurface,
    text: Colors.semantic.error,
  },
  info: {
    bg: Colors.brand.primaryAlpha12, // fallback or similar
    text: Colors.brand.primary,
  },
};

// ─── Component ────────────────────────────────────────────────────────────────

export const Badge = memo<BadgeProps>(({
  label,
  variant = 'primary',
  style,
  textStyle,
}) => {
  const conf = VARIANT_CONFIG[variant];

  return (
    <View style={[styles.badge, { backgroundColor: conf.bg }, style]}>
      <Text style={[styles.text, { color: conf.text }, textStyle]}>
        {label.toUpperCase()}
      </Text>
    </View>
  );
});

Badge.displayName = 'Badge';

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing[2],
    paddingVertical: Spacing[1],
    borderRadius: Radius.xs,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.5,
  },
});

export default Badge;
