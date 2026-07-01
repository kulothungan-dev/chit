/**
 * AGS Thangamaligai — Screen: Home Dashboard
 *
 * Route: /(app)/(tabs)/index
 *
 * Sections (top → bottom):
 *  1. AppHeader       — brand crimson, menu + bell
 *  2. Last Updated    — rate freshness timestamp
 *  3. Rate Row        — Gold Rate + Silver Rate side-by-side
 *  4. Banner Carousel — jewellery hero banners
 *  5. Saving Schemes  — section header + Flexi / Fixed cards
 *  6. Certification   — 100% Certified strip with FAB
 */

import React, { useCallback, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

// ── Shared UI ────────────────────────────────────────────────────────────────
import { AppHeader } from '../../../src/components/ui';
import { useTheme } from '../../../src/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';

// ── Feature Components ────────────────────────────────────────────────────────
import { RateCard } from '../../../src/features/home/components/RateCard';
import { BannerCarousel } from '../../../src/features/home/components/BannerCarousel';
import { SavingSchemeCard } from '../../../src/features/home/components/SavingSchemeCard';
import { CertificationBanner } from '../../../src/features/home/components/CertificationBanner';

// ── Mock Data ─────────────────────────────────────────────────────────────────
import {
  mockCurrentRates,
  mockBanners,
  mockSavingSchemes,
  mockCertification,
} from '../../../src/features/home/data/home.mock';

// ── State Stores ─────────────────────────────────────────────────────────────
import { useUIStore } from '../../../src/stores/uiStore';
import { useRateStore } from '../../../src/stores/rateStore';

// ── Types ─────────────────────────────────────────────────────────────────────
import type { SavingSchemeProduct } from '../../../src/features/home/types/home.types';

// ── Design Tokens ─────────────────────────────────────────────────────────────
import {
  Colors,
  FontFamily,
  FontSize,
  FontWeight,
  Spacing,
} from '../../../src/constants';

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
function formatLastUpdated(isoString: string): string {
  try {
    const date = new Date(isoString);
    return `Last Updated @ ${date.toLocaleDateString('en-IN', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })} ${date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })}`;
  } catch {
    return 'Last Updated —';
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Screen Component
// ─────────────────────────────────────────────────────────────────────────────
export default function HomeDashboard() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const styles = getStyles(colors);

  // Calculate dynamic dimensions for snapping carousel
  const cardWidth = width * 0.84; // Card takes 84% screen width
  const cardGap = 14;            // Gap between cards
  const snapToInterval = cardWidth + cardGap;

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleMenuPress = useCallback(() => {
    useUIStore.getState().openDrawer();
  }, []);

  const handleNotificationPress = useCallback(() => {
    console.log('open notifications');
  }, []);

  const handleSavingSchemePress = useCallback((product: SavingSchemeProduct) => {
    router.push({
      pathname: '/(app)/scheme-details',
      params: { type: product.type, name: product.name }
    });
  }, [router]);

  // ── Translation Hook ─────────────────────────────────────────────────────
  const { t } = useTranslation();

  const { currentRates, simulateFluctuation } = useRateStore();

  useEffect(() => {
    // Fluctuate rates every 6 seconds to simulate live rate tracking
    const interval = setInterval(() => {
      simulateFluctuation();
    }, 6000);
    return () => clearInterval(interval);
  }, [simulateFluctuation]);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      {/* ── Header ── */}
      <AppHeader
        title={t('homeTitle')}
        subtitle={t('homeSubtitle')}
        variant="brand"
        showMenu
        showNotification
        notificationCount={2}
        onMenuPress={handleMenuPress}
        onNotificationPress={handleNotificationPress}
      />

      {/* ── Scrollable Content ── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Spacing[8] },
        ]}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews
      >
        {/* ── 1. Last Updated ── */}
        <Text style={styles.lastUpdated}>
          {formatLastUpdated(currentRates.lastUpdatedAt)}
        </Text>

        {/* ── 2. Rate Row ── */}
        <View style={styles.rateRow}>
          <RateCard data={currentRates.gold} />
          <View style={styles.rateGap} />
          <RateCard data={currentRates.silver} />
        </View>

        {/* ── 3. Banner Carousel ── */}
        <BannerCarousel banners={mockBanners} />

        {/* ── 4. Saving Schemes Section ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('savingSchemes')}</Text>
          <Text style={styles.sectionSubtitle}>{t('selectSchemePrompt')}</Text>

          <FlatList
            data={mockSavingSchemes}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={snapToInterval}
            decelerationRate="fast"
            snapToAlignment="start"
            style={styles.schemeFlatList}
            contentContainerStyle={styles.schemeScrollList}
            ItemSeparatorComponent={() => <View style={{ width: cardGap }} />}
            renderItem={({ item }) => (
              <SavingSchemeCard
                scheme={item}
                onPress={handleSavingSchemePress}
                width={cardWidth}
              />
            )}
          />
        </View>

        {/* ── 5. Certification Banner ── */}
        <CertificationBanner data={mockCertification} />
      </ScrollView>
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

  // ── Scroll ──
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[3],
    gap: Spacing[4],
  },

  // ── Last Updated ──
  lastUpdated: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: colors.text.muted,
    textAlign: 'center',
    letterSpacing: 0.2,
  },

  // ── Rate Row ──
  rateRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  rateGap: {
    width: Spacing[3],
  },

  // ── Saving Schemes ──
  section: {
    gap: Spacing[3],
  },
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
    letterSpacing: 0.2,
  },
  sectionSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: colors.text.muted,
    marginTop: -Spacing[2],
  },
  schemeFlatList: {
    marginHorizontal: -Spacing[4],
  },
  schemeScrollList: {
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[1.5],
  },
});
