/**
 * AGS Thangamaligai — Component: AppHeader
 *
 * Top navigation bar used on all screens.
 * Supports brand, transparent, and white variants.
 * Handles: menu drawer, back navigation, notifications, custom right slot.
 */

import React, { memo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StatusBar,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Layout } from '../../constants';

// ─── Types ─────────────────────────────────────────────────────────────────────

export type AppHeaderVariant = 'brand' | 'white' | 'transparent';

export interface AppHeaderProps {
  /** Main title displayed in the header */
  title: string;
  /** Optional subtitle below title (e.g. "THANGAMALIGAI") */
  subtitle?: string;
  /** Header background variant */
  variant?: AppHeaderVariant;
  /** Show hamburger menu icon (left) */
  showMenu?: boolean;
  /** Show back arrow icon (left) — takes priority over showMenu */
  showBack?: boolean;
  /** Show notification bell icon (right) */
  showNotification?: boolean;
  /** Badge count on the notification bell */
  notificationCount?: number;
  /** Replaces the default right icon slot with a custom element */
  rightElement?: React.ReactNode;
  /** Called when the left menu/back icon is pressed */
  onMenuPress?: () => void;
  onBackPress?: () => void;
  onNotificationPress?: () => void;
  /** Override container style */
  style?: ViewStyle;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const HEADER_HEIGHT = Layout.headerHeight; // 56

const VARIANT_CONFIG: Record<
  AppHeaderVariant,
  { bg: string; titleColor: string; iconColor: string }
> = {
  brand: {
    bg: Colors.brand.primary,
    titleColor: Colors.neutral.white,
    iconColor: Colors.neutral.white,
  },
  white: {
    bg: Colors.neutral.white,
    titleColor: Colors.text.primary,
    iconColor: Colors.text.primary,
  },
  transparent: {
    bg: 'transparent',
    titleColor: Colors.neutral.white,
    iconColor: Colors.neutral.white,
  },
};

// ─── Component ────────────────────────────────────────────────────────────────

export const AppHeader = memo<AppHeaderProps>(({
  title,
  subtitle,
  variant = 'brand',
  showMenu = false,
  showBack = false,
  showNotification = false,
  notificationCount = 0,
  rightElement,
  onMenuPress,
  onBackPress,
  onNotificationPress,
  style,
}) => {
  const insets = useSafeAreaInsets();
  const config = VARIANT_CONFIG[variant];

  const paddingTop = Platform.OS === 'android'
    ? StatusBar.currentHeight ?? insets.top
    : insets.top;

  const hasLeftAction = showBack || showMenu;
  const hasRightAction = rightElement != null || showNotification;

  const clampedCount = Math.min(notificationCount, 99);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: config.bg, paddingTop },
        style,
      ]}
      accessibilityRole="header"
    >
      <View style={styles.inner}>

        {/* ── Left Slot ── */}
        <View style={styles.slot}>
          {showBack ? (
            <TouchableOpacity
              onPress={onBackPress}
              style={styles.iconButton}
              accessibilityLabel="Go back"
              accessibilityRole="button"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <MaterialIcons
                name="arrow-back"
                size={Layout.iconLg}
                color={config.iconColor}
              />
            </TouchableOpacity>
          ) : showMenu ? (
            <TouchableOpacity
              onPress={onMenuPress}
              style={styles.iconButton}
              accessibilityLabel="Open menu"
              accessibilityRole="button"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <MaterialIcons
                name="menu"
                size={Layout.iconLg}
                color={config.iconColor}
              />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* ── Center: Title ── */}
        <View style={[styles.titleContainer, !hasLeftAction && styles.titleFull]}>
          <Text
            style={[styles.title, { color: config.titleColor }]}
            numberOfLines={1}
            accessibilityRole="text"
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[styles.subtitle, { color: config.titleColor }]}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>

        {/* ── Right Slot ── */}
        <View style={[styles.slot, styles.slotRight]}>
          {rightElement ?? (
            showNotification ? (
              <TouchableOpacity
                onPress={onNotificationPress}
                style={styles.iconButton}
                accessibilityLabel={`Notifications${clampedCount > 0 ? `, ${clampedCount} unread` : ''}`}
                accessibilityRole="button"
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <MaterialIcons
                  name="notifications-none"
                  size={Layout.iconLg}
                  color={config.iconColor}
                />
                {clampedCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {clampedCount > 9 ? '9+' : clampedCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ) : null
          )}
        </View>

      </View>
    </View>
  );
});

AppHeader.displayName = 'AppHeader';

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 4,
    zIndex: 10,
  },
  inner: {
    height: HEADER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Layout.headerPaddingH,
  },
  slot: {
    width: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  slotRight: {
    alignItems: 'flex-end',
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing[2],
  },
  titleFull: {
    alignItems: 'flex-start',
    paddingHorizontal: 0,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.3,
  },
  subtitle: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    letterSpacing: 1.2,
    opacity: 0.85,
    marginTop: 1,
  },
  iconButton: {
    position: 'relative',
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
  },
  badge: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.neutral.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: Colors.brand.primary,
  },
  badgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 9,
    fontWeight: FontWeight.bold,
    color: Colors.brand.primary,
    lineHeight: 12,
  },
});

export default AppHeader;
