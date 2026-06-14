/**
 * AGS Thangamaligai — Component: Avatar
 *
 * Displays a user profile image with:
 * - Fallback to initials monogram when no image URI
 * - 5 size presets from the design system
 * - Optional edit badge (camera icon) for profile editing
 * - Branded border option
 */

import React, { memo, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import {
  Colors,
  FontFamily,
  FontWeight,
  Layout,
  Radius,
} from '../../constants';

// ─── Types ─────────────────────────────────────────────────────────────────────

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface AvatarProps {
  /** Remote image URL. When null/undefined, shows initials fallback. */
  uri?: string | null;
  /** Full name — used to generate initials (e.g. "John Doe" → "JD") */
  name?: string;
  size?: AvatarSize;
  /** Renders a camera icon badge — used on profile edit screen */
  showEditBadge?: boolean;
  onEditPress?: () => void;
  /** Adds a brand-colored ring border */
  bordered?: boolean;
  /** Override container style */
  style?: ViewStyle;
  accessibilityLabel?: string;
}

// ─── Size Config ──────────────────────────────────────────────────────────────

const SIZE_CONFIG: Record<
  AvatarSize,
  { size: number; fontSize: number; badgeSize: number; badgeIconSize: number; borderWidth: number }
> = {
  xs: { size: Layout.avatarXs, fontSize: 10, badgeSize: 14, badgeIconSize: 8, borderWidth: 1.5 },
  sm: { size: Layout.avatarSm, fontSize: 13, badgeSize: 18, badgeIconSize: 10, borderWidth: 2 },
  md: { size: Layout.avatarMd, fontSize: 16, badgeSize: 22, badgeIconSize: 12, borderWidth: 2 },
  lg: { size: Layout.avatarLg, fontSize: 24, badgeSize: 28, badgeIconSize: 14, borderWidth: 2.5 },
  xl: { size: Layout.avatarXl, fontSize: 32, badgeSize: 34, badgeIconSize: 18, borderWidth: 3 },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getInitials(name?: string): string {
  if (!name?.trim()) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

/** Deterministic background color from name — cycles through a palette */
const INITIALS_COLORS = [
  '#8B0000', // deep red
  '#C9920A', // gold
  '#1B5E20', // deep green
  '#0D47A1', // deep blue
  '#4A148C', // deep purple
  '#E65100', // deep orange
];

function getInitialsColor(name?: string): string {
  if (!name) return INITIALS_COLORS[0];
  const index = name.charCodeAt(0) % INITIALS_COLORS.length;
  return INITIALS_COLORS[index];
}

// ─── Component ────────────────────────────────────────────────────────────────

export const Avatar = memo<AvatarProps>(({
  uri,
  name,
  size = 'md',
  showEditBadge = false,
  onEditPress,
  bordered = false,
  style,
  accessibilityLabel,
}) => {
  const conf = SIZE_CONFIG[size];
  const [imageError, setImageError] = useState(false);
  const showImage = !!uri && !imageError;
  const initials = getInitials(name);
  const initialsColor = getInitialsColor(name);

  const containerSize = conf.size;
  const borderRadius = containerSize / 2; // always circular

  const badgeOffset = -(conf.badgeSize * 0.15); // slight overlap inward

  return (
    <View
      style={[
        styles.wrapper,
        {
          width: containerSize,
          height: containerSize,
        },
        style,
      ]}
      accessibilityLabel={accessibilityLabel ?? `Avatar for ${name ?? 'user'}`}
      accessibilityRole="image"
    >
      {/* ── Image or Initials ── */}
      <View
        style={[
          styles.avatar,
          {
            width: containerSize,
            height: containerSize,
            borderRadius,
            backgroundColor: showImage ? Colors.neutral.gray200 : initialsColor,
            borderWidth: bordered ? conf.borderWidth : 0,
            borderColor: bordered ? Colors.brand.primary : 'transparent',
          },
        ]}
      >
        {showImage ? (
          <Image
            source={{ uri }}
            style={[styles.image, { borderRadius }]}
            onError={() => setImageError(true)}
            accessibilityIgnoresInvertColors
          />
        ) : (
          <Text style={[styles.initials, { fontSize: conf.fontSize }]}>
            {initials}
          </Text>
        )}
      </View>

      {/* ── Edit Badge ── */}
      {showEditBadge && (
        <TouchableOpacity
          onPress={onEditPress}
          style={[
            styles.editBadge,
            {
              width: conf.badgeSize,
              height: conf.badgeSize,
              borderRadius: conf.badgeSize / 2,
              bottom: badgeOffset,
              right: badgeOffset,
            },
          ]}
          accessibilityLabel="Change profile picture"
          accessibilityRole="button"
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <MaterialIcons
            name="camera-alt"
            size={conf.badgeIconSize}
            color={Colors.neutral.white}
          />
        </TouchableOpacity>
      )}
    </View>
  );
});

Avatar.displayName = 'Avatar';

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  initials: {
    fontFamily: FontFamily.bold,
    fontWeight: FontWeight.bold,
    color: Colors.neutral.white,
    textAlign: 'center',
  },
  editBadge: {
    position: 'absolute',
    backgroundColor: Colors.brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.neutral.white,
    zIndex: 1,
  },
});

export default Avatar;
