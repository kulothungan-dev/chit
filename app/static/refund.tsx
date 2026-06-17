/**
 * AGS Thangamaligai — Screen: Refund Policy
 *
 * Route: /static/refund
 * Displays refund policies, pre-closure details, and transaction claim conditions.
 */

import React, { useCallback } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

// ── Shared UI ────────────────────────────────────────────────────────────────
import { AppHeader, Card } from '@/components/ui';

// ── Theme & Constants ────────────────────────────────────────────────────────
import { useTheme } from '@/hooks/useTheme';
import { FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';

export default function RefundPolicyScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = getStyles(colors);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      {/* ── AppHeader ── */}
      <AppHeader
        title="Refund Policy"
        variant="brand"
        showBack
        onBackPress={handleBack}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.welcomeText}>
          Thank you for choosing AGS Thangamaligai. Please read our Refund & Cancellation policies carefully to understand rules regarding scheme pre-closures, payment defaults, and gold redemption.
        </Text>

        {/* Clause 1 */}
        <Card variant="default" style={styles.clauseCard}>
          <Text style={styles.clauseTitle}>1. Gold Savings Plan Cancellations</Text>
          <Text style={styles.clauseText}>
            Enrolled gold savings plans cannot be cancelled for cash. In accordance with Reserve Bank of India (RBI) guidelines, accumulated gold weight or deposits cannot be refunded as cash under any circumstances. All schemes must be redeemed in the form of gold/silver jewelry at our showrooms upon maturity.
          </Text>
        </Card>

        {/* Clause 2 */}
        <Card variant="default" style={styles.clauseCard}>
          <Text style={styles.clauseTitle}>2. Double Payment & Technical Errors</Text>
          <Text style={styles.clauseText}>
            In the event of a technical glitch causing a duplicate debit for the same installment cycle, the excess amount will be refunded directly to the customer's original payment method (bank account/UPI) within 5 to 7 working days. Users can submit payment logs and transaction IDs to support.
          </Text>
        </Card>

        {/* Clause 3 */}
        <Card variant="default" style={styles.clauseCard}>
          <Text style={styles.clauseTitle}>3. Pre-Closure Policy</Text>
          <Text style={styles.clauseText}>
            If you wish to close your scheme before the designated maturity period (e.g. before 11 months), you may purchase jewelry equivalent to the accumulated cash or gold weight credited to your account up to that date. However, no promotional benefits, bonus months, or wastage discounts will apply.
          </Text>
        </Card>

        {/* Clause 4 */}
        <Card variant="default" style={styles.clauseCard}>
          <Text style={styles.clauseTitle}>4. Non-Refundable Charges</Text>
          <Text style={styles.clauseText}>
            GST, gateway processing fees, and standard bank transaction charges levied during monthly installments are strictly non-refundable and will not be credited back during pre-closure or redemption adjustments.
          </Text>
        </Card>

        {/* Footer info */}
        <Text style={styles.footerNote}>
          For refund queries or transaction dispute resolutions, please write to us at support@agsthangamaligai.com with your registered Member ID.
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
      paddingBottom: Spacing[8],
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
