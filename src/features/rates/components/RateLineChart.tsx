/**
 * AGS Thangamaligai — Component: RateLineChart
 *
 * Interactive visual representation of historical gold/silver prices using react-native-chart-kit.
 */

import React, { memo, useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, useWindowDimensions, ActivityIndicator, ScrollView } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Colors, FontFamily, FontSize } from '@/constants';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';
import type { RateHistory } from '@/types';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface RateLineChartProps {
  historyData: RateHistory[];
  duration?: '7D' | '30D' | '6M';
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

function aggregateToWeeks(sortedPoints: RateHistory[]): RateHistory[] {
  if (!sortedPoints || sortedPoints.length === 0) return [];
  
  const weeklyPoints: RateHistory[] = [];
  const chunkSize = 7;
  
  for (let i = 0; i < sortedPoints.length; i += chunkSize) {
    const chunk = sortedPoints.slice(i, i + chunkSize);
    const sum = chunk.reduce((acc, item) => acc + item.ratePerGram, 0);
    const avgRate = sum / chunk.length;
    
    const firstItem = chunk[0];
    const avgChange = chunk.reduce((acc, item) => acc + item.change, 0) / chunk.length;
    const avgChangePercent = chunk.reduce((acc, item) => acc + item.changePercent, 0) / chunk.length;
    
    weeklyPoints.push({
      ...firstItem,
      ratePerGram: avgRate,
      change: avgChange,
      changePercent: avgChangePercent,
    });
  }
  
  return weeklyPoints;
}

function formatMonthNameOnly(isoString: string): string {
  if (!isoString) return '';
  try {
    const datePart = isoString.split('T')[0];
    const monthStr = datePart.split('-')[1];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[parseInt(monthStr, 10) - 1] ?? '';
  } catch {
    return '';
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export const RateLineChart = memo<RateLineChartProps>(({
  historyData,
  duration = '7D',
  loading = false,
}) => {
  const { width } = useWindowDimensions();
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();

  const [selectedPoint, setSelectedPoint] = useState<RateHistory | null>(null);

  // Reset selected point when historyData (duration/metal tab) changes
  useEffect(() => {
    setSelectedPoint(null);
  }, [historyData]);

  const cardWidth = width - 32;
  const chartHeight = 220;

  const hasData = historyData && historyData.length > 0;

  if (loading && !hasData) {
    return (
      <View style={[styles.loadingContainer, { width: cardWidth, height: chartHeight, backgroundColor: colors.background.elevated }]}>
        <ActivityIndicator size="large" color={Colors.brand.primary} />
      </View>
    );
  }

  if (!hasData) {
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

  // If 6M, aggregate to weeks
  let dataPointsForChart: RateHistory[] = [];
  if (duration === '6M') {
    dataPointsForChart = aggregateToWeeks(sortedPoints);
  } else {
    dataPointsForChart = sortedPoints;
  }

  // If there's only 1 point, duplicate it so that react-native-chart-kit can draw a line
  const hasSinglePoint = dataPointsForChart.length === 1;
  const chartPoints = hasSinglePoint
    ? [dataPointsForChart[0], { ...dataPointsForChart[0], date: dataPointsForChart[0].date, id: dataPointsForChart[0].id + '-duplicate' }]
    : dataPointsForChart;

  const totalPoints = chartPoints.length;

  // Calculate dynamic chart width to allow horizontal scrolling
  let pointWidth = 50;
  if (duration === '30D') {
    pointWidth = 35; // space points slightly closer for 30 daily points
  } else if (duration === '6M') {
    pointWidth = 40; // space points for 26 weekly points
  } else if (totalPoints <= 7) {
    pointWidth = cardWidth / totalPoints;
  }
  const chartWidth = Math.max(cardWidth, totalPoints * pointWidth);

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

  // Build labels array based on duration type
  const seenMonths = new Set<string>();
  const labels = chartPoints.map((item, index) => {
    if (item.id?.endsWith('-duplicate')) {
      return '';
    }
    if (duration === '30D') {
      const isLabeled = index % 5 === 0 || index === totalPoints - 1;
      return isLabeled ? formatXDate(item.date) : '';
    }
    if (duration === '6M') {
      const datePart = item.date.split('T')[0];
      const monthKey = datePart.substring(0, 7); // "YYYY-MM"
      if (!seenMonths.has(monthKey)) {
        seenMonths.add(monthKey);
        return formatMonthNameOnly(item.date);
      }
      return '';
    }
    // Default 7D: show label under every point
    return formatXDate(item.date);
  });

  const dataValues = chartPoints.map((item) => item.ratePerGram);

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
      r: '0', // set to 0, replaced by getDotProps below
    },
    propsForLabels: {
      fontFamily: FontFamily.medium,
      fontSize: 9,
    },
  };

  const getChartDotProps = useCallback((value: number, index: number) => {
    // 6M: no visible dots
    if (duration === '6M') {
      return {
        r: '0',
        strokeWidth: '0',
        stroke: 'transparent',
        fill: 'transparent',
      };
    }
    
    // 1M: only show dots on every 5th day and the last day
    if (duration === '30D') {
      const isLabeled = index % 5 === 0 || index === totalPoints - 1;
      if (!isLabeled) {
        return {
          r: '0',
          strokeWidth: '0',
          stroke: 'transparent',
          fill: 'transparent',
        };
      }
    }
    
    // 7D and labeled 1M: standard visible dot styling
    return {
      r: '3.5',
      strokeWidth: '1.5',
      stroke: Colors.brand.primary,
      fill: isDark ? colors.background.elevated : '#FFFFFF',
    };
  }, [duration, totalPoints, colors, isDark]);

  // Always show dots so they are clickable/tappable to view details
  const showDots = true;

  const activePoint = selectedPoint || historyData[0];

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
          getDotProps={getChartDotProps}
          formatYLabel={(val) => {
            const num = parseFloat(val);
            return isSilver ? num.toFixed(1) : Math.round(num).toLocaleString('en-IN');
          }}
          onDataPointClick={(data) => {
            if (data && typeof data.index === 'number') {
              const clickedItem = chartPoints[data.index];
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

      {activePoint && (
        <View style={[styles.detailsContainer, { borderTopColor: colors.border.muted }]}>
          <View style={styles.detailsHeader}>
            <MaterialCommunityIcons name="calendar-month-outline" size={16} color={colors.brand.primary} />
            <Text style={[styles.detailsDateText, { color: colors.brand.primary }]}>
              {formatDate(activePoint.date)}
            </Text>
          </View>
          <View style={styles.detailsRow}>
            <View style={styles.detailsChangeContainer}>
              <Text style={[styles.detailsLabel, { color: colors.text.muted }]}>{t('ratePerGram')}</Text>
              <Text style={[styles.detailsValue, { color: colors.text.primary }]}>
                {formatCurrency(activePoint.ratePerGram)}
              </Text>
            </View>
            <View style={[styles.detailsChangeContainer, { alignItems: 'flex-end' }]}>
              <Text style={[styles.detailsLabel, { color: colors.text.muted }]}>{t('changeLabel')}</Text>
              <View style={styles.trendRow}>
                <MaterialCommunityIcons 
                  name={activePoint.change > 0 ? 'arrow-up-thin' : activePoint.change < 0 ? 'arrow-down-thin' : 'minus'} 
                  size={16} 
                  color={activePoint.change > 0 ? colors.text.positive : activePoint.change < 0 ? colors.text.negative : colors.text.muted} 
                />
                <Text style={[
                  styles.detailsChangeText, 
                  { color: activePoint.change > 0 ? colors.text.positive : activePoint.change < 0 ? colors.text.negative : colors.text.muted }
                ]}>
                  {activePoint.change > 0 ? '+' : ''}{activePoint.change.toFixed(2)} ({activePoint.changePercent > 0 ? '+' : ''}{activePoint.changePercent.toFixed(2)}%)
                </Text>
              </View>
            </View>
          </View>
        </View>
      )}

      {loading && (
        <View style={[styles.loadingOverlay, { backgroundColor: isDark ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.45)' }]}>
          <ActivityIndicator size="small" color={Colors.brand.primary} />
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
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    zIndex: 10,
  },
});

export default RateLineChart;
