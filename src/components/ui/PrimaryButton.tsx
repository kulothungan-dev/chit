/**
 * AGS Thangamaligai — Component: PrimaryButton
 *
 * Handles all tappable actions across the app.
 * Variants: primary, secondary, outline, ghost, danger
 * Sizes: lg, md, sm, xs
 * States: default, loading, disabled
 */

import React, { memo } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import {
  Colors,
  FontFamily,
  FontSize,
  FontWeight,
  Spacing,
  Layout,
  Radius,
  ComponentShadows,
} from '../../constants';

// ─── Types ─────────────────────────────────────────────────────────────────────

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'lg' | 'md' | 'sm' | 'xs';

export interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** MaterialIcons icon name — displayed before label */
  leftIcon?: string;
  /** MaterialIcons icon name — displayed after label */
  rightIcon?: string;
  loading?: boolean;
  disabled?: boolean;
  /** Stretch to full container width */
  fullWidth?: boolean;
  /** Override outer container style */
  style?: ViewStyle;
  /** Override label style */
  labelStyle?: TextStyle;
  accessibilityLabel?: string;
}

// ─── Config Maps ──────────────────────────────────────────────────────────────

const SIZE_CONFIG: Record<
  ButtonSize,
  { height: number; fontSize: number; iconSize: number; paddingH: number; borderRadius: number }
> = {
  lg: { height: Layout.buttonHeightLg, fontSize: FontSize.md, iconSize: 18, paddingH: Spacing[6], borderRadius: Radius.md },
  md: { height: Layout.buttonHeightMd, fontSize: FontSize.sm, iconSize: 16, paddingH: Spacing[5], borderRadius: Radius.md },
  sm: { height: Layout.buttonHeightSm, fontSize: FontSize.sm, iconSize: 14, paddingH: Spacing[4], borderRadius: Radius.sm },
  xs: { height: Layout.buttonHeightXs, fontSize: FontSize.xs, iconSize: 12, paddingH: Spacing[3], borderRadius: Radius.sm },
};

const VARIANT_CONFIG: Record<
  ButtonVariant,
  { bg: string; bgPressed: string; bgDisabled: string; label: string; labelDisabled: string; border?: string }
> = {
  primary: {
    bg: Colors.brand.primary,
    bgPressed: Colors.brand.primaryDark,
    bgDisabled: Colors.neutral.gray300,
    label: Colors.neutral.white,
    labelDisabled: Colors.neutral.gray500,
  },
  secondary: {
    bg: Colors.brand.primaryAlpha12,
    bgPressed: Colors.brand.primaryAlpha24,
    bgDisabled: Colors.neutral.gray100,
    label: Colors.brand.primary,
    labelDisabled: Colors.neutral.gray400,
  },
  outline: {
    bg: 'transparent',
    bgPressed: Colors.brand.primaryAlpha12,
    bgDisabled: 'transparent',
    label: Colors.brand.primary,
    labelDisabled: Colors.neutral.gray400,
    border: Colors.brand.primary,
  },
  ghost: {
    bg: 'transparent',
    bgPressed: Colors.neutral.gray100,
    bgDisabled: 'transparent',
    label: Colors.text.primary,
    labelDisabled: Colors.neutral.gray400,
  },
  danger: {
    bg: Colors.semantic.error,
    bgPressed: Colors.semantic.errorLight,
    bgDisabled: Colors.neutral.gray300,
    label: Colors.neutral.white,
    labelDisabled: Colors.neutral.gray500,
  },
};

// ─── Component ────────────────────────────────────────────────────────────────

export const PrimaryButton = memo<PrimaryButtonProps>(({
  label,
  onPress,
  variant = 'primary',
  size = 'lg',
  leftIcon,
  rightIcon,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  labelStyle,
  accessibilityLabel,
}) => {
  const isDisabled = disabled || loading;
  const sizeConf = SIZE_CONFIG[size];
  const variantConf = VARIANT_CONFIG[variant];

  const bg = isDisabled ? variantConf.bgDisabled : variantConf.bg;
  const labelColor = isDisabled ? variantConf.labelDisabled : variantConf.label;
  const hasShadow = variant === 'primary' && !isDisabled;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.78}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[
        styles.base,
        {
          height: sizeConf.height,
          backgroundColor: bg,
          borderRadius: sizeConf.borderRadius,
          paddingHorizontal: sizeConf.paddingH,
          borderWidth: variantConf.border ? 1.5 : 0,
          borderColor: variantConf.border ?? 'transparent',
          opacity: isDisabled && !loading ? 0.55 : 1,
          alignSelf: fullWidth ? 'stretch' : 'auto',
        },
        hasShadow && ComponentShadows.brandButton,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={labelColor}
          size={size === 'xs' ? 'small' : 'small'}
        />
      ) : (
        <View style={styles.content}>
          {leftIcon ? (
            <MaterialIcons
              name={leftIcon as any}
              size={sizeConf.iconSize}
              color={labelColor}
              style={styles.leftIcon}
            />
          ) : null}

          <Text
            style={[
              styles.label,
              {
                fontSize: sizeConf.fontSize,
                color: labelColor,
                fontFamily: size === 'xs' ? FontFamily.medium : FontFamily.bold,
                fontWeight: size === 'xs' ? FontWeight.medium : FontWeight.bold,
              },
              labelStyle,
            ]}
            numberOfLines={1}
          >
            {label}
          </Text>

          {rightIcon ? (
            <MaterialIcons
              name={rightIcon as any}
              size={sizeConf.iconSize}
              color={labelColor}
              style={styles.rightIcon}
            />
          ) : null}
        </View>
      )}
    </TouchableOpacity>
  );
});

PrimaryButton.displayName = 'PrimaryButton';

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    letterSpacing: 0.8,
    textAlign: 'center',
  },
  leftIcon: {
    marginRight: Spacing[1],
  },
  rightIcon: {
    marginLeft: Spacing[1],
  },
});

export default PrimaryButton;
