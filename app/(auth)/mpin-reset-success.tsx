/**
 * AGS Thangamaligai — Screen: MPIN Reset Success
 *
 * Route: /(auth)/mpin-reset-success
 *
 * Shown after MPIN is successfully reset from the Forgot MPIN flow.
 * Animates in a green checkmark, success message, and a gold CTA.
 */

import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Href } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SuccessCard } from '@/components/ui/SuccessCard';

export default function MpinResetSuccessScreen() {
  const router = useRouter();

  const handleContinue = () => {
    router.replace('/(auth)/login' as Href);
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <SuccessCard
        title="MPIN reset successful"
        subtitle="Your MPIN has been changed. Please sign in with your new MPIN."
        extraNote="If this wasn't you, contact support immediately."
        ctaLabel="Sign in"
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
