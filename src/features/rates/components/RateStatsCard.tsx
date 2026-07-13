/**
 * AGS Thangamaligai — Component: RateStatsCard
 *
 * Displays key historical indicators (High, Low, Open, Period Change)
 * for the filtered duration.
 */

import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Card } from '@/components/ui';
import { Colors, FontFamily, FontSize, FontWeight, Radius, Spacing } from '@/constants';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';
import { RateTrend } from '@/types';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface RateStatsCardProps {
  high: number;
  low: number;
  open: number;
  change: number;
  changePercent: number;
  trend: RateTrend;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const RateStatsCard = memo<RateStatsCardProps>((({
  high,
  low,
  open,
  change,
  changePercent,
  trend,
}) => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const styles = getStyles(colors);
  const isUp = trend === RateTrend.UP;
  const isDown = trend === RateTrend.DOWN;

  const trendColor = isUp
    ? colors.text.positive
    : isDown
    ? colors.text.negative
    : colors.text.muted;

  const trendIcon = isUp
    ? 'trending-up'
    : isDown
    ? 'trending-down'
    : 'trending-neutral';

  const sign = isUp ? '+' : '';

  return (
    <Card variant="default" style={styles.card}>
      <Text style={styles.cardTitle}>{t('periodStatistics')}</Text>

      {/* Grid wrapper */}
      <View style={styles.grid}>
        {/* Row 1: High & Low */}
        <View style={styles.row}>
          <View style={styles.col}>
            <Text style={styles.label}>{t('highestRate')}</Text>
            <Text style={[styles.value, styles.highValue]}>{formatCurrency(high)}</Text>
          </View>
          <View style={styles.col}>
            <Text style={styles.label}>{t('lowestRate')}</Text>
            <Text style={[styles.value, styles.lowValue]}>{formatCurrency(low)}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Row 2: Open & Period Change */}
        <View style={styles.row}>
          <View style={styles.col}>
            <Text style={styles.label}>{t('openingRate')}</Text>
            <Text style={styles.value}>{formatCurrency(open)}</Text>
          </View>
          <View style={styles.col}>
            <Text style={styles.label}>{t('overallChange')}</Text>
            <View style={styles.changeContainer}>
              <MaterialCommunityIcons name={trendIcon} size={16} color={trendColor} />
              <Text style={[styles.value, { color: trendColor }]}>
                {sign}
                {formatCurrency(change)} ({sign}
                {changePercent.toFixed(2)}%)
              </Text>
            </View>
          </View>
        </View>
      </View>
    </Card>
  );
}));

RateStatsCard.displayName = 'RateStatsCard';

// ─── Styles ───────────────────────────────────────────────────────────────────

const getStyles = (colors: any) => StyleSheet.create({
  card: {
    padding: Spacing[4],
    borderWidth: 1,
    borderColor: colors.border.muted,
  },
  cardTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
    marginBottom: Spacing[3.5],
  },
  grid: {
    gap: Spacing[3],
  },
  row: {
    flexDirection: 'row',
  },
  col: {
    flex: 1,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: colors.text.secondary,
    marginBottom: 4,
  },
  value: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    color: colors.text.primary,
    fontWeight: FontWeight.bold,
  },
  highValue: {
    color: colors.semantic?.success || Colors.semantic.success,
  },
  lowValue: {
    color: colors.brand.primary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border.muted,
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});

export default RateStatsCard;
