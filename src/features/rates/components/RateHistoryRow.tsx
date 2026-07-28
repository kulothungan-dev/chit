/**
 * AGS Thangamaligai — Component: RateHistoryRow
 *
 * Renders a single row representing one day's metal rate in the rate history table.
 */

import React, { memo, useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Colors, FontFamily, FontSize, FontWeight, Spacing } from '@/constants';
import { useTheme } from '@/hooks/useTheme';
import type { RateHistory } from '@/types';
import { RateTrend } from '@/types';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface RateHistoryRowProps {
  rate: RateHistory;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(isoString: string): string {
  if (!isoString) return '—';
  try {
    const datePart = isoString.split('T')[0];
    const [year, monthStr, dayStr] = datePart.split('-');
    const day = dayStr.padStart(2, '0');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[parseInt(monthStr, 10) - 1] ?? '';
    return `${day} ${month} ${year}`;
  } catch {
    return '—';
  }
}

function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const RateHistoryRow = memo<RateHistoryRowProps>(({ rate }) => {
  const { colors } = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);
  const isUp = rate.trend === RateTrend.UP;
  const isDown = rate.trend === RateTrend.DOWN;

  const trendColor = isUp
    ? colors.text.positive
    : isDown
    ? colors.text.negative
    : colors.text.muted;

  const trendIcon = isUp
    ? 'arrow-up-thin'
    : isDown
    ? 'arrow-down-thin'
    : 'minus';

  const sign = isUp ? '+' : '';

  return (
    <View style={styles.container}>
      {/* Date */}
      <View style={styles.dateCol}>
        <Text style={styles.dateText}>{formatDate(rate.date)}</Text>
      </View>

      {/* Rate */}
      <View style={styles.rateCol}>
        <Text style={styles.rateText}>{formatCurrency(rate.ratePerGram)}</Text>
      </View>

      {/* Change */}
      <View style={styles.changeCol}>
        <View style={styles.changeWrapper}>
          <MaterialCommunityIcons name={trendIcon} size={14} color={trendColor} />
          <Text style={[styles.changeText, { color: trendColor }]}>
            {sign}
            {rate.change.toFixed(2)} ({sign}
            {rate.changePercent.toFixed(2)}%)
          </Text>
        </View>
      </View>
    </View>
  );
});

RateHistoryRow.displayName = 'RateHistoryRow';

// ─── Styles ───────────────────────────────────────────────────────────────────

const getStyles = (colors: any) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.muted,
  },
  dateCol: {
    flex: 1.2,
  },
  rateCol: {
    flex: 1.1,
    alignItems: 'flex-start',
  },
  changeCol: {
    flex: 1.7,
    alignItems: 'flex-end',
  },
  dateText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: colors.text.primary,
  },
  rateText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    color: colors.text.primary,
    fontWeight: FontWeight.bold,
  },
  changeWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  changeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semiBold,
  },
});

export default RateHistoryRow;
