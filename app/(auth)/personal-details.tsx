/**
 * AGS Thangamaligai — Screen: Personal Details (Step 1 of 3)
 *
 * Route: /(auth)/personal-details
 *
 * Collects the user's full name, address, and email address.
 * All fields are grouped inside a card with a subtle border.
 *
 * Components used:
 *   <StepProgressHeader /> — "STEP 1 OF 3" + title + subtitle
 *   <Input />              — each form field with icon
 *   <AuthButton />         — "Continue" gold CTA
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Href } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { FontFamily, Spacing, Radius } from '@/constants';
import { StepProgressHeader } from '@/components/ui/StepProgressHeader';
import { Input } from '@/components/ui/Input';
import { AuthButton } from '@/components/ui/AuthButton';

const GOLD = '#C89B3C';

export default function PersonalDetailsScreen() {
  const router = useRouter();

  const [fullName, setFullName]   = useState('');
  const [address, setAddress]     = useState('');
  const [email, setEmail]         = useState('');
  const [errors, setErrors]       = useState<Record<string, string>>({});
  const [loading, setLoading]     = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!fullName.trim())  e.fullName = 'Full name is required';
    if (!address.trim())   e.address  = 'Address is required';
    if (!email.trim())     e.email    = 'Email address is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email address';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleContinue = () => {
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push('/(auth)/kyc-details' as Href);
    }, 800);
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Back button */}
      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => router.back()}
        activeOpacity={0.7}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <MaterialCommunityIcons name="arrow-left" size={22} color="#444444" />
      </TouchableOpacity>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Step header ── */}
          <StepProgressHeader
            step={1}
            total={3}
            title={'Tell us about\nyourself'}
            subtitle="Your basic details for account creation."
          />

          {/* ── Form card ── */}
          <View style={styles.card}>
            <Input
              label="FULL NAME"
              placeholder="Enter full name"
              value={fullName}
              onChangeText={(v) => { setFullName(v); setErrors((e) => ({ ...e, fullName: '' })); }}
              leftIcon="account-outline"
              leftIconLibrary="MCI"
              autoCapitalize="words"
              error={errors.fullName}
              containerStyle={styles.fieldLast}
            />

            <Input
              label="ADDRESS"
              placeholder="House no, street, city"
              value={address}
              onChangeText={(v) => { setAddress(v); setErrors((e) => ({ ...e, address: '' })); }}
              leftIcon="map-marker-outline"
              leftIconLibrary="MCI"
              autoCapitalize="sentences"
              error={errors.address}
              containerStyle={styles.fieldLast}
            />

            <Input
              label="EMAIL ADDRESS"
              placeholder="you@email.com"
              value={email}
              onChangeText={(v) => { setEmail(v); setErrors((e) => ({ ...e, email: '' })); }}
              leftIcon="email-outline"
              leftIconLibrary="MCI"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              error={errors.email}
              containerStyle={styles.fieldNoMargin}
            />
          </View>

          {/* ── Continue button ── */}
          <AuthButton
            label="Continue"
            onPress={handleContinue}
            loading={loading}
            style={styles.continueBtn}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  flex: {
    flex: 1,
  },

  // Back button
  backBtn: {
    paddingHorizontal: Spacing[5],
    paddingTop: Spacing[3],
    paddingBottom: Spacing[1],
    alignSelf: 'flex-start',
  },

  // Scroll
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing[5],
    paddingTop: Spacing[5],
    paddingBottom: Spacing[10],
  },

  // Card wrapping the form fields
  card: {
    borderWidth: 1,
    borderColor: '#EBEBEB',
    borderRadius: Radius.lg,
    padding: Spacing[4],
    backgroundColor: '#FFFFFF',
    // Subtle shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: Spacing[6],
  },

  // Field spacing inside card
  fieldLast: {
    marginBottom: Spacing[4],
  },
  fieldNoMargin: {
    marginBottom: 0,
  },

  // Continue button
  continueBtn: {
    borderRadius: Radius.lg,
  },
});
