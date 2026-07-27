import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, InteractionManager, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// ── Shared UI ────────────────────────────────────────────────────────────────
import { AppHeader, Dropdown, ScrollToTopButton } from '@/components/ui';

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
import { useTheme } from '@/hooks/useTheme';
import { useAppSafeArea } from '@/hooks/useAppSafeArea';
import { useScrollToTop } from '@/hooks/useScrollToTop';
import { useTranslation } from '@/utils/i18n';

// ── Types & Constants ─────────────────────────────────────────────────────────
import { MetalType, RateTrend } from '@/types';
import { Colors, FontFamily, FontSize, FontWeight, Spacing } from '@/constants';

// ─── Filter Options ───────────────────────────────────────────────────────────

type DurationType = '7D' | '30D' | '6M';

// ─────────────────────────────────────────────────────────────────────────────
// Screen Component
// ─────────────────────────────────────────────────────────────────────────────

export default function RateChartScreen() {
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();
  const { tabScrollBottom, tabBarOffset } = useAppSafeArea();
  const { ref: scrollRef, visible: showScrollTop, handleScroll, scrollToTop } = useScrollToTop(350);
  const styles = getStyles(colors, isDark);
  
  const METAL_OPTIONS = useMemo(() => [
    { label: t('gold24K'), value: MetalType.GOLD },
    { label: t('silver'), value: MetalType.SILVER },
  ], [t]);

  const DURATION_OPTIONS = useMemo(() => [
    { label: t('last7Days'), value: '7D' as DurationType },
    { label: t('last30Days'), value: '30D' as DurationType },
    { label: t('last6Months'), value: '6M' as DurationType },
  ], [t]);

  const [selectedMetal, setSelectedMetal] = useState<MetalType>(MetalType.GOLD);
  const [selectedDuration, setSelectedDuration] = useState<DurationType>('7D');

  // ── Filters & Analytics ─────────────────────────────────────────────────────

  const [loading, setLoading] = useState(false);
  const [activeHistory, setActiveHistory] = useState<any[]>([]);

  // Cache ref: records history lists by `${metal}_${duration}` key
  const cacheRef = useRef<Record<string, any[]>>({});

  const fetchData = useCallback(async (metal: MetalType, duration: DurationType): Promise<any[]> => {
    const cacheKey = `${metal}_${duration}`;
    if (cacheRef.current[cacheKey]) {
      return cacheRef.current[cacheKey];
    }

    // Simulate API fetch delay
    await new Promise((resolve) => setTimeout(resolve, 150));

    let data: any[] = [];
    if (duration === '6M') {
      data = metal === MetalType.GOLD ? mockGoldHistory6M : mockSilverHistory6M;
    } else {
      const rawData = metal === MetalType.GOLD ? mockGoldHistory : mockSilverHistory;
      const limit = duration === '7D' ? 7 : 30;
      data = rawData.slice(0, limit);
    }

    cacheRef.current[cacheKey] = data;
    return data;
  }, []);

  // Sync active history with transition spinner to simulate dynamic API loading
  const [isTransitionFinished, setIsTransitionFinished] = useState(false);

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      setIsTransitionFinished(true);
    });
    return () => task.cancel();
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadDataAndPrefetch = async () => {
      const cacheKey = `${selectedMetal}_${selectedDuration}`;
      if (cacheRef.current[cacheKey]) {
        // Cache Hit: Update immediately without loading spinner
        setActiveHistory(cacheRef.current[cacheKey]);
      } else {
        // Cache Miss: Show loading indicator, but keep current chart visible
        setLoading(true);
        const data = await fetchData(selectedMetal, selectedDuration);
        if (isMounted) {
          setActiveHistory(data);
          setLoading(false);
        }
      }

      // Background prefetching for other durations of the active metal
      const otherDurations: DurationType[] = ['7D', '30D', '6M'];
      for (const dur of otherDurations) {
        if (dur !== selectedDuration) {
          fetchData(selectedMetal, dur);
        }
      }
    };

    loadDataAndPrefetch();

    return () => {
      isMounted = false;
    };
  }, [selectedMetal, selectedDuration, fetchData]);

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



  // ── Render Header List item ──────────────────────────────────────────────────

  const renderHeader = useCallback(() => (
    <View style={styles.headerBlock}>
      {/* ── Dropdowns Row ── */}
      <View style={styles.filtersRow}>
        <View style={styles.filterCol}>
          <Dropdown
            label={t('metalType')}
            value={selectedMetal}
            options={METAL_OPTIONS}
            onValueChange={handleMetalChange}
          />
        </View>
        <View style={styles.filterCol}>
          <Text style={styles.durationLabel}>{t('duration')}</Text>
          <View style={styles.durationTabs}>
            {(['7D', '30D', '6M'] as DurationType[]).map((dur) => {
              const isSelected = selectedDuration === dur;
              const displayText = dur === '30D' ? '1M' : dur;
              return (
                <TouchableOpacity
                  key={dur}
                  style={[
                    styles.durationTab,
                    isSelected && styles.durationTabActive,
                  ]}
                  onPress={() => handleDurationChange(dur)}
                  activeOpacity={0.85}
                >
                  <Text style={[
                    styles.durationTabText,
                    isSelected ? styles.durationTabTextActive : styles.durationTabTextInactive
                  ]}>
                    {displayText}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>

      {/* ── Chart Header ── */}
      <View style={styles.chartTitleContainer}>
        <Text style={styles.chartTitleText}>
          {selectedMetal === MetalType.GOLD ? t('goldTrend' as any) : t('silverTrend' as any)}
        </Text>
        <Text style={styles.chartSubtitleText}>
          {t('historicalRates' as any)} ({
            selectedDuration === '7D' ? t('last7Days') :
            selectedDuration === '30D' ? t('last30Days') : t('last6Months' as any)
          })
        </Text>
      </View>

      {/* ── Line Chart ── */}
      {isTransitionFinished ? (
        <RateLineChart historyData={activeHistory} duration={selectedDuration} loading={loading} />
      ) : (
        <View style={styles.chartPlaceholder}>
          <ActivityIndicator size="large" color={Colors.brand.primary} />
        </View>
      )}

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
        <Text style={[styles.tableHeaderLabel, styles.dateCol]}>{t('date')}</Text>
        <Text style={[styles.tableHeaderLabel, styles.rateCol]}>{t('ratePerG')}</Text>
        <Text style={[styles.tableHeaderLabel, styles.changeCol]}>{t('dailyChange')}</Text>
      </View>
    </View>
  ), [
    styles.headerBlock,
    styles.filtersRow,
    styles.filterCol,
    styles.durationLabel,
    styles.durationTabs,
    styles.durationTab,
    styles.durationTabActive,
    styles.durationTabText,
    styles.durationTabTextActive,
    styles.durationTabTextInactive,
    styles.chartTitleContainer,
    styles.chartTitleText,
    styles.chartSubtitleText,
    styles.chartPlaceholder,
    styles.tableHeader,
    styles.tableHeaderLabel,
    styles.dateCol,
    styles.rateCol,
    styles.changeCol,
    t,
    selectedMetal,
    METAL_OPTIONS,
    handleMetalChange,
    selectedDuration,
    handleDurationChange,
    isTransitionFinished,
    activeHistory,
    loading,
    stats,
  ]);

  const renderRateHistoryRow = useCallback(({ item }: { item: any }) => (
    <RateHistoryRow rate={item} />
  ), []);

  const getRateItemLayout = useCallback((data: any, index: number) => ({
    length: 45,
    offset: 45 * index,
    index,
  }), []);

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      {/* ── AppHeader ── */}
      <AppHeader
        title={t('rateChartTitle')}
        variant="brand"
        showNotification
        notificationCount={2}
        onNotificationPress={() => console.log('notifs')}
      />

      {/* ── Main List (to support scrollable headers) ── */}
      <FlatList
        ref={scrollRef}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        data={activeHistory}
        extraData={activeHistory}
        keyExtractor={(item) => item.id}
        renderItem={renderRateHistoryRow}
        getItemLayout={getRateItemLayout}
        initialNumToRender={15}
        maxToRenderPerBatch={15}
        windowSize={5}
        removeClippedSubviews={true}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={[styles.listContent, { paddingBottom: tabScrollBottom }]}
        showsVerticalScrollIndicator={false}
      />
      <ScrollToTopButton visible={showScrollTop} onPress={scrollToTop} bottomOffset={tabBarOffset} />
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const getStyles = (colors: any, isDark: boolean) => StyleSheet.create({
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
  durationLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: colors.text.muted,
    marginBottom: Spacing[1.5],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  durationTabs: {
    flexDirection: 'row',
    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#F2F4F7',
    padding: 3,
    borderRadius: 12,
    alignItems: 'center',
    height: 42,
  },
  durationTab: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  durationTabActive: {
    backgroundColor: isDark ? '#2D3748' : '#FFFFFF',
    // Subtle shadow for active tab
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  durationTabText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
  },
  durationTabTextActive: {
    color: colors.text.primary,
  },
  durationTabTextInactive: {
    color: colors.text.secondary,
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
  chartPlaceholder: {
    height: 220,
    marginVertical: 12,
    borderRadius: 16,
    backgroundColor: colors.background.elevated,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
});
