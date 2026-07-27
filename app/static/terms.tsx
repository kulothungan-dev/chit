/**
 * AGS Thangamaligai — Screen: Terms & Conditions
 *
 * Route: /static/terms
 * Displays policy guidelines, savings conditions, maturity, and eligibility rules.
 */

import React, { useCallback } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

// ── Shared UI ────────────────────────────────────────────────────────────────
import { AppHeader, Card } from '@/components/ui';

// ── Theme & Constants ────────────────────────────────────────────────────────
import { useTheme } from '@/hooks/useTheme';
import { useAppSafeArea } from '@/hooks/useAppSafeArea';
import { FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';

export default function TermsAndConditionsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { scrollBottom } = useAppSafeArea();
  const styles = getStyles(colors);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      {/* ── AppHeader ── */}
      <AppHeader
        title="Terms & Conditions"
        variant="brand"
        showBack
        onBackPress={handleBack}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.welcomeText}>
          Welcome to AGS Thangamaligai Savings Schemes. Please read these terms and conditions carefully before enrolling in any of our gold savings plans.
        </Text>

        {/* Clause 1 */}
        <Card variant="default" style={styles.clauseCard}>
          <Text style={styles.clauseTitle}>1. Enrollment & Eligibility</Text>
          <Text style={styles.clauseText}>
            Any individual who is a resident of India is eligible to enroll. Minors can register through a natural parent or guardian. By enrolling, you certify that all information provided (Aadhaar, PAN, and Bank details) is accurate and verifiable.
          </Text>
        </Card>

        {/* Clause 2 */}
        <Card variant="default" style={styles.clauseCard}>
          <Text style={styles.clauseTitle}>2. Monthly Installments</Text>
          <Text style={styles.clauseText}>
            Subscribers must pay their selected monthly installment amount continuously for the designated scheme period (e.g. 11 months). Payments must be made on or before the due date each month. Delayed installments may result in extending the maturity date.
          </Text>
        </Card>

        {/* Clause 3 */}
        <Card variant="default" style={styles.clauseCard}>
          <Text style={styles.clauseTitle}>3. Gold Rate Allocation</Text>
          <Text style={styles.clauseText}>
            For gold weight-based schemes, the gold rate of the day (as displayed in the Rate Chart tab) at the exact timestamp of successful payment confirmation will be used to calculate the gold weight credited to the user ledger.
          </Text>
        </Card>

        {/* Clause 4 */}
        <Card variant="default" style={styles.clauseCard}>
          <Text style={styles.clauseTitle}>4. Maturity & Redemption</Text>
          <Text style={styles.clauseText}>
            Upon successful completion of all installments, the accumulated gold weight can be redeemed for jewelry at any AGS Thangamaligai showroom. Cash refunds or buybacks are strictly prohibited under current Reserve Bank of India gold scheme guidelines.
          </Text>
        </Card>

        {/* Clause 5 */}
        <Card variant="default" style={styles.clauseCard}>
          <Text style={styles.clauseTitle}>5. Making Charges & Taxes</Text>
          <Text style={styles.clauseText}>
            Applicable wastage (VA), making charges, and Goods and Services Tax (GST) (currently 3%) will be levied at the time of final jewelry redemption. Any promotional waivers on making charges are subject to specific campaign rules active during maturity.
          </Text>
        </Card>

        {/* Clause 6 */}
        <Card variant="default" style={styles.clauseCard}>
          <Text style={styles.clauseTitle}>6. Default & Pre-closure</Text>
          <Text style={styles.clauseText}>
            In the event of pre-closure before the maturity date, the customer is eligible to purchase jewelry equal only to the accumulated weight/cash paid. Any accumulated bonus rewards or wastage discounts will be voided.
          </Text>
        </Card>

        {/* Footer info */}
        <Text style={styles.footerNote}>
          AGS Thangamaligai reserves the right to alter, amend, or terminate the scheme rules at any time without prior individual notice.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (colors: any) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background.app,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: Spacing[4],
      paddingTop: Spacing[5],
      // paddingBottom set dynamically via useAppSafeArea
    },
    welcomeText: {
      fontFamily: FontFamily.medium,
      fontSize: FontSize.sm,
      color: colors.text.secondary,
      lineHeight: 20,
      marginBottom: Spacing[4],
    },
    clauseCard: {
      marginBottom: Spacing[4],
      padding: Spacing[4],
      borderWidth: 1,
      borderColor: colors.border.muted,
      borderRadius: Radius.md,
    },
    clauseTitle: {
      fontFamily: FontFamily.bold,
      fontSize: FontSize.sm,
      fontWeight: FontWeight.bold,
      color: colors.brand.primary,
      marginBottom: Spacing[2],
    },
    clauseText: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.sm,
      color: colors.text.primary,
      lineHeight: 20,
    },
    footerNote: {
      fontFamily: FontFamily.regular,
      fontSize: FontSize.xs,
      color: colors.text.muted,
      textAlign: 'center',
      marginTop: Spacing[2],
      lineHeight: 16,
    },
  });
