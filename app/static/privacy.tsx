/**
 * AGS Thangamaligai — Screen: Privacy Policy
 *
 * Route: /static/privacy
 * Displays guidelines regarding user data security, information sharing, and encryption standards.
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

export default function PrivacyPolicyScreen() {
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
        title="Privacy Policy"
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
          AGS Thangamaligai values your trust and is committed to protecting your privacy. This policy outlines what personal information we collect, how we protect it, and your data rights.
        </Text>

        {/* Clause 1 */}
        <Card variant="default" style={styles.clauseCard}>
          <Text style={styles.clauseTitle}>1. Information We Collect</Text>
          <Text style={styles.clauseText}>
            We collect personal identity information such as your name, email address, phone number, physical address, and government-issued credentials (Aadhaar and PAN details) necessary for KYC validation. All bank details and transaction histories are strictly stored securely.
          </Text>
        </Card>

        {/* Clause 2 */}
        <Card variant="default" style={styles.clauseCard}>
          <Text style={styles.clauseTitle}>2. How We Use Your Data</Text>
          <Text style={styles.clauseText}>
            Your information is used to manage your savings schemes, allocate monthly gold weight credits based on prevailing rates, process secure payments, issue invoices, and complete showroom redemption verifications. We do not sell or trade your data.
          </Text>
        </Card>

        {/* Clause 3 */}
        <Card variant="default" style={styles.clauseCard}>
          <Text style={styles.clauseTitle}>3. Security & Encryption</Text>
          <Text style={styles.clauseText}>
            We employ industry-standard SSL/TLS encryption protocols to protect your personal details and payment routes. Profile image uploads are managed through authenticated secure storage, and database access is locked to authorized system personnel only.
          </Text>
        </Card>

        {/* Clause 4 */}
        <Card variant="default" style={styles.clauseCard}>
          <Text style={styles.clauseTitle}>4. Account Deletion</Text>
          <Text style={styles.clauseText}>
            You can request permanent account deletion via the App settings. Upon validation, all of your associated personal records, KYC details, bank fields, and saving ledgers will be permanently deleted from our active databases.
          </Text>
        </Card>

        {/* Footer info */}
        <Text style={styles.footerNote}>
          We may update our Privacy Policy periodically. For queries on data security, contact us at privacy@agsthangamaligai.com.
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
