/**
 * AGS Thangamaligai — Screen: MPIN Reset Success
 *
 * Route: /(auth)/mpin-reset-success
 *
 * Shown after MPIN is successfully reset from the Forgot MPIN flow.
 * Animates in a green checkmark, success message, and a gold CTA.
 */

import React from 'react';
import { StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Href } from 'expo-router';

import { SuccessCard } from '@/components/ui/SuccessCard';
import { useTranslation } from '@/utils/i18n';
import { useTheme } from '@/hooks/useTheme';

export default function MpinResetSuccessScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();

  const handleSignIn = () => {
    // Navigate back to the login screen
    router.replace('/(auth)/login' as Href);
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background.app }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background.app} />

      <SuccessCard
        title={t('mpinResetSuccessTitle')}
        subtitle={t('mpinResetSuccessSubtitle')}
        extraNote={t('mpinResetSuccessExtraNote')}
        ctaLabel={t('signInCta')}
        onCta={handleSignIn}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
