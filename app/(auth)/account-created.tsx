/**
 * AGS Thangamaligai — Screen: Account Created
 *
 * Route: /(auth)/account-created
 *
 * Shown after MPIN is set and account registration is complete.
 * Animates in a green checkmark, success message, and a gold CTA.
 *
 * Components used:
 *   <SuccessCard /> — animated checkmark + title + subtitle + CTA
 */

import React, { useEffect } from 'react';
import { StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Href } from 'expo-router';

import { SuccessCard } from '@/components/ui/SuccessCard';
import { useAuthStore } from '@/stores/authStore';
import { useTranslation } from '@/utils/i18n';
import { useUIStore } from '@/stores/uiStore';

export default function AccountCreatedScreen() {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const storeLogin = useAuthStore((s) => s.login);
  const draftUser  = useAuthStore((s) => s.user);
  const { t } = useTranslation();

  useEffect(() => {
    // If already logged in or not completed signup correctly, fallback
    if (token || !draftUser?.phone) {
      return;
    }
    // Perform auto-login with draft data in memory
    storeLogin('stub-token', {
      id: '1',
      name: draftUser?.name || 'New User',
      phone: draftUser?.phone || '',
      email: draftUser?.email || '',
      address: draftUser?.address || '',
      city: draftUser?.city || '',
      state: draftUser?.state || '',
      pincode: draftUser?.pincode || '',
      dob: draftUser?.dob || '',
      anniversaryDate: draftUser?.anniversaryDate || '',
      aadhaarNumber: draftUser?.aadhaarNumber || '',
      panNumber: draftUser?.panNumber || '',
      preferredLanguage: useUIStore.getState().language,
    });
  }, [draftUser, storeLogin, token]);

  const handleContinue = () => {
    // Navigate straight into the app (protected tabs)
    router.replace('/(app)/(tabs)' as Href);
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <SuccessCard
        title={t('accountCreatedTitle')}
        subtitle={t('accountCreatedSubtitle')}
        ctaLabel={t('continueToDashboard')}
        onCta={handleContinue}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});
