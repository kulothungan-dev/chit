/**
 * AGS Thangamaligai — Component: ProfileCard
 *
 * A pressable profile summary view displaying:
 *  - User avatar (with initials fallback)
 *  - Full name + subtitle (phone / role / custom)
 *  - Optional badge (e.g. membership tier)
 *  - Animated press feedback + chevron
 *
 * Usage:
 *   <ProfileCard
 *     name={user.name}
 *     subtitle={user.phone}
 *     avatarUri={user.avatarUrl}
 *     badge="Gold Select"
 *     onPress={() => router.push('/profile')}
 *   />
 */

import React, { memo, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Animated,
  ViewStyle,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Avatar } from './Avatar';
import {
  Colors,
  FontFamily,
  FontSize,
  FontWeight,
  Spacing,
  Radius,
} from '../../constants';
import { useTheme } from '../../hooks/useTheme';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ProfileCardProps {
  /** Full name — also used for initials fallback */
  name?: string;
  /** Secondary line — phone, email, role, or any string */
  subtitle?: string;
  /** Remote avatar image URL */
  avatarUri?: string | null;
  /** Optional badge label (e.g. "Gold Select", "Admin") */
  badge?: string;
  /** Hide the trailing chevron arrow */
  hideChevron?: boolean;
  /** Called when the card is pressed */
  onPress?: () => void;
  /** Extra container style overrides */
  style?: ViewStyle;
  /** Accessibility label override */
  accessibilityLabel?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const ProfileCard = memo<ProfileCardProps>(({
  name,
  subtitle,
  avatarUri,
  badge,
  hideChevron = false,
  onPress,
  style,
  accessibilityLabel,
}) => {
  const { colors } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 30,
      bounciness: 0,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 4,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `Profile: ${name ?? 'User'}`}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Animated.View
        style={[
          styles.container,
          {
            backgroundColor: colors.background.card,
            borderColor: colors.border.muted,
          },
          { transform: [{ scale }] },
          style,
        ]}
      >
        {/* ── Avatar ── */}
        <Avatar
          uri={avatarUri}
          name={name}
          size="lg"
          bordered
        />

        {/* ── Text Block ── */}
        <View style={styles.textBlock}>
          <Text
            style={[styles.name, { color: colors.text.primary }]}
            numberOfLines={1}
          >
            {name ?? 'Guest User'}
          </Text>

          {subtitle ? (
            <Text
              style={[styles.subtitle, { color: colors.text.secondary }]}
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          ) : null}

          {badge ? (
            <View style={styles.badgeContainer}>
              <MaterialCommunityIcons
                name="crown"
                size={10}
                color={Colors.gold.gold}
                style={{ marginRight: 3 }}
              />
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          ) : null}
        </View>

        {/* ── Trailing Chevron ── */}
        {!hideChevron && onPress && (
          <MaterialCommunityIcons
            name="chevron-right"
            size={22}
            color={colors.text.muted}
          />
        )}
      </Animated.View>
    </Pressable>
  );
});

ProfileCard.displayName = 'ProfileCard';

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[3],
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: Spacing[3],
  },
  pressed: {
    opacity: 0.9,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 2,
    backgroundColor: Colors.gold.goldSurface,
    borderColor: Colors.gold.goldBorder,
    borderWidth: 1,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing[2],
    paddingVertical: 2,
  },
  badgeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    fontWeight: FontWeight.semiBold,
    color: Colors.gold.goldDark,
    letterSpacing: 0.3,
  },
});

export default ProfileCard;
