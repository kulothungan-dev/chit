/**
 * AGS Thangamaligai — Component: RateLineChart
 *
 * Interactive visual representation of historical gold/silver prices using react-native-chart-kit.
 */

import React, { memo, useState, useEffect } from 'react';
import { View, Text, StyleSheet, useWindowDimensions, ActivityIndicator, ScrollView } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Colors, FontFamily, FontSize } from '@/constants';
import { useTheme } from '@/hooks/useTheme';
import type { RateHistory } from '@/types';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface RateLineChartProps {
  historyData: RateHistory[];
  loading?: boolean;
}

// Helper formatting functions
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

export const RateLineChart = memo<RateLineChartProps>(({
  historyData,
  loading = false,
}) => {
  const { width } = useWindowDimensions();
  const { colors, isDark } = useTheme();

  const [selectedPoint, setSelectedPoint] = useState<RateHistory | null>(null);

  // Reset selected point when historyData (duration/metal tab) changes
  useEffect(() => {
    setSelectedPoint(null);
  }, [historyData]);

  const cardWidth = width - 32;
  const chartHeight = 220;

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { width: cardWidth, height: chartHeight, backgroundColor: colors.background.elevated }]}>
        <ActivityIndicator size="large" color={Colors.brand.primary} />
      </View>
    );
  }

  if (!historyData || historyData.length === 0) {
    return (
      <View style={[
        styles.emptyContainer,
        {
          width: cardWidth,
          height: chartHeight,
          backgroundColor: colors.background.elevated,
          borderColor: colors.border.muted,
        }
      ]}>
        <MaterialCommunityIcons name="chart-line-variant" size={44} color={colors.text.muted} />
        <Text style={[styles.emptyText, { color: colors.text.secondary }]}>
          No historical price data available
        </Text>
      </View>
    );
  }

  const isSilver = historyData[0]?.metal === 'SILVER';

  // Reverse list to display chronologically (left -> right)
  const sortedPoints = [...historyData].reverse();

  // If there's only 1 point, duplicate it so that react-native-chart-kit can draw a line
  const hasSinglePoint = sortedPoints.length === 1;
  const dataPointsForChart = hasSinglePoint
    ? [sortedPoints[0], { ...sortedPoints[0], date: sortedPoints[0].date, id: sortedPoints[0].id + '-duplicate' }]
    : sortedPoints;

  const totalPoints = dataPointsForChart.length;

  // Calculate dynamic chart width to allow horizontal scrolling
  let pointWidth = 50;
  if (totalPoints > 30) {
    pointWidth = 30; // space points closer for very large datasets (e.g. 6M is 180 points)
  } else if (totalPoints <= 7) {
    pointWidth = cardWidth / totalPoints;
  }
  const chartWidth = Math.max(cardWidth, totalPoints * pointWidth);

  // Show a label roughly every 100px to prevent overlap while maximizing legibility
  const labelInterval = totalPoints <= 7 ? 1 : Math.max(1, Math.ceil(100 / pointWidth));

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

  const labels = dataPointsForChart.map((item, index) => {
    if (hasSinglePoint) {
      // For single point, show label only on the first point
      return index === 0 ? formatXDate(item.date) : '';
    }
    if (index % labelInterval === 0 || index === totalPoints - 1) {
      return formatXDate(item.date);
    }
    return '';
  });

  const dataValues = dataPointsForChart.map((item) => item.ratePerGram);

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
      r: totalPoints > 30 ? '2.5' : '3.5',
      strokeWidth: '1.5',
      stroke: Colors.brand.primary,
    },
    propsForLabels: {
      fontFamily: FontFamily.medium,
      fontSize: 9,
    },
  };

  // Always show dots so they are clickable to view details
  const showDots = true;

  return (
    <View style={[styles.container, { width: cardWidth, backgroundColor: colors.background.elevated }]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        <LineChart
          data={chartData}
          width={chartWidth}
          height={chartHeight}
          chartConfig={chartConfig}
          bezier={!hasSinglePoint}
          yAxisLabel="₹"
          yLabelsOffset={6}
          withVerticalLines={false}
          withHorizontalLines={true}
          withVerticalLabels={true}
          withHorizontalLabels={true}
          withDots={showDots}
          formatYLabel={(val) => {
            const num = parseFloat(val);
            return isSilver ? num.toFixed(1) : Math.round(num).toLocaleString('en-IN');
          }}
          onDataPointClick={(data) => {
            if (data && typeof data.index === 'number') {
              const clickedItem = dataPointsForChart[data.index];
              if (clickedItem) {
                const actualItem = clickedItem.id.endsWith('-duplicate')
                  ? sortedPoints[0]
                  : clickedItem;
                setSelectedPoint(actualItem);
              }
            }
          }}
          style={styles.chart}
        />
      </ScrollView>

      {selectedPoint && (
        <View style={[styles.detailsContainer, { borderTopColor: colors.border.muted }]}>
          <View style={styles.detailsHeader}>
            <MaterialCommunityIcons name="calendar-check" size={16} color={colors.text.secondary} />
            <Text style={[styles.detailsDateText, { color: colors.text.secondary }]}>
              {formatDate(selectedPoint.date)}
            </Text>
          </View>
          <View style={styles.detailsRow}>
            <View>
              <Text style={[styles.detailsLabel, { color: colors.text.muted }]}>Rate per gram</Text>
              <Text style={[styles.detailsValue, { color: colors.text.primary }]}>
                {formatCurrency(selectedPoint.ratePerGram)}
              </Text>
            </View>
            <View style={styles.detailsChangeContainer}>
              <Text style={[styles.detailsLabel, { color: colors.text.muted }]}>Change</Text>
              <View style={styles.trendRow}>
                <MaterialCommunityIcons 
                  name={selectedPoint.change > 0 ? 'arrow-up-thin' : selectedPoint.change < 0 ? 'arrow-down-thin' : 'minus'} 
                  size={16} 
                  color={selectedPoint.change > 0 ? colors.text.positive : selectedPoint.change < 0 ? colors.text.negative : colors.text.muted} 
                />
                <Text style={[
                  styles.detailsChangeText, 
                  { color: selectedPoint.change > 0 ? colors.text.positive : selectedPoint.change < 0 ? colors.text.negative : colors.text.muted }
                ]}>
                  {selectedPoint.change > 0 ? '+' : ''}{selectedPoint.change.toFixed(2)} ({selectedPoint.changePercent > 0 ? '+' : ''}{selectedPoint.changePercent.toFixed(2)}%)
                </Text>
              </View>
            </View>
          </View>
        </View>
      )}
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
  emptyContainer: {
    marginVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    marginTop: 8,
    textAlign: 'center',
  },
  chart: {
    borderRadius: 16,
    paddingRight: 40,
    paddingLeft: 12,
  },
  scrollContainer: {
    alignItems: 'center',
  },
  detailsContainer: {
    marginTop: 12,
    marginHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  detailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  detailsDateText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailsLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  detailsValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: 'bold',
  },
  detailsChangeContainer: {
    alignItems: 'flex-end',
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  detailsChangeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    fontWeight: 'bold',
  },
});

export default RateLineChart;
