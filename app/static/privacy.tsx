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
import { useTranslation } from '@/utils/i18n';
import { FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';

export default function PrivacyPolicyScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const styles = getStyles(colors);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      {/* ── AppHeader ── */}
      <AppHeader
        title={t('privacyPolicy')}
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
          {t('privacyWelcome' as any)}
        </Text>

        {/* Clause 1 */}
        <Card variant="default" style={styles.clauseCard}>
          <Text style={styles.clauseTitle}>{t('privacyC1Title' as any)}</Text>
          <Text style={styles.clauseText}>
            {t('privacyC1Text' as any)}
          </Text>
        </Card>

        {/* Clause 2 */}
        <Card variant="default" style={styles.clauseCard}>
          <Text style={styles.clauseTitle}>{t('privacyC2Title' as any)}</Text>
          <Text style={styles.clauseText}>
            {t('privacyC2Text' as any)}
          </Text>
        </Card>

        {/* Clause 3 */}
        <Card variant="default" style={styles.clauseCard}>
          <Text style={styles.clauseTitle}>{t('privacyC3Title' as any)}</Text>
          <Text style={styles.clauseText}>
            {t('privacyC3Text' as any)}
          </Text>
        </Card>

        {/* Clause 4 */}
        <Card variant="default" style={styles.clauseCard}>
          <Text style={styles.clauseTitle}>{t('privacyC4Title' as any)}</Text>
          <Text style={styles.clauseText}>
            {t('privacyC4Text' as any)}
          </Text>
        </Card>

        {/* Footer info */}
        <Text style={styles.footerNote}>
          {t('privacyFooter' as any)}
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
