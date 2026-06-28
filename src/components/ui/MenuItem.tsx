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
import { useTheme } from '../../hooks/useTheme';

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
  /** Override the subtitle text color (e.g. for action-state prompts) */
  subtitleColor?: string;
  /** Custom action callback when clicking specifically on the subtitle */
  onSubtitlePress?: () => void;
}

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
  subtitleColor,
  onSubtitlePress,
}) => {
  const { colors, isDark } = useTheme();

  const conf = {
    default: {
      bg: 'transparent',
      bgPressed: colors.background.muted,
      labelColor: colors.text.primary,
      subtitleColor: colors.text.secondary,
      iconColor: colors.brand.primary,
      chevronColor: colors.text.muted,
    },
    active: {
      bg: colors.brand.primary,
      bgPressed: colors.brand.primaryDeep,
      labelColor: '#FFFFFF',
      subtitleColor: 'rgba(255,255,255,0.75)',
      iconColor: '#FFFFFF',
      chevronColor: 'rgba(255,255,255,0.60)',
    },
    destructive: {
      bg: 'transparent',
      bgPressed: 'rgba(244, 67, 54, 0.08)',
      labelColor: colors.semantic.error,
      subtitleColor: colors.semantic.error,
      iconColor: colors.semantic.error,
      chevronColor: colors.semantic.error,
    },
    drawer: {
      bg: 'transparent',
      bgPressed: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
      labelColor: colors.text.primary,
      subtitleColor: colors.text.muted,
      iconColor: colors.brand.primary,
      chevronColor: colors.text.muted,
    },
  }[variant];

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
            onSubtitlePress ? (
              <TouchableOpacity
                onPress={onSubtitlePress}
                activeOpacity={0.6}
                style={{ alignSelf: 'flex-start' }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text
                  style={[styles.subtitle, { color: subtitleColor ?? conf.subtitleColor }]}
                  numberOfLines={1}
                >
                  {subtitle}
                </Text>
              </TouchableOpacity>
            ) : (
              <Text
                style={[styles.subtitle, { color: subtitleColor ?? conf.subtitleColor }]}
                numberOfLines={1}
              >
                {subtitle}
              </Text>
            )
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

      {showDivider && <View style={[styles.divider, { backgroundColor: colors.border.muted }]} />}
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
