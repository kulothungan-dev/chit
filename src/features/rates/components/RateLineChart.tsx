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

  // Padding: margins + screen padding
  const chartWidth = width - 32;
  const chartHeight = 220;

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { height: chartHeight, backgroundColor: colors.background.elevated }]}>
        <ActivityIndicator size="large" color={Colors.brand.primary} />
      </View>
    );
  }

  if (historyData.length === 0) {
    return null;
  }

  // Reverse list to display chronologically (left -> right)
  const sortedPoints = [...historyData].reverse();

  // Construct labels (e.g. "14 Jun", "12 Jun", etc.)
  // Display only a subset of labels so they do not overlap
  const totalPoints = sortedPoints.length;
  const labelInterval = Math.max(1, Math.ceil(totalPoints / 5));

  const labels = sortedPoints.map((item, index) => {
    if (index % labelInterval === 0 || index === totalPoints - 1) {
      try {
        const date = new Date(item.date);
        return date.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
        });
      } catch {
        return '';
      }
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
    decimalPlaces: 0, // no decimal places for clean grid numbers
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
      fontSize: 10,
    },
  };

  return (
    <View style={styles.container}>
      <LineChart
        data={chartData}
        width={chartWidth}
        height={chartHeight}
        chartConfig={chartConfig}
        bezier
        withVerticalLines={false}
        withHorizontalLines={true}
        withVerticalLabels={true}
        withHorizontalLabels={true}
        formatYLabel={(val) => `₹${Math.round(parseFloat(val)).toLocaleString('en-IN')}`}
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
    alignItems: 'center',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background.elevated,
    borderRadius: 16,
    marginVertical: 12,
  },
  chart: {
    borderRadius: 16,
    paddingRight: 15,
  },
});

export default RateLineChart;
