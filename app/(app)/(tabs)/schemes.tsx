/**
 * AGS Thangamaligai — Screen: My Schemes
 *
 * Route: /(app)/(tabs)/schemes
 * Displays enrolled saving schemes categorized by Active and Completed.
 */

import React, { useState, useCallback, useMemo } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, Text, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

// ── Shared UI ────────────────────────────────────────────────────────────────
import { AppHeader, EmptyState, TransactionCard, TransactionDetailModal, TabSelector } from '@/components/ui';
import type { TransactionItem } from '@/components/ui';

// ── Feature Components ────────────────────────────────────────────────────────
import { SchemeCard } from '@/features/schemes/components/SchemeCard';

// ── Mock Data ─────────────────────────────────────────────────────────────────
import { mockSchemes } from '@/features/schemes/data/schemes.mock';

// ── State Stores ─────────────────────────────────────────────────────────────
import { useUIStore } from '@/stores/uiStore';
import { useTheme } from '@/hooks/useTheme';

// ── Types & Constants ─────────────────────────────────────────────────────────
import { SchemeStatus, Scheme } from '@/types';
import { Colors, Spacing, Radius, FontFamily, FontSize, FontWeight, LetterSpacing } from '@/constants';

// ─── Constants ────────────────────────────────────────────────────────────────

type TabKey = 'ACTIVE' | 'COMPLETED';

const TABS = [
  { key: 'ACTIVE' as TabKey, label: 'Active' },
  { key: 'COMPLETED' as TabKey, label: 'Completed' },
];

const DUMMY_LEDGER: TransactionItem[] = [
  {
    id: 'TXN-908172',
    date: '15 Jun 2026',
    scheme: 'AGS Swarna Sakthi',
    amount: '₹5,000',
    weight: '0.781 g',
    method: 'UPI (GPay)',
    status: 'Success',
  },
  {
    id: 'TXN-897261',
    date: '10 May 2026',
    scheme: 'AGS Swarna Sakthi',
    amount: '₹5,000',
    weight: '0.802 g',
    method: 'NetBanking',
    status: 'Success',
  },
  {
    id: 'TXN-881927',
    date: '12 Apr 2026',
    scheme: 'AGS Swarna Sakthi',
    amount: '₹5,000',
    weight: '0.814 g',
    method: 'Debit Card',
    status: 'Success',
  },
  {
    id: 'TXN-871625',
    date: '15 Mar 2026',
    scheme: 'AGS Swarna Sakthi',
    amount: '₹5,000',
    weight: '0.840 g',
    method: 'UPI (PhonePe)',
    status: 'Success',
  },
  {
    id: 'TXN-861092',
    date: '10 Feb 2026',
    scheme: 'AGS Swarna Sakthi',
    amount: '₹5,000',
    weight: '0.825 g',
    method: 'UPI (GPay)',
    status: 'Failed',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Screen Component
// ─────────────────────────────────────────────────────────────────────────────

export default function MySchemesScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('ACTIVE');

  // Modals state
  const [selectedSchemeForHistory, setSelectedSchemeForHistory] = useState<Scheme | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionItem | null>(null);

  // ── Metrics & Filters ────────────────────────────────────────────────────────

  const totalSchemes = mockSchemes.length;
  const totalInvested = mockSchemes.reduce((sum, s) => sum + s.totalSavedAmount, 0);
  const totalGoldSaved = mockSchemes.reduce((sum, s) => sum + s.totalWeightSaved, 0);

  const filteredSchemes = useMemo(() => {
    return mockSchemes.filter((scheme) => scheme.status === activeTab);
  }, [activeTab]);

  const schemeTransactions = useMemo(() => {
    if (!selectedSchemeForHistory) return [];
    return DUMMY_LEDGER.map((t, idx) => ({
      ...t,
      scheme: selectedSchemeForHistory.name,
      amount: `₹${selectedSchemeForHistory.monthlyInstalment.toLocaleString('en-IN')}`,
      weight: `${(selectedSchemeForHistory.monthlyInstalment / 7200).toFixed(3)} g`,
      id: `${selectedSchemeForHistory.schemeId}-TXN-${idx}`,
    }));
  }, [selectedSchemeForHistory]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handlePayPress = useCallback((scheme: Scheme) => {
    console.log('Initiating payment for scheme:', scheme.schemeId);
    // Future payment flow entry
  }, []);

  const handleHistoryPress = useCallback((scheme: Scheme) => {
    setSelectedSchemeForHistory(scheme);
  }, []);

  const handleMenuPress = useCallback(() => {
    useUIStore.getState().openDrawer();
  }, []);

  const handleTabChange = useCallback((key: TabKey) => {
    setActiveTab(key);
  }, []);

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      {/* ── AppHeader ── */}
      <AppHeader
        title=""
        variant="transparent"
        showMenu
        showNotification
        notificationCount={2}
        onMenuPress={handleMenuPress}
        onNotificationPress={() => console.log('notifs')}
      />

      <View style={styles.container}>
        {/* ── Screen Header ── */}
        <View style={styles.screenHeaderContainer}>
          <Text style={styles.subHeaderTitle}>SAVINGS, SIMPLIFIED</Text>
          <Text style={styles.headerTitle}>My Schemes</Text>
          <Text style={styles.headerSubtitle}>Track every chit and gold plan in one place</Text>
        </View>

        {/* ── Metrics Row ── */}
        <View style={styles.metricsContainer}>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{totalSchemes}</Text>
            <Text style={styles.metricLabel}>Total Schemes</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>₹{totalInvested.toLocaleString('en-IN')}</Text>
            <Text style={styles.metricLabel}>Total Invested</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{totalGoldSaved.toFixed(3)}g</Text>
            <Text style={styles.metricLabel}>Gold Saved</Text>
          </View>
        </View>

        {/* ── Tab Selector ── */}
        <TabSelector
          tabs={TABS}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          style={styles.tabSelector}
        />

        {/* ── Schemes List ── */}
        <FlatList
          data={filteredSchemes}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <SchemeCard
              scheme={item}
              onPayPress={handlePayPress}
              onHistoryPress={handleHistoryPress}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              title="No record found"
              description={
                activeTab === 'ACTIVE'
                  ? 'You are not enrolled in any gold savings scheme currently.'
                  : 'Your completed schemes will appear here once your tenure is closed.'
              }
              icon="folder-open-outline"
            />
          }
        />
      </View>

      {/* ── Payment History Modal ── */}
      <Modal
        visible={selectedSchemeForHistory !== null}
        transparent={false}
        animationType="slide"
        onRequestClose={() => setSelectedSchemeForHistory(null)}
      >
        {selectedSchemeForHistory && (
          <SafeAreaView style={[styles.ledgerFullScreenContainer, { backgroundColor: colors.background.app }]}>
            {/* Header */}
            <View style={[styles.ledgerFullHeader, { borderBottomColor: colors.border.muted }]}>
              <TouchableOpacity
                onPress={() => setSelectedSchemeForHistory(null)}
                style={styles.ledgerHeaderBackButton}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                accessibilityRole="button"
                accessibilityLabel="Close Payment History"
              >
                <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text.primary} />
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={styles.ledgerFullTitle}>Payment History</Text>
                <Text style={[styles.ledgerFullSubtitle, { color: colors.text.secondary }]}>
                  {selectedSchemeForHistory.schemeId} — {selectedSchemeForHistory.name}
                </Text>
              </View>
              {/* Transaction Count Chip */}
              <View style={[styles.txnCountChip, { backgroundColor: colors.background.muted }]}>
                <MaterialCommunityIcons name="receipt" size={13} color={colors.brand.primary} style={{ marginRight: 4 }} />
                <Text style={[styles.txnCountText, { color: colors.brand.primary }]}>
                  {schemeTransactions.length} txns
                </Text>
              </View>
            </View>

            {/* Summary Banner */}
            <View style={[styles.historySummaryBanner, { backgroundColor: colors.background.elevated, borderColor: colors.border.muted }]}>
              {/* Total Paid */}
              <View style={styles.historySummaryItem}>
                <MaterialCommunityIcons name="cash-multiple" size={20} color={colors.brand.primary} style={{ marginBottom: 4 }} />
                <Text style={[styles.historySummaryLabel, { color: colors.text.muted }]}>Total Paid</Text>
                <Text style={[styles.historySummaryValue, { color: colors.brand.primary }]}>
                  ₹{selectedSchemeForHistory.totalSavedAmount.toLocaleString('en-IN')}
                </Text>
              </View>
              {/* Divider */}
              <View style={[styles.historySummaryDivider, { backgroundColor: colors.border.muted }]} />
              {/* Gold Earned */}
              <View style={styles.historySummaryItem}>
                <MaterialCommunityIcons name="gold" size={20} color={Colors.gold.gold} style={{ marginBottom: 4 }} />
                <Text style={[styles.historySummaryLabel, { color: colors.text.muted }]}>Gold Earned</Text>
                <Text style={[styles.historySummaryValue, { color: Colors.gold.gold }]}>
                  {selectedSchemeForHistory.totalWeightSaved.toFixed(3)} g
                </Text>
              </View>
              {/* Divider */}
              <View style={[styles.historySummaryDivider, { backgroundColor: colors.border.muted }]} />
              {/* Successful */}
              <View style={styles.historySummaryItem}>
                <MaterialCommunityIcons name="check-circle-outline" size={20} color={Colors.semantic.success} style={{ marginBottom: 4 }} />
                <Text style={[styles.historySummaryLabel, { color: colors.text.muted }]}>Successful</Text>
                <Text style={[styles.historySummaryValue, { color: Colors.semantic.success }]}>
                  {schemeTransactions.filter(t => t.status === 'Success').length}/{schemeTransactions.length}
                </Text>
              </View>
            </View>

            {/* Transaction List */}
            <FlatList
              data={schemeTransactions}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TransactionCard
                  item={item}
                  onPress={(txn) => setSelectedTransaction(txn)}
                />
              )}
              style={{ flex: 1 }}
              contentContainerStyle={styles.historyListContent}
              showsVerticalScrollIndicator={false}
            />
          </SafeAreaView>
        )}
      </Modal>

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

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const getStyles = (colors: any) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background.app,
  },
  container: {
    flex: 1,
  },
  screenHeaderContainer: {
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[2],
    paddingBottom: Spacing[4],
  },
  subHeaderTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semiBold,
    color: Colors.gold.gold,
    textTransform: 'uppercase',
    letterSpacing: LetterSpacing.widest,
    marginBottom: Spacing[1.5],
  },
  headerTitle: {
    fontFamily: FontFamily.displayBold,
    fontSize: 28,
    color: colors.text.primary,
    marginBottom: Spacing[1.5],
  },
  headerSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: colors.text.muted,
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing[4],
    marginBottom: Spacing[5],
    gap: Spacing[3],
  },
  metricCard: {
    flex: 1,
    backgroundColor: colors.background.elevated,
    borderWidth: 1,
    borderColor: colors.border.default,
    borderRadius: Radius.md,
    paddingVertical: Spacing[3],
    paddingHorizontal: Spacing[2],
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.gold.gold,
    marginBottom: 4,
  },
  metricLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
    color: colors.text.muted,
    textAlign: 'center',
  },
  tabSelector: {
    marginHorizontal: Spacing[4],
    marginBottom: Spacing[3],
  },
  listContent: {
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[3],
    paddingBottom: Spacing[6],
  },
  ledgerFullScreenContainer: {
    flex: 1,
  },
  ledgerFullHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[4],
    borderBottomWidth: 1,
  },
  ledgerHeaderBackButton: {
    marginRight: Spacing[3.5],
  },
  ledgerFullTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
  },
  ledgerFullSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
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
  historySummaryBanner: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: Radius.md,
    marginHorizontal: Spacing[4],
    marginVertical: Spacing[4],
    paddingVertical: Spacing[3.5],
  },
  historySummaryItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historySummaryDivider: {
    width: 1,
    height: '60%',
    alignSelf: 'center',
  },
  historySummaryLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  historySummaryValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  historyListContent: {
    paddingHorizontal: Spacing[4],
    paddingBottom: Spacing[6],
  },
});
