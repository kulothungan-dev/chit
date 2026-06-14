/**
 * AGS Thangamaligai — Component: MenuItem
 *
 * Reusable row component used in:
 *   - Side navigation drawer  (NavMenuItem)
 *   - Profile settings list   (ProfileMenuItem)
 *
 * Anatomy: [Icon] [Label + Optional Subtitle] [Right Element / Chevron]
 * Variants: default · active (crimson highlight) · destructive (red)
 */

import React, { memo } from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import {
  Colors,
  FontFamily,
  FontSize,
  FontWeight,
  Spacing,
  Layout,
  Radius,
} from '../../constants';

// ─── Types ─────────────────────────────────────────────────────────────────────

export type MenuItemVariant = 'default' | 'active' | 'destructive' | 'drawer';
export type IconLibrary = 'MI' | 'MCI';

export interface MenuItemIcon {
  /** Icon name from the selected library */
  name: string;
  /** 'MI' = MaterialIcons, 'MCI' = MaterialCommunityIcons */
  library?: IconLibrary;
  size?: number;
}

export interface MenuItemProps {
  /** Primary label */
  label: string;
  /** Optional secondary text below the label */
  subtitle?: string;
  /** Leading icon config */
  icon?: MenuItemIcon;
  onPress: () => void;
  variant?: MenuItemVariant;
  /** Show a right-side chevron arrow (default: true) */
  showChevron?: boolean;
  /** Replace chevron with a custom right element (e.g. Toggle, Badge) */
  rightElement?: React.ReactNode;
  /** Render a full-width bottom divider */
  showDivider?: boolean;
  /** Override container style */
  style?: ViewStyle;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  /** Prevent press (non-interactive row) */
  disabled?: boolean;
}

// ─── Variant Config ────────────────────────────────────────────────────────────

interface VariantStyle {
  bg: string;
  bgPressed: string;
  labelColor: string;
  subtitleColor: string;
  iconColor: string;
  chevronColor: string;
}

const VARIANT_CONFIG: Record<MenuItemVariant, VariantStyle> = {
  default: {
    bg: 'transparent',
    bgPressed: Colors.neutral.gray100,
    labelColor: Colors.text.primary,
    subtitleColor: Colors.text.secondary,
    iconColor: Colors.brand.primary,
    chevronColor: Colors.neutral.gray400,
  },
  active: {
    bg: Colors.brand.primary,
    bgPressed: Colors.brand.primaryDark,
    labelColor: Colors.neutral.white,
    subtitleColor: 'rgba(255,255,255,0.75)',
    iconColor: Colors.neutral.white,
    chevronColor: 'rgba(255,255,255,0.60)',
  },
  destructive: {
    bg: 'transparent',
    bgPressed: Colors.semantic.errorSurface,
    labelColor: Colors.semantic.error,
    subtitleColor: Colors.semantic.error,
    iconColor: Colors.semantic.error,
    chevronColor: Colors.semantic.error,
  },
  drawer: {
    bg: 'transparent',
    bgPressed: 'rgba(255, 255, 255, 0.05)',
    labelColor: Colors.neutral.white,
    subtitleColor: Colors.text.muted,
    iconColor: Colors.brand.primary,
    chevronColor: Colors.text.muted,
  },
};

// ─── Icon Renderer ────────────────────────────────────────────────────────────

function renderIcon(
  icon: MenuItemIcon,
  color: string,
): React.ReactNode {
  const size = icon.size ?? Layout.iconMd;
  if (icon.library === 'MCI') {
    return (
      <MaterialCommunityIcons
        name={icon.name as any}
        size={size}
        color={color}
      />
    );
  }
  return (
    <MaterialIcons
      name={icon.name as any}
      size={size}
      color={color}
    />
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export const MenuItem = memo<MenuItemProps>(({
  label,
  subtitle,
  icon,
  onPress,
  variant = 'default',
  showChevron = true,
  rightElement,
  showDivider = false,
  style,
  accessibilityLabel,
  accessibilityHint,
  disabled = false,
}) => {
  const conf = VARIANT_CONFIG[variant];

  return (
    <>
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.75}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint}
        accessibilityRole="menuitem"
        accessibilityState={{ disabled }}
        style={[
          styles.row,
          { backgroundColor: conf.bg },
          variant === 'active' && styles.activeRow,
          disabled && styles.disabled,
          style,
        ]}
      >
        {/* ── Leading Icon ── */}
        {icon ? (
          <View style={styles.iconContainer}>
            {renderIcon(icon, conf.iconColor)}
          </View>
        ) : null}

        {/* ── Label Block ── */}
        <View style={styles.labelBlock}>
          <Text
            style={[styles.label, { color: conf.labelColor }]}
            numberOfLines={1}
          >
            {label}
          </Text>
          {subtitle ? (
            <Text
              style={[styles.subtitle, { color: conf.subtitleColor }]}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>

        {/* ── Right Slot ── */}
        <View style={styles.rightSlot}>
          {rightElement ?? (
            showChevron ? (
              <MaterialIcons
                name="chevron-right"
                size={Layout.iconLg}
                color={conf.chevronColor}
              />
            ) : null
          )}
        </View>
      </TouchableOpacity>

      {showDivider && <View style={styles.divider} />}
    </>
  );
});

MenuItem.displayName = 'MenuItem';

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: Layout.listItemHeight,
    paddingHorizontal: Layout.listItemPaddingH,
    paddingVertical: Layout.listItemPaddingV,
  },
  activeRow: {
    borderRadius: Radius.md,
  },
  disabled: {
    opacity: 0.45,
  },
  iconContainer: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing[3],
  },
  labelBlock: {
    flex: 1,
    justifyContent: 'center',
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  rightSlot: {
    marginLeft: Spacing[2],
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border.muted,
    marginLeft: Layout.listItemPaddingH + 32 + Spacing[3], // aligns under label
  },
});

export default MenuItem;
