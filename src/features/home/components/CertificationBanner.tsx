/**
 * AGS Thangamaligai — Home Component: CertificationBanner
 *
 * "100% Certified Jewellery" promotional strip at the bottom
 * of the Home screen with a BIS/Bureau verification badge and
 * a floating '+' action button.
 */

import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import {
  Colors,
  FontFamily,
  FontSize,
  FontWeight,
  Radius,
  Spacing,
} from '../../../constants';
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
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <View style={styles.container}>
      {/* Left: Verification icon box */}
      <View style={styles.iconBox}>
        <MaterialCommunityIcons
          name="certificate"
          size={28}
          color={colors.gold?.gold || Colors.gold.gold}
        />
      </View>

    {/* Center: Text */}
    <View style={styles.textBlock}>
      <Text style={styles.title} numberOfLines={1}>
        {data.title}
      </Text>
      <Text style={styles.description} numberOfLines={2}>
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
  </View>
);
});

CertificationBanner.displayName = 'CertificationBanner';

// ─── Styles ───────────────────────────────────────────────────────────────────

const getStyles = (colors: any) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: Radius.lg,
    padding: Spacing[3],
    gap: Spacing[3],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.gold?.goldBorder || Colors.gold.goldBorder,
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    backgroundColor: colors.gold?.goldSurface || Colors.gold.goldSurface,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  textBlock: {
    flex: 1,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
    marginBottom: 3,
  },
  description: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: colors.text.secondary,
    lineHeight: 16,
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
