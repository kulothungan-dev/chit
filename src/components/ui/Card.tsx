/**
 * AGS Thangamaligai — Component: Card
 *
 * Base surface container for all content cards.
 * Variants: default (white), dark, gold-tinted
 * Optionally pressable with ripple/opacity feedback.
 */

import React, { memo } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  Platform,
} from 'react-native';
import {
  Colors,
  Radius,
  Spacing,
  Shadows,
  ComponentShadows,
} from '../../constants';
import { useTheme } from '../../hooks/useTheme';

// ─── Types ─────────────────────────────────────────────────────────────────────

export type CardVariant = 'default' | 'dark' | 'gold' | 'flat';

export interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  /** Enables press interaction — renders TouchableOpacity */
  onPress?: () => void;
  /** Pad all sides with default card padding (16px) */
  padded?: boolean;
  /** Custom padding override */
  padding?: number;
  /** Border radius override — defaults to ComponentRadius.card (12) */
  borderRadius?: number;
  /** Show a subtle border stroke */
  bordered?: boolean;
  /** Show card drop shadow */
  elevated?: boolean;
  /** Override container style */
  style?: ViewStyle;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const Card = memo<CardProps>(({
  children,
  variant = 'default',
  onPress,
  padded = true,
  padding,
  borderRadius = Radius.lg,
  bordered = false,
  elevated = true,
  style,
  accessibilityLabel,
  accessibilityHint,
}) => {
  const { colors } = useTheme();

  const variantConf = {
    default: {
      bg: colors.background.card,
      border: colors.border.muted,
    },
    dark: {
      bg: colors.background.elevated,
      border: colors.border.dark,
    },
    gold: {
      bg: colors.gold.goldSurface,
      border: colors.gold.goldBorder,
    },
    flat: {
      bg: colors.background.muted,
      border: colors.border.default,
    },
  }[variant];

  const resolvedPadding = padding ?? (padded ? Spacing[4] : 0);

  const shadowStyle = elevated
    ? variant === 'gold'
      ? ComponentShadows.goldCard
      : Shadows.sm
    : Shadows.none;

  const containerStyle: ViewStyle[] = [
    styles.base,
    {
      backgroundColor: variantConf.bg,
      borderRadius,
      padding: resolvedPadding,
      borderWidth: bordered ? 1 : 0,
      borderColor: bordered ? variantConf.border : 'transparent',
    },
    shadowStyle as ViewStyle,
    style ?? {},
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.88}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityRole="button"
        style={containerStyle}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View
      style={containerStyle}
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
    >
      {children}
    </View>
  );
});

Card.displayName = 'Card';

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  base: {
    overflow: Platform.OS === 'android' ? 'hidden' : 'visible',
  },
});

export default Card;
