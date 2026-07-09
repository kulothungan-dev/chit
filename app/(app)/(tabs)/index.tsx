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
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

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
import { useRateStore } from '../../../src/stores/rateStore';
import { useSchemeStore } from '../../../src/stores/schemeStore';

// ── Types ─────────────────────────────────────────────────────────────────────
import type { SavingSchemeProduct } from '../../../src/features/home/types/home.types';

// ── Design Tokens ─────────────────────────────────────────────────────────────
import {
  Colors,
  FontFamily,
  FontSize,
  FontWeight,
  Spacing,
  Radius,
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
  const { colors, isDark } = useTheme();
  const styles = getStyles(colors, isDark);

  // Calculate dynamic dimensions for snapping carousel
  const cardWidth = width * 0.84; // Card takes 84% screen width
  const cardGap = 14;            // Gap between cards
  const snapToInterval = cardWidth + cardGap;

  // Retrieve schemes and payments
  const rawSchemes = useSchemeStore((state) => state.schemes);
  const payments = useSchemeStore((state) => state.payments);

  const activeSchemes = rawSchemes.filter(s => {
    const entry = payments[s.schemeId];
    const additionalPaid = entry?.additionalPaid ?? 0;
    const effectiveMonthsCompleted = s.monthsCompleted + additionalPaid;
    if (s.status === 'COMPLETED') return false;
    return effectiveMonthsCompleted < s.totalMonths;
  });

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleNotificationPress = useCallback(() => {
    console.log('open notifications');
  }, []);

  const handleSavingSchemePress = useCallback((product: SavingSchemeProduct) => {
    router.push({
      pathname: '/(app)/scheme-details',
      params: { type: product.type, name: product.name }
    });
  }, [router]);

  const handlePayPress = useCallback((scheme: any) => {
    router.push({
      pathname: '/(app)/pay',
      params: {
        schemeId: scheme.schemeId,
        schemeName: scheme.name,
        amount: String(scheme.monthlyInstalment),
        dueDate: scheme.nextDueDate,
      },
    } as any);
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
        showNotification
        notificationCount={2}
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

        {/* ── 3.5 Active Chit Scheme / Onboarding Summary Card ── */}
        {activeSchemes.length > 0 ? (
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <View style={styles.summaryTitleCol}>
                <Text style={styles.summaryTitleLabel}>ACTIVE ENROLLMENT</Text>
                <Text style={styles.summarySchemeName} numberOfLines={1}>
                  {activeSchemes[0].name}
                </Text>
                <Text style={styles.summarySchemeId}>
                  ID: {activeSchemes[0].schemeId}
                </Text>
              </View>
              <View style={styles.goldBadge}>
                <MaterialCommunityIcons name="gold" size={18} color="#C89B3C" />
                <Text style={styles.goldBadgeText}>Active Chit</Text>
              </View>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.metricsRow}>
              <View style={styles.metricItem}>
                <Text style={styles.metricItemLabel}>GOLD BALANCE</Text>
                <Text style={styles.metricItemValue}>
                  {(() => {
                    const entry = payments[activeSchemes[0].schemeId];
                    const additionalPaid = entry?.additionalPaid ?? 0;
                    const successAttempts = entry?.attempts?.filter(a => a.status === 'Success') ?? [];
                    const extraWeightFromAttempts = successAttempts.reduce((sum, a) => {
                      const w = (a as any).weightRaw ?? ((a as any).amountRaw ? (a as any).amountRaw / 7200 : 0);
                      return sum + w;
                    }, 0);
                    const extraWeight = extraWeightFromAttempts > 0
                      ? extraWeightFromAttempts
                      : (additionalPaid * activeSchemes[0].monthlyInstalment) / 7200;
                    return (activeSchemes[0].totalWeightSaved + extraWeight).toFixed(3);
                  })()}g
                </Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricItemLabel}>TOTAL INVESTED</Text>
                <Text style={styles.metricItemValue}>
                  ₹{(
                    activeSchemes[0].totalSavedAmount +
                    (payments[activeSchemes[0].schemeId]?.additionalPaid ?? 0) *
                      activeSchemes[0].monthlyInstalment
                  ).toLocaleString('en-IN')}
                </Text>
              </View>
            </View>

            <View style={styles.dueAlertBox}>
              <View style={{ flex: 1 }}>
                <Text style={styles.dueBoxLabel}>NEXT INSTALMENT</Text>
                <Text style={styles.dueBoxValue}>
                  ₹{activeSchemes[0].monthlyInstalment.toLocaleString('en-IN')} due
                </Text>
                <Text style={styles.dueBoxDate}>
                  Before {new Date(activeSchemes[0].nextDueDate.split('T')[0]).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.payBtn}
                onPress={() => handlePayPress(activeSchemes[0])}
                activeOpacity={0.8}
              >
                <Text style={styles.payBtnText}>Pay Due</Text>
                <MaterialCommunityIcons name="arrow-right" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.welcomeCard}>
            <View style={styles.welcomeInfo}>
              <Text style={styles.welcomeTitle}>Start Saving Gold Today</Text>
              <Text style={styles.welcomeSubtitle}>
                Enroll in a flexible gold chit scheme and get up to 100% discount on making charges.
              </Text>
            </View>
            <TouchableOpacity
              style={styles.enrollBtn}
              onPress={() => {
                router.push('/(app)/(tabs)/schemes');
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.enrollBtnText}>Explore Schemes</Text>
            </TouchableOpacity>
          </View>
        )}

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

const getStyles = (colors: any, isDark: boolean) => StyleSheet.create({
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

  // ── Enrolled Schemes Cards ──
  summaryCard: {
    backgroundColor: isDark ? '#1A1A1A' : '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E5D5C5',
    borderRadius: Radius.lg,
    padding: Spacing[4],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  summaryTitleCol: {
    flex: 1,
  },
  summaryTitleLabel: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    color: '#888888',
    letterSpacing: 0.5,
  },
  summarySchemeName: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: colors.text.primary,
    marginTop: 2,
  },
  summarySchemeId: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: colors.text.secondary,
    marginTop: 1,
  },
  goldBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(200, 155, 60, 0.1)',
    paddingHorizontal: Spacing[2],
    paddingVertical: Spacing[1],
    borderRadius: 6,
    gap: 4,
  },
  goldBadgeText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    color: '#C89B3C',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#E5D5C5',
    marginVertical: Spacing[3],
  },
  metricsRow: {
    flexDirection: 'row',
    gap: Spacing[6],
    marginBottom: Spacing[3],
  },
  metricItem: {
    flex: 1,
  },
  metricItemLabel: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    color: '#888888',
    letterSpacing: 0.5,
  },
  metricItemValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: colors.text.primary,
    marginTop: 2,
  },
  dueAlertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDark ? '#2C2215' : '#FCF8F2',
    borderWidth: 1,
    borderColor: '#F3E5D8',
    padding: Spacing[3],
    borderRadius: Radius.md,
    gap: Spacing[2],
  },
  dueBoxLabel: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    color: '#C89B3C',
    letterSpacing: 0.5,
  },
  dueBoxValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    color: colors.text.primary,
    marginTop: 1,
  },
  dueBoxDate: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: colors.text.muted,
    marginTop: 1,
  },
  payBtn: {
    backgroundColor: '#C89B3C',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[2],
    borderRadius: 8,
    gap: 4,
  },
  payBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    color: '#FFFFFF',
  },
  welcomeCard: {
    backgroundColor: '#C89B3C',
    borderRadius: Radius.lg,
    padding: Spacing[4],
    gap: Spacing[3],
  },
  welcomeInfo: {
    gap: 2,
  },
  welcomeTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    color: '#FFFFFF',
  },
  welcomeSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 16,
  },
  enrollBtn: {
    backgroundColor: '#FFFFFF',
    paddingVertical: Spacing[2],
    paddingHorizontal: Spacing[4],
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  enrollBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    color: '#C89B3C',
  },
});
