/**
 * AGS Thangamaligai — Screen: Rate Chart
 *
 * Route: /(app)/(tabs)/rate-chart
 * Displays historical metal price charts, statistical summary cards, and daily history tables.
 */

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// ── Shared UI ────────────────────────────────────────────────────────────────
import { AppHeader, Dropdown } from '@/components/ui';

// ── Feature Components ────────────────────────────────────────────────────────
import { RateLineChart } from '@/features/rates/components/RateLineChart';
import { RateStatsCard } from '@/features/rates/components/RateStatsCard';
import { RateHistoryRow } from '@/features/rates/components/RateHistoryRow';

// ── Mock Data ─────────────────────────────────────────────────────────────────
import {
  mockGoldHistory,
  mockSilverHistory,
  mockGoldHistory6M,
  mockSilverHistory6M,
} from '@/features/rates/data/rates.mock';

// ── State Stores ─────────────────────────────────────────────────────────────
import { useUIStore } from '@/stores/uiStore';
import { useTheme } from '@/hooks/useTheme';

// ── Types & Constants ─────────────────────────────────────────────────────────
import { MetalType, RateTrend } from '@/types';
import { Colors, FontFamily, FontSize, FontWeight, Spacing } from '@/constants';

// ─── Filter Options ───────────────────────────────────────────────────────────

type DurationType = '7D' | '30D' | '6M';

const METAL_OPTIONS = [
  { label: 'Gold (24K)', value: MetalType.GOLD },
  { label: 'Silver', value: MetalType.SILVER },
];

const DURATION_OPTIONS = [
  { label: 'Last 7 Days', value: '7D' as DurationType },
  { label: 'Last 30 Days', value: '30D' as DurationType },
  { label: 'Last 6 Months', value: '6M' as DurationType },
];

// ─────────────────────────────────────────────────────────────────────────────
// Screen Component
// ─────────────────────────────────────────────────────────────────────────────

export default function RateChartScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [selectedMetal, setSelectedMetal] = useState<MetalType>(MetalType.GOLD);
  const [selectedDuration, setSelectedDuration] = useState<DurationType>('7D');

  // ── Filters & Analytics ─────────────────────────────────────────────────────

  const [loading, setLoading] = useState(false);
  const [activeHistory, setActiveHistory] = useState<any[]>(() => {
    // Initial mount data (7 days gold)
    return mockGoldHistory.slice(0, 7);
  });

  const filteredHistory = useMemo(() => {
    if (selectedDuration === '6M') {
      return selectedMetal === MetalType.GOLD ? mockGoldHistory6M : mockSilverHistory6M;
    }
    const rawData =
      selectedMetal === MetalType.GOLD ? mockGoldHistory : mockSilverHistory;
    const limit = selectedDuration === '7D' ? 7 : 30;
    return rawData.slice(0, limit);
  }, [selectedMetal, selectedDuration]);

  // Sync active history with transition spinner to simulate dynamic API loading
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setActiveHistory(filteredHistory);
      setLoading(false);
    }, 450);
    return () => clearTimeout(timer);
  }, [filteredHistory]);

  const stats = useMemo(() => {
    if (activeHistory.length === 0) {
      return { high: 0, low: 0, open: 0, change: 0, changePercent: 0, trend: RateTrend.FLAT };
    }

    const rates = activeHistory.map((item) => item.ratePerGram);
    const high = Math.max(...rates);
    const low = Math.min(...rates);

    // Oldest item in selection (opening rate)
    const openItem = activeHistory[activeHistory.length - 1];
    const open = openItem ? openItem.ratePerGram : 0;

    // Latest item (current / closing rate)
    const closeItem = activeHistory[0];
    const close = closeItem ? closeItem.ratePerGram : 0;

    const change = close - open;
    const changePercent = open > 0 ? (change / open) * 100 : 0;
    const trend =
      change > 0 ? RateTrend.UP : change < 0 ? RateTrend.DOWN : RateTrend.FLAT;

    return { high, low, open, change, changePercent, trend };
  }, [activeHistory]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleMetalChange = useCallback((metal: MetalType) => {
    setSelectedMetal(metal);
  }, []);

  const handleDurationChange = useCallback((duration: DurationType) => {
    setSelectedDuration(duration);
  }, []);

  const handleMenuPress = useCallback(() => {
    useUIStore.getState().openDrawer();
  }, []);

  // ── Render Header List item ──────────────────────────────────────────────────

  const renderHeader = () => (
    <View style={styles.headerBlock}>
      {/* ── Dropdowns Row ── */}
      <View style={styles.filtersRow}>
        <Dropdown
          label="Metal Type"
          value={selectedMetal}
          options={METAL_OPTIONS}
          onValueChange={handleMetalChange}
          style={styles.filterCol}
        />
        <Dropdown
          label="Duration"
          value={selectedDuration}
          options={DURATION_OPTIONS}
          onValueChange={handleDurationChange}
          style={styles.filterCol}
        />
      </View>

      {/* ── Chart Header ── */}
      <View style={styles.chartTitleContainer}>
        <Text style={styles.chartTitleText}>
          {selectedMetal === MetalType.GOLD ? 'Gold (24K) Price Trend' : 'Silver Price Trend'}
        </Text>
        <Text style={styles.chartSubtitleText}>
          Historical rates per gram ({
            selectedDuration === '7D' ? 'Last 7 Days' :
            selectedDuration === '30D' ? 'Last 30 Days' : 'Last 6 Months'
          })
        </Text>
      </View>

      {/* ── Line Chart ── */}
      <RateLineChart historyData={activeHistory} loading={loading} />

      {/* ── Statistics Card ── */}
      <RateStatsCard
        high={stats.high}
        low={stats.low}
        open={stats.open}
        change={stats.change}
        changePercent={stats.changePercent}
        trend={stats.trend}
      />

      {/* ── Table Header ── */}
      <View style={styles.tableHeader}>
        <Text style={[styles.tableHeaderLabel, styles.dateCol]}>Date</Text>
        <Text style={[styles.tableHeaderLabel, styles.rateCol]}>Rate/g</Text>
        <Text style={[styles.tableHeaderLabel, styles.changeCol]}>Daily Change</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      {/* ── AppHeader ── */}
      <AppHeader
        title="Rate Chart"
        variant="brand"
        showMenu
        showNotification
        notificationCount={2}
        onMenuPress={handleMenuPress}
        onNotificationPress={() => console.log('notifs')}
      />

      {/* ── Main List (to support scrollable headers) ── */}
      <FlatList
        data={activeHistory}
        extraData={activeHistory}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <RateHistoryRow rate={item} />}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const getStyles = (colors: any) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background.app,
  },
  listContent: {
    paddingHorizontal: Spacing[4],
    paddingBottom: Spacing[6],
  },
  headerBlock: {
    paddingTop: Spacing[4],
    gap: Spacing[3],
  },
  filtersRow: {
    flexDirection: 'row',
    gap: Spacing[3],
  },
  filterCol: {
    flex: 1,
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
    marginTop: Spacing[4],
  },
  tableHeaderLabel: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    color: colors.text.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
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
    textAlign: 'right',
  },
  chartTitleContainer: {
    marginTop: Spacing[4],
    marginBottom: Spacing[1],
    paddingHorizontal: Spacing[1],
  },
  chartTitleText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
  },
  chartSubtitleText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: colors.text.secondary,
    marginTop: 2,
  },
});
