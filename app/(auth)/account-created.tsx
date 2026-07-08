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

import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Href } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SuccessCard } from '@/components/ui/SuccessCard';
import { useAuthStore } from '@/stores/authStore';

export default function AccountCreatedScreen() {
  const router     = useRouter();
  const storeLogin = useAuthStore((s) => s.login);

  const handleContinue = () => {
    // Get details entered during signup/personal details/KYC
    const draftUser = useAuthStore.getState().user;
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
    });
    router.replace('/(app)/(tabs)' as Href);
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <SuccessCard
        title={'Account Created\nSuccessfully!'}
        subtitle="Welcome to AGS Thangamaligai. Your journey to secure gold savings begins now."
        ctaLabel="Continue to Dashboard"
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
