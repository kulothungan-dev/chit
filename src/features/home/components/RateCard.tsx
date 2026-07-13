/**
 * AGS Thangamaligai — Home Component: RateCard
 *
 * Displays the current gold or silver rate per gram.
 * Two of these sit side-by-side in a row on the Home screen.
 */

import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Colors, FontFamily, FontSize, FontWeight, Radius, Spacing } from '../../../constants';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';
import type { MetalRate } from '../types/home.types';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface RateCardProps {
  data: MetalRate;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const METAL_CONFIG = {
  GOLD: {
    iconName: 'gold' as const,
    iconColor: '#C9920A',
    iconBg: '#FEF3C7',
    accentColor: '#C9920A',
  },
  SILVER: {
    iconName: 'circle-multiple-outline' as const,
    iconColor: '#8A8A8A',
    iconBg: '#F0F0F0',
    accentColor: '#8A8A8A',
  },
} as const;

function formatRate(rate: number): string {
  return `₹${rate.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const RateCard = memo<RateCardProps>(({ data }) => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const styles = getStyles(colors);
  const conf = METAL_CONFIG[data.metal];
  const label = data.metal === 'GOLD' ? t('goldRate') : t('silverRate');

  return (
    <View style={styles.card}>
      {/* Icon */}
      <View style={[styles.iconWrap, { backgroundColor: conf.iconBg }]}>
        <MaterialCommunityIcons
          name={conf.iconName}
          size={22}
          color={conf.iconColor}
        />
      </View>

      {/* Label */}
      <Text style={[styles.label, { color: conf.accentColor }]}>
        {label}
      </Text>

      {/* Rate Value */}
      <Text style={styles.rate} numberOfLines={1} adjustsFontSizeToFit>
        {formatRate(data.ratePerGram)}
      </Text>

      {/* Unit */}
      <Text style={styles.unit}>{data.unit}</Text>
    </View>
  );
});

RateCard.displayName = 'RateCard';

// ─── Styles ───────────────────────────────────────────────────────────────────

const getStyles = (colors: any) => StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.background.card,
    borderRadius: Radius.lg,
    padding: Spacing[3],
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[1],
  },
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semiBold,
    letterSpacing: 0.8,
    marginBottom: Spacing[1],
  },
  rate: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
    letterSpacing: -0.5,
  },
  unit: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: colors.text.secondary,
    marginTop: 2,
  },
});

export default RateCard;
