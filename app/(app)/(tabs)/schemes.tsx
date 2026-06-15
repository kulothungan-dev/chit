/**
 * AGS Thangamaligai — Screen: My Schemes
 *
 * Route: /(app)/(tabs)/schemes
 * Displays enrolled saving schemes categorized by Active and Completed.
 */

import React, { useState, useCallback, useMemo } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

// ── Shared UI ────────────────────────────────────────────────────────────────
import { AppHeader, TabSelector, EmptyState } from '@/components/ui';

// ── Feature Components ────────────────────────────────────────────────────────
import { SchemeCard } from '@/features/schemes/components/SchemeCard';

// ── Mock Data ─────────────────────────────────────────────────────────────────
import { mockSchemes } from '@/features/schemes/data/schemes.mock';

// ── State Stores ─────────────────────────────────────────────────────────────
import { useUIStore } from '@/stores/uiStore';
import { useTheme } from '@/hooks/useTheme';

// ── Types & Constants ─────────────────────────────────────────────────────────
import { SchemeStatus, Scheme } from '@/types';
import { Colors, Spacing } from '@/constants';

// ─── Constants ────────────────────────────────────────────────────────────────

type TabKey = 'ACTIVE' | 'COMPLETED';

const TABS = [
  { key: 'ACTIVE' as TabKey, label: 'Active Schemes' },
  { key: 'COMPLETED' as TabKey, label: 'Completed' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Screen Component
// ─────────────────────────────────────────────────────────────────────────────

export default function MySchemesScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('ACTIVE');

  // ── Filters ─────────────────────────────────────────────────────────────────

  const filteredSchemes = useMemo(() => {
    return mockSchemes.filter((s) => {
      if (activeTab === 'ACTIVE') {
        return s.status === SchemeStatus.ACTIVE;
      }
      return s.status === SchemeStatus.COMPLETED;
    });
  }, [activeTab]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleBackPress = useCallback(() => {
    router.back();
  }, [router]);

  const handlePayPress = useCallback((scheme: Scheme) => {
    console.log('Initiating payment for scheme:', scheme.schemeId);
    // Future payment flow entry
  }, []);

  const handleCardPress = useCallback((scheme: Scheme) => {
    console.log('Navigate to scheme detail:', scheme.id);
    // router.push({ pathname: '/(app)/schemes/[id]', params: { id: scheme.id } });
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
        title="My Schemes"
        variant="brand"
        showMenu
        showNotification
        notificationCount={2}
        onMenuPress={handleMenuPress}
        onNotificationPress={() => console.log('notifs')}
      />

      <View style={styles.container}>
        {/* ── Tab Switcher ── */}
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
              onCardPress={handleCardPress}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              title={
                activeTab === 'ACTIVE'
                  ? 'No Active Schemes'
                  : 'No Completed Schemes'
              }
              description={
                activeTab === 'ACTIVE'
                  ? 'You are not enrolled in any gold savings scheme currently. Join today to build your gold wealth!'
                  : 'Your completed schemes will appear here once your tenure is successfully closed.'
              }
              icon={activeTab === 'ACTIVE' ? 'piggy-bank-outline' : 'folder-outline'}
              actionLabel={activeTab === 'ACTIVE' ? 'Explore Schemes' : undefined}
              onActionPress={
                activeTab === 'ACTIVE'
                  ? () => console.log('Explore schemes pressed')
                  : undefined
              }
            />
          }
        />
      </View>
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
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[4],
  },
  tabSelector: {
    marginBottom: Spacing[3],
  },
  listContent: {
    paddingBottom: Spacing[6],
  },
});
