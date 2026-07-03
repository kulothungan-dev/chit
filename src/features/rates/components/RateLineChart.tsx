/**
 * AGS Thangamaligai — Component: RateLineChart
 *
 * Interactive visual representation of historical gold/silver prices using react-native-chart-kit.
 */

import React, { memo } from 'react';
import { View, StyleSheet, useWindowDimensions, ActivityIndicator } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Colors, FontFamily, FontSize } from '@/constants';
import { useTheme } from '@/hooks/useTheme';
import type { RateHistory } from '@/types';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface RateLineChartProps {
  historyData: RateHistory[];
  loading?: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const RateLineChart = memo<RateLineChartProps>(({
  historyData,
  loading = false,
}) => {
  const { width } = useWindowDimensions();
  const { colors, isDark } = useTheme();

  const cardWidth = width - 32;
  const chartWidth = width - 64;
  const chartHeight = 220;

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { width: cardWidth, height: chartHeight, backgroundColor: colors.background.elevated }]}>
        <ActivityIndicator size="large" color={Colors.brand.primary} />
      </View>
    );
  }

  if (historyData.length === 0) {
    return null;
  }

  const isSilver = historyData[0]?.metal === 'SILVER';

  // Reverse list to display chronologically (left -> right)
  const sortedPoints = [...historyData].reverse();

  // Construct labels (e.g. "14 Jun", "12 Jun", etc.)
  // Display only a subset of labels so they do not overlap
  const totalPoints = sortedPoints.length;
  const labelInterval = Math.max(1, Math.ceil(totalPoints / 5));

  const formatXDate = (isoString: string): string => {
    if (!isoString) return '';
    try {
      const datePart = isoString.split('T')[0];
      const [year, monthStr, dayStr] = datePart.split('-');
      const day = parseInt(dayStr, 10);
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const month = months[parseInt(monthStr, 10) - 1] ?? '';
      return `${day} ${month}`;
    } catch {
      return '';
    }
  };

  const labels = sortedPoints.map((item, index) => {
    if (index % labelInterval === 0 || index === totalPoints - 1) {
      return formatXDate(item.date);
    }
    return '';
  });

  const dataValues = sortedPoints.map((item) => item.ratePerGram);

  const chartData = {
    labels,
    datasets: [
      {
        data: dataValues,
        color: (opacity = 1) => `rgba(192, 0, 30, ${opacity})`, // Brand Crimson line
        strokeWidth: 2,
      },
    ],
  };

  const chartConfig = {
    backgroundGradientFrom: colors.background.elevated,
    backgroundGradientTo: colors.background.elevated,
    decimalPlaces: isSilver ? 1 : 0, // 1 decimal place for Silver, 0 for Gold
    color: (opacity = 1) => isDark
      ? `rgba(255, 255, 255, ${opacity * 0.15})`
      : `rgba(0, 0, 0, ${opacity * 0.1})`, // grid lines
    labelColor: (opacity = 1) => isDark
      ? `rgba(255, 255, 255, ${opacity * 0.7})`
      : `rgba(0, 0, 0, ${opacity * 0.7})`, // axis text
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '3.5',
      strokeWidth: '1.5',
      stroke: Colors.brand.primary,
    },
    propsForLabels: {
      fontFamily: FontFamily.medium,
      fontSize: 9,
    },
  };

  return (
    <View style={[styles.container, { width: cardWidth, backgroundColor: colors.background.elevated }]}>
      <LineChart
        data={chartData}
        width={cardWidth}
        height={chartHeight}
        chartConfig={chartConfig}
        bezier
        yAxisLabel="₹"
        yLabelsOffset={6}
        withVerticalLines={false}
        withHorizontalLines={true}
        withVerticalLabels={true}
        withHorizontalLabels={true}
        formatYLabel={(val) => {
          const num = parseFloat(val);
          return isSilver ? num.toFixed(1) : Math.round(num).toLocaleString('en-IN');
        }}
        style={styles.chart}
      />
    </View>
  );
});

RateLineChart.displayName = 'RateLineChart';

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
    borderRadius: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    marginVertical: 12,
  },
  chart: {
    borderRadius: 16,
    paddingRight: 40,
    paddingLeft: 12,
  },
});

export default RateLineChart;
