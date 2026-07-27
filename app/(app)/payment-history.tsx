/**
 * AGS Thangamaligai — Screen: Payment History
 *
 * Route: /(app)/payment-history
 * Displays all transaction history and gold credits in a premium list view.
 */

import React, { useMemo, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Platform,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppHeader, TransactionCard, TransactionDetailModal, EmptyState, ScrollToTopButton } from '@/components/ui';
import type { TransactionItem } from '@/components/ui';
import { useSchemeStore } from '@/stores/schemeStore';
import { useTheme } from '@/hooks/useTheme';
import { useAppSafeArea } from '@/hooks/useAppSafeArea';
import { useScrollToTop } from '@/hooks/useScrollToTop';
import { useTranslation } from '@/utils/i18n';
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';

export default function PaymentHistoryScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();
  const { scrollBottom } = useAppSafeArea();
  const { ref: scrollRef, visible: showScrollTop, handleScroll, scrollToTop } = useScrollToTop(350);
  const styles = getStyles(colors, isDark);

  const [selectedTransaction, setSelectedTransaction] = useState<TransactionItem | null>(null);

  const renderTransactionItem = useCallback(({ item }: { item: TransactionItem }) => (
    <TransactionCard
      item={item}
      onPress={setSelectedTransaction}
    />
  ), []);

  const getTransactionItemLayout = useCallback((data: any, index: number) => ({
    length: 102 + Spacing[3],
    offset: (102 + Spacing[3]) * index,
    index,
  }), []);

  const payments = useSchemeStore((state) => state.payments);
  const schemes = useSchemeStore((state) => state.schemes);

  const resolvedTransactions = useMemo<TransactionItem[]>(() => {
    const generatedTxns: TransactionItem[] = [];
    
    Object.entries(payments).forEach(([schemeId, paymentEntry]) => {
      const attempts = paymentEntry.attempts ?? [];
      const matchingScheme = schemes.find(s => s.schemeId === schemeId);
      const schemeName = matchingScheme ? matchingScheme.name : 'Gold Scheme';
      const instalment = matchingScheme ? matchingScheme.monthlyInstalment : 5000;
      
      if (attempts.length > 0) {
        attempts.forEach((txn) => {
          generatedTxns.push({
            ...txn,
            scheme: schemeName,
          });
        });
      } else {
        const additionalPaid = paymentEntry.additionalPaid || 0;
        const paymentTimes = paymentEntry.paymentTimes || [];
        for (let idx = 0; idx < additionalPaid; idx++) {
          const timeIndex = additionalPaid - 1 - idx;
          let formattedDate = '';
          if (paymentTimes[timeIndex]) {
            formattedDate = paymentTimes[timeIndex];
          } else {
            const d = new Date();
            d.setDate(d.getDate() - idx);
            const day = String(d.getDate()).padStart(2, '0');
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            const month = months[d.getMonth()];
            const year = d.getFullYear();
            formattedDate = `${day} ${month} ${year}, 04:30 PM`;
          }

          generatedTxns.push({
            id: `TXN-GEN-${schemeId}-${1000 + idx}`,
            date: formattedDate,
            scheme: schemeName,
            amount: `₹${instalment.toLocaleString('en-IN')}`,
            weight: `${(instalment / 7200).toFixed(3)} g`,
            method: 'UPI (GPay)',
            status: 'Success' as const,
          });
        }
      }
    });

    const parseTxnDate = (dateStr: string): number => {
      if (!dateStr) return 0;
      try {
        const match = dateStr.match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4}),\s+(\d{1,2}):(\d{2})\s+(AM|PM)$/i);
        if (match) {
          const [_, dayStr, monthStr, yearStr, hourStr, minStr, ampm] = match;
          const day = parseInt(dayStr, 10);
          const year = parseInt(yearStr, 10);
          const hourVal = parseInt(hourStr, 10);
          const min = parseInt(minStr, 10);
          const months: Record<string, number> = {
            jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
            jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
          };
          const month = months[monthStr.toLowerCase()] ?? 0;
          let hour = hourVal;
          if (ampm.toUpperCase() === 'PM' && hour < 12) hour += 12;
          else if (ampm.toUpperCase() === 'AM' && hour === 12) hour = 0;
          return new Date(year, month, day, hour, min).getTime();
        }

        const matchSimple = dateStr.match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/i);
        if (matchSimple) {
          const [_, dayStr, monthStr, yearStr] = matchSimple;
          const day = parseInt(dayStr, 10);
          const year = parseInt(yearStr, 10);
          const months: Record<string, number> = {
            jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
            jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
          };
          const month = months[monthStr.toLowerCase()] ?? 0;
          return new Date(year, month, day).getTime();
        }
      } catch {}
      const parsed = Date.parse(dateStr);
      return isNaN(parsed) ? 0 : parsed;
    };

    const combined = [...generatedTxns];
    combined.sort((a, b) => parseTxnDate(b.date) - parseTxnDate(a.date));

    return combined;
  }, [payments, schemes]);

  const resolvedSchemes = useMemo(() => {
    return schemes.map((scheme) => {
      const entry = payments[scheme.schemeId];
      const additionalPaid = entry?.additionalPaid ?? 0;
      const effectiveMonthsCompleted = scheme.monthsCompleted + additionalPaid;

      const successAttempts = entry?.attempts?.filter(a => a.status === 'Success') ?? [];
      const extraWeightFromAttempts = successAttempts.reduce((sum, a) => {
        const w = (a as any).weightRaw ?? ((a as any).amountRaw ? (a as any).amountRaw / 7200 : 0);
        return sum + w;
      }, 0);
      const extraWeight = extraWeightFromAttempts > 0
        ? extraWeightFromAttempts
        : (additionalPaid * scheme.monthlyInstalment) / 7200;

      const extraAmount = additionalPaid * scheme.monthlyInstalment;

      return {
        ...scheme,
        monthsCompleted: effectiveMonthsCompleted,
        totalSavedAmount: scheme.totalSavedAmount + extraAmount,
        totalWeightSaved: scheme.totalWeightSaved + extraWeight,
      };
    });
  }, [payments, schemes]);

  const totalPaidSum = useMemo(() => {
    return resolvedSchemes.reduce((sum, s) => sum + s.totalSavedAmount, 0);
  }, [resolvedSchemes]);

  const totalGoldEarned = useMemo(() => {
    return resolvedSchemes.reduce((sum, s) => sum + s.totalWeightSaved, 0);
  }, [resolvedSchemes]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.app }]} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background.app} />

      {/* ── Header ── */}
      <View style={[styles.header, { borderBottomColor: colors.border.muted }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.headerBackButton}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{t('paymentHistory')}</Text>
          <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
            {t('paymentHistorySubtitle')}
          </Text>
        </View>
        {/* transaction count chip */}
        <View style={[styles.txnCountChip, { backgroundColor: colors.background.muted }]}>
          <MaterialCommunityIcons name="receipt" size={13} color={colors.brand.primary} style={{ marginRight: 4 }} />
          <Text style={[styles.txnCountText, { color: colors.brand.primary }]}>
            {resolvedTransactions.length} {t('txns')}
          </Text>
        </View>
      </View>

      {/* ── Summary Banner ── */}
      <View style={[styles.summaryBanner, { backgroundColor: colors.background.elevated, borderColor: colors.border.muted }]}>
        {/* Total paid */}
        <View style={styles.summaryItem}>
          <MaterialCommunityIcons name="cash-multiple" size={20} color={colors.brand.primary} style={{ marginBottom: 4 }} />
          <Text style={[styles.summaryLabel, { color: colors.text.muted }]}>{t('totalPaid')}</Text>
          <Text style={[styles.summaryValue, { color: colors.brand.primary }]}>₹{totalPaidSum.toLocaleString('en-IN')}</Text>
        </View>
        {/* Divider */}
        <View style={[styles.summaryDivider, { backgroundColor: colors.border.muted }]} />
        {/* Gold accumulated */}
        <View style={styles.summaryItem}>
          <MaterialCommunityIcons name="gold" size={20} color={Colors.gold.gold} style={{ marginBottom: 4 }} />
          <Text style={[styles.summaryLabel, { color: colors.text.muted }]}>{t('goldEarned')}</Text>
          <Text style={[styles.summaryValue, { color: Colors.gold.gold }]}>{totalGoldEarned.toFixed(3)} g</Text>
        </View>
        {/* Divider */}
        <View style={[styles.summaryDivider, { backgroundColor: colors.border.muted }]} />
        {/* Successful */}
        <View style={styles.summaryItem}>
          <MaterialCommunityIcons name="check-circle-outline" size={20} color={Colors.semantic.success} style={{ marginBottom: 4 }} />
          <Text style={[styles.summaryLabel, { color: colors.text.muted }]}>{t('successful')}</Text>
          <Text style={[styles.summaryValue, { color: Colors.semantic.success }]}>
            {resolvedTransactions.filter((t) => t.status === 'Success').length}/{resolvedTransactions.length}
          </Text>
        </View>
      </View>

      {/* ── Transaction List using TransactionCard ── */}
      <FlatList
        ref={scrollRef}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        data={resolvedTransactions}
        keyExtractor={(item) => item.id}
        renderItem={renderTransactionItem}
        getItemLayout={getTransactionItemLayout}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews={true}
        style={{ flex: 1 }}
        contentContainerStyle={[styles.listContent, { paddingBottom: scrollBottom }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            title={t('noRecordsFound')}
            description={t('noTransactionHistory')}
            icon="receipt"
          />
        }
      />
      <ScrollToTopButton visible={showScrollTop} onPress={scrollToTop} />

      {/* ── Transaction Detail Modal ── */}
      <TransactionDetailModal
        visible={selectedTransaction !== null}
        item={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
        onSupport={() => setSelectedTransaction(null)}
        onRetry={() => setSelectedTransaction(null)}
      />
    </SafeAreaView>
  );
}

const getStyles = (colors: any, isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[3],
    paddingBottom: Spacing[4],
    borderBottomWidth: 1,
  },
  headerBackButton: {
    marginRight: Spacing[3],
    padding: Spacing[1],
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
  },
  subtitle: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  txnCountChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[2.5],
    paddingVertical: Spacing[1],
    borderRadius: Radius.full,
  },
  txnCountText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  summaryBanner: {
    flexDirection: 'row',
    marginHorizontal: Spacing[4],
    marginTop: Spacing[4],
    marginBottom: Spacing[2],
    borderRadius: Radius.lg,
    borderWidth: 1,
    paddingVertical: Spacing[4],
    paddingHorizontal: Spacing[2],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  summaryValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  summaryDivider: {
    width: 1,
    alignSelf: 'stretch',
    marginVertical: Spacing[1],
  },
  listContent: {
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[3],
    paddingBottom: Spacing[8],
  },
});
