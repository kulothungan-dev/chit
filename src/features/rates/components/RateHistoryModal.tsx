/**
 * AGS Thangamaligai — Component: RateHistoryModal
 *
 * Full-screen modal that displays the complete rate history list.
 * Supports grouping items month-wise when displaying 30D or 6M data.
 */

import React, { memo, useMemo, useCallback, useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppHeader, ScrollToTopButton } from '@/components/ui';
import { RateHistoryRow } from './RateHistoryRow';
import { useTheme } from '@/hooks/useTheme';
import { useScrollToTop } from '@/hooks/useScrollToTop';
import { useTranslation } from '@/utils/i18n';
import { MetalType, RateHistory } from '@/types';
import { Colors, FontFamily, FontSize, FontWeight, Spacing } from '@/constants';
import {
  mockGoldHistory,
  mockSilverHistory,
  mockGoldHistory6M,
  mockSilverHistory6M,
} from '@/features/rates/data/rates.mock';

interface RateHistoryModalProps {
  visible: boolean;
  onClose: () => void;
  metalType: MetalType;
  duration: string;
}

interface GroupedMonth {
  title: string;
  monthKey: string;
  data: RateHistory[];
}

const getMonthYearString = (dateString: string, language: string) => {
  if (!dateString) return '—';
  try {
    const datePart = dateString.split('T')[0];
    const [year, monthStr] = datePart.split('-');
    const monthIndex = parseInt(monthStr, 10) - 1;
    
    const monthsEn = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const monthsTa = [
      'ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்',
      'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'
    ];
    
    const month = language === 'Tamil' ? monthsTa[monthIndex] : monthsEn[monthIndex];
    return `${month} ${year}`;
  } catch {
    return '—';
  }
};

const RateHistorySkeleton = memo(() => {
  const { colors } = useTheme();
  const styles = useMemo(() => StyleSheet.create({
    container: {
      paddingHorizontal: Spacing[4],
      paddingTop: Spacing[4],
    },
    item: {
      height: 52,
      backgroundColor: colors.background.elevated,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border.default,
      marginBottom: Spacing[3],
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing[4],
    },
    lineLeft: {
      width: '40%',
      height: 16,
      backgroundColor: colors.border.default,
      borderRadius: 4,
    },
    lineRight: {
      width: 24,
      height: 24,
      backgroundColor: colors.border.default,
      borderRadius: 12,
    },
  }), [colors]);

  return (
    <View style={styles.container}>
      {[1, 2, 3, 4, 5].map((i) => (
        <View key={i} style={styles.item}>
          <View style={styles.lineLeft} />
          <View style={styles.lineRight} />
        </View>
      ))}
    </View>
  );
});
RateHistorySkeleton.displayName = 'RateHistorySkeleton';

export const RateHistoryModal = memo<RateHistoryModalProps>(({
  visible,
  onClose,
  metalType,
  duration,
}) => {
  const { colors } = useTheme();
  const { t, language } = useTranslation();
  const styles = useMemo(() => getStyles(colors), [colors]);
  const { ref: scrollRef, visible: showScrollTop, handleScroll, scrollToTop } = useScrollToTop(350);

  const [expandedMonthKey, setExpandedMonthKey] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [historyData, setHistoryData] = useState<RateHistory[]>([]);

  const isGroupedMode = duration === '30D' || duration === '6M';

  // Asynchronously load data after modal becomes visible
  useEffect(() => {
    if (visible) {
      setLoading(true);
      const timer = setTimeout(() => {
        let resolvedData: RateHistory[] = [];
        if (duration === '6M') {
          resolvedData = metalType === MetalType.GOLD ? mockGoldHistory6M : mockSilverHistory6M;
        } else {
          const rawData = metalType === MetalType.GOLD ? mockGoldHistory : mockSilverHistory;
          const limit = duration === '7D' ? 7 : 30;
          resolvedData = rawData.slice(0, limit);
        }
        setHistoryData(resolvedData);
        setLoading(false);
        
        // Auto-expand the latest month once data loads
        if (resolvedData.length > 0 && isGroupedMode) {
          const latestItem = resolvedData[0];
          const monthKey = latestItem.date.substring(0, 7); // "YYYY-MM"
          setExpandedMonthKey(monthKey);
        }
      }, 350); // Simulated delay matches modal slide animation perfectly
      
      return () => clearTimeout(timer);
    } else {
      setHistoryData([]);
      setExpandedMonthKey('');
      setLoading(false);
    }
  }, [visible, metalType, duration, isGroupedMode]);

  const title = metalType === MetalType.GOLD 
    ? `${t('gold24K')} ${t('rateChartTitle')}` 
    : `${t('silver')} ${t('rateChartTitle')}`;

  // Group data by Month-Year: YYYY-MM
  const groupedData = useMemo(() => {
    if (!isGroupedMode || loading) return [];
    
    const groups: Record<string, RateHistory[]> = {};
    historyData.forEach((item) => {
      const monthKey = item.date.substring(0, 7); // "YYYY-MM"
      if (!groups[monthKey]) {
        groups[monthKey] = [];
      }
      groups[monthKey].push(item);
    });

    return Object.keys(groups).sort().reverse().map((monthKey) => {
      const title = getMonthYearString(groups[monthKey][0].date, language);
      return {
        title,
        monthKey,
        data: groups[monthKey],
      };
    });
  }, [historyData, isGroupedMode, language, loading]);

  const toggleMonth = useCallback((monthKey: string) => {
    setExpandedMonthKey((prev) => (prev === monthKey ? '' : monthKey));
  }, []);

  const renderItem = useCallback(({ item }: { item: any }) => {
    if (isGroupedMode) {
      const groupedItem = item as GroupedMonth;
      const isExpanded = expandedMonthKey === groupedItem.monthKey;
      return (
        <View style={styles.groupContainer}>
          {/* Accordion Month Header */}
          <TouchableOpacity
            style={styles.groupHeader}
            onPress={() => toggleMonth(groupedItem.monthKey)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={`Toggle ${groupedItem.title} list`}
          >
            <View style={styles.groupHeaderLeft}>
              <Text style={styles.groupHeaderTitle}>{groupedItem.title}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {groupedItem.data.length} {language === 'Tamil' ? 'நாட்கள்' : 'Days'}
                </Text>
              </View>
            </View>
            <MaterialCommunityIcons
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size={22}
              color={colors.text.secondary}
            />
          </TouchableOpacity>

          {/* Expanded Days list */}
          {isExpanded && (
            <View style={styles.groupContent}>
              {groupedItem.data.map((day) => (
                <RateHistoryRow key={day.id} rate={day} />
              ))}
            </View>
          )}
        </View>
      );
    }

    return <RateHistoryRow rate={item} />;
  }, [isGroupedMode, expandedMonthKey, toggleMonth, colors.text.secondary, styles, language]);

  const overrideItemLayout = useCallback((layout: any) => {
    if (!isGroupedMode) {
      layout.size = 45;
    }
  }, [isGroupedMode]);

  const listData = isGroupedMode ? groupedData : historyData;

  const renderContent = () => {
    if (!visible) return null;
    if (loading) {
      return <RateHistorySkeleton />;
    }

    return (
      <FlashList
        ref={scrollRef}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        data={listData}
        keyExtractor={(item) => (isGroupedMode ? item.monthKey : item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        overrideItemLayout={overrideItemLayout}
      />
    );
  };

  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
        <AppHeader
          title={title}
          variant="brand"
          showBack={true}
          onBackPress={onClose}
          rightElement={<View style={{ width: 36 }} />}
        />
        
        {/* Table Header (only show labels directly if not grouped, or if grouped it serves as column key) */}
        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeaderLabel, styles.dateCol]}>{t('date')}</Text>
          <Text style={[styles.tableHeaderLabel, styles.rateCol]}>{t('ratePerG')}</Text>
          <Text style={[styles.tableHeaderLabel, styles.changeCol]}>{t('dailyChange')}</Text>
        </View>

        {renderContent()}
        
        {!loading && <ScrollToTopButton visible={showScrollTop} onPress={scrollToTop} />}
      </SafeAreaView>
    </Modal>
  );
});

RateHistoryModal.displayName = 'RateHistoryModal';

const getStyles = (colors: any) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background.app,
  },
  listContent: {
    paddingHorizontal: Spacing[4],
    paddingBottom: Spacing[6],
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing[2],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
    marginTop: Spacing[4],
    marginHorizontal: Spacing[4],
    marginBottom: Spacing[2],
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
  groupContainer: {
    marginBottom: Spacing[3],
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing[3.5],
    paddingHorizontal: Spacing[4],
    backgroundColor: colors.background.elevated,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.default,
    marginTop: Spacing[1],
  },
  groupHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
  },
  groupHeaderTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
  },
  badge: {
    paddingHorizontal: Spacing[2],
    paddingVertical: Spacing[0.5],
    backgroundColor: colors.brand.primary + '15',
    borderRadius: 6,
  },
  badgeText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    color: colors.brand.primary,
  },
  groupContent: {
    marginTop: Spacing[1],
    paddingLeft: Spacing[2],
    paddingRight: Spacing[1],
  },
});

export default RateHistoryModal;
