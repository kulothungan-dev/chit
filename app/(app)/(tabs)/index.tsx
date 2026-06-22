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
import { SchemeTypeCard } from '../../../src/features/home/components/SchemeTypeCard';
import { CertificationBanner } from '../../../src/features/home/components/CertificationBanner';

// ── Mock Data ─────────────────────────────────────────────────────────────────
import {
  mockCurrentRates,
  mockBanners,
  mockSchemeCategories,
  mockCertification,
} from '../../../src/features/home/data/home.mock';

// ── State Stores ─────────────────────────────────────────────────────────────
import { useUIStore } from '../../../src/stores/uiStore';
import { useRateStore } from '../../../src/stores/rateStore';

// ── Types ─────────────────────────────────────────────────────────────────────
import type { SchemeCategory } from '../../../src/features/home/types/home.types';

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

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleMenuPress = useCallback(() => {
    useUIStore.getState().openDrawer();
  }, []);

  const handleNotificationPress = useCallback(() => {
    console.log('open notifications');
  }, []);

  const handleSchemeTypePress = useCallback((category: SchemeCategory) => {
    router.push({
      pathname: '/(app)/scheme-details',
      params: { type: category.type, name: category.name }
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

          <View style={styles.schemeRow}>
            {mockSchemeCategories.map((cat, idx) => (
              <React.Fragment key={cat.id}>
                {idx > 0 && <View style={styles.schemeGap} />}
                <SchemeTypeCard data={cat} onPress={handleSchemeTypePress} />
              </React.Fragment>
            ))}
          </View>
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
  schemeRow: {
    flexDirection: 'row',
  },
  schemeGap: {
    width: Spacing[3],
  },
});
