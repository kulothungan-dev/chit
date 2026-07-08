/**
 * AGS Thangamaligai — Screen: KYC Details (Step 2 of 3)
 *
 * Route: /(auth)/kyc-details
 *
 * Collects PAN Number, Aadhaar Number, and an optional Aadhaar
 * document upload. All text fields are grouped in a card.
 *
 * Components used:
 *   <StepProgressHeader />  — "STEP 2 OF 3" + title + subtitle
 *   <Input />               — PAN and Aadhaar number fields
 *   <DocumentUploadBox />   — dashed upload area for Aadhaar doc
 *   <AuthButton />          — "Continue" gold CTA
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

import { Spacing, Radius } from '@/constants';
import { StepProgressHeader } from '@/components/ui/StepProgressHeader';
import { Input } from '@/components/ui/Input';
import { DocumentUploadBox, PickedFile } from '@/components/ui/DocumentUploadBox';
import { AuthButton } from '@/components/ui/AuthButton';

export default function KycDetailsScreen() {
  const router = useRouter();

  const [pan, setPan]             = useState('');
  const [aadhaar, setAadhaar]     = useState('');
  const [aadhaarDoc, setAadhaarDoc] = useState<PickedFile | null>(null);
  const [errors, setErrors]       = useState<Record<string, string>>({});
  const [loading, setLoading]     = useState(false);

  // ── Formatters ──────────────────────────────────────────────────────────────
  /** PAN: uppercase, max 10 chars */
  const handlePanChange = (v: string) => {
    setPan(v.toUpperCase().slice(0, 10));
    setErrors((e) => ({ ...e, pan: '' }));
  };

  /** Aadhaar: numeric only, auto-space every 4 digits (XXXX XXXX XXXX) */
  const handleAadhaarChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 12);
    const formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    setAadhaar(formatted);
    setErrors((e) => ({ ...e, aadhaar: '' }));
  };

  // ── Validation ──────────────────────────────────────────────────────────────
  const validate = () => {
    const e: Record<string, string> = {};
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (!pan.trim())           e.pan     = 'PAN number is required';
    else if (!panRegex.test(pan)) e.pan  = 'Enter a valid 10-character PAN (e.g. ABCDE1234F)';
    if (!aadhaar.trim())       e.aadhaar = 'Aadhaar number is required';
    else if (aadhaar.replace(/\s/g, '').length !== 12)
      e.aadhaar = 'Enter a valid 12-digit Aadhaar number';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleContinue = () => {
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push('/(auth)/create-mpin' as Href);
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
            step={2}
            total={3}
            title={'Verify your\nidentity'}
            subtitle="Required for RBI-compliant chit fund enrollment."
          />

          {/* ── Form card ── */}
          <View style={styles.card}>
            {/* PAN Number */}
            <Input
              label="PAN NUMBER"
              placeholder="ABCDE1234F"
              value={pan}
              onChangeText={handlePanChange}
              leftIcon="card-account-details-outline"
              leftIconLibrary="MCI"
              autoCapitalize="characters"
              autoCorrect={false}
              error={errors.pan}
              containerStyle={styles.field}
            />

            {/* Aadhaar Number */}
            <Input
              label="AADHAAR NUMBER"
              placeholder="XXXX XXXX 1234"
              value={aadhaar}
              onChangeText={handleAadhaarChange}
              leftIcon="card-account-details-outline"
              leftIconLibrary="MCI"
              keyboardType="number-pad"
              error={errors.aadhaar}
              containerStyle={styles.fieldNoMargin}
            />
          </View>

          {/* ── Upload box (outside card, matches image) ── */}
          <DocumentUploadBox
            label="Upload Aadhaar"
            hint="JPG, PNG or PDF · Max 5MB"
            optional
            file={aadhaarDoc}
            onPick={(f) => setAadhaarDoc(f)}
            onRemove={() => setAadhaarDoc(null)}
          />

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

  // Form card
  card: {
    borderWidth: 1,
    borderColor: '#EBEBEB',
    borderRadius: Radius.lg,
    padding: Spacing[4],
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: Spacing[4],
  },

  field: {
    marginBottom: Spacing[4],
  },
  fieldNoMargin: {
    marginBottom: 0,
  },

  // Continue button
  continueBtn: {
    marginTop: Spacing[5],
    borderRadius: Radius.lg,
  },
});
