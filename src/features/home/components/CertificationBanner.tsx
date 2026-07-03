/**
 * AGS Thangamaligai — Home Component: CertificationBanner
 *
 * "100% Certified Jewellery" promotional strip at the bottom
 * of the Home screen with a custom BIS Hallmarked badge and
 * optional action button.
 */

import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Card, BISBadge } from '@/components/ui';
import {
  Colors,
  FontFamily,
  Radius,
  Spacing,
} from '@/constants';
import { useTheme } from '@/hooks/useTheme';
import type { CertificationInfo } from '../types/home.types';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface CertificationBannerProps {
  data: CertificationInfo;
  onAddPress?: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const CertificationBanner = memo<CertificationBannerProps>(({
  data,
  onAddPress,
}) => {
  const { colors, isDark } = useTheme();
  const styles = getStyles(colors, isDark);

  return (
    <Card
      variant="flat"
      bordered
      padded={false}
      elevated={false}
      style={styles.container}
    >
      {/* Left: Reusable BIS Hallmarked badge */}
      <BISBadge logoSize={38} />

      {/* Center: Text Block */}
      <View style={styles.textBlock}>
        <Text style={styles.title} numberOfLines={1}>
          {data.title}
        </Text>
        <Text style={styles.description}>
          {data.description}
        </Text>
      </View>

      {/* Right: Add (+) FAB */}
      {onAddPress && (
        <TouchableOpacity
          onPress={onAddPress}
          style={styles.fab}
          accessibilityLabel="Add jewellery"
          accessibilityRole="button"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <MaterialIcons name="add" size={22} color={Colors.neutral.white} />
        </TouchableOpacity>
      )}
    </Card>
  );
});

CertificationBanner.displayName = 'CertificationBanner';

// ─── Styles ───────────────────────────────────────────────────────────────────

const getStyles = (colors: any, isDark: boolean) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDark ? '#2D2D2D' : '#E5E5E5',
    padding: Spacing[4],
    gap: Spacing[4],
  },
  textBlock: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: colors.text.primary,
  },
  description: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: colors.text.secondary,
    lineHeight: 17,
  },
  fab: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    shadowColor: colors.brand.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 5,
  },
});

export default CertificationBanner;
