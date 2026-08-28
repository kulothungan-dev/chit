/**
 * AGS Thangamaligai — Component: NotificationHeaderButton
 *
 * A reusable, production-ready header button displaying a bell icon
 * and a live unread badge counter.
 *
 * Tapping it automatically navigates to the `/(app)/notifications` view page.
 * Can be embedded in AppHeader or standard screen navigation headers.
 */

import React from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter } from 'expo-router';
import { useNotificationStore } from '@/stores/notificationStore';
import { useTheme } from '@/hooks/useTheme';
import { Colors, FontFamily } from '@/constants';

export interface NotificationHeaderButtonProps {
  /** Optional custom unread count override (defaults to unread count from notificationStore) */
  unreadCount?: number;
  /** Custom press handler — defaults to navigating to /(app)/notifications */
  onPress?: () => void;
  /** Icon color (defaults to header/theme text color) */
  iconColor?: string;
  /** Custom badge background color */
  badgeColor?: string;
  /** Custom badge text color */
  badgeTextColor?: string;
  /** Bell icon size (defaults to 24) */
  size?: number;
  /** Optional container style */
  style?: ViewStyle;
}

export const NotificationHeaderButton: React.FC<NotificationHeaderButtonProps> = ({
  unreadCount: countOverride,
  onPress,
  iconColor,
  badgeColor,
  badgeTextColor,
  size = 24,
  style,
}) => {
  const router = useRouter();
  const { colors } = useTheme();
  const storeUnreadCount = useNotificationStore((s) => s.unreadCount());

  const count = countOverride ?? storeUnreadCount;
  const clampedCount = Math.min(count, 99);

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push('/(app)/notifications' as never);
    }
  };

  const finalIconColor = iconColor || colors.text.primary;
  const finalBadgeBg = badgeColor || colors.brand.primary;
  const finalBadgeText = badgeTextColor || Colors.neutral.white;

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={[styles.container, style]}
      accessibilityLabel={`Notifications${clampedCount > 0 ? `, ${clampedCount} unread` : ''}`}
      accessibilityRole="button"
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      activeOpacity={0.7}
    >
      <MaterialIcons
        name="notifications-none"
        size={size}
        color={finalIconColor}
      />
      {clampedCount > 0 && (
        <View style={[styles.badge, { backgroundColor: finalBadgeBg }]}>
          <Text style={[styles.badgeText, { color: finalBadgeText }]}>
            {clampedCount > 9 ? '9+' : clampedCount}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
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
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  badgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 9,
    fontWeight: 'bold',
    lineHeight: 12,
  },
});

export default NotificationHeaderButton;
