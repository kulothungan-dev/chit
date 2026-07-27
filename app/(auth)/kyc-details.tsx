import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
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

import { Spacing, Radius, FontFamily, FontSize } from '@/constants';
import { AuthFormHeader } from '@/components/ui/AuthFormHeader';
import { AuthButton } from '@/components/ui/AuthButton';
import { useAuthStore } from '@/stores/authStore';
import { useTranslation } from '@/utils/i18n';

import { useTheme } from '@/hooks/useTheme';

const GOLD = '#C89B3C';

interface CustomInputProps {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  leftIcon: string;
  keyboardType?: 'default' | 'email-address' | 'number-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  error?: string;
  isFocused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  maxLength?: number;
  required?: boolean;
}

function CustomInput({
  label,
  value,
  onChangeText,
  placeholder,
  leftIcon,
  keyboardType = 'default',
  autoCapitalize = 'none',
  autoCorrect = true,
  error,
  isFocused,
  onFocus,
  onBlur,
  maxLength,
  required = false,
}: CustomInputProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.inputGroup}>
      <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>
        {label.toUpperCase()}
        {required && <Text style={{ color: '#E53935' }}> *</Text>}
      </Text>
      <View
        style={[
          styles.customInputContainer,
          { backgroundColor: colors.background.card, borderColor: colors.border.default },
          isFocused && styles.customInputFocused,
          !!error && styles.customInputError,
        ]}
      >
        <MaterialCommunityIcons
          name={leftIcon as any}
          size={20}
          color={colors.text.secondary}
          style={styles.inputLeftIcon}
        />
        <TextInput
          style={[styles.customTextInput, { color: colors.text.primary }]}
          placeholder={placeholder}
          placeholderTextColor={colors.text.muted}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          onFocus={onFocus}
          onBlur={onBlur}
          maxLength={maxLength}
        />
      </View>
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

export default function KycDetailsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();

  const [pan, setPan]               = useState('');
  const [aadhaar, setAadhaar]       = useState('');
  const [errors, setErrors]         = useState<Record<string, string>>({});
  const [loading, setLoading]       = useState(false);

  // Focus states
  const [isPanFocused, setIsPanFocused]         = useState(false);
  const [isAadhaarFocused, setIsAadhaarFocused] = useState(false);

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

  const validate = () => {
    const e: Record<string, string> = {};
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (!pan.trim()) {
      e.pan = t('panRequired');
    } else if (pan.trim().length !== 10) {
      e.pan = t('panLength');
    } else if (!panRegex.test(pan)) {
      e.pan = t('panInvalid');
    }
    
    const cleanAadhaar = aadhaar.replace(/\s/g, '');
    if (!cleanAadhaar) {
      e.aadhaar = t('aadhaarRequired');
    } else if (cleanAadhaar.length !== 12 || isNaN(Number(cleanAadhaar))) {
      e.aadhaar = t('aadhaarLength');
    }
    
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const isFormValid =
    pan.trim().length === 10 &&
    aadhaar.replace(/\s/g, '').length === 12;

  const handleContinue = () => {
    if (!validate()) {
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      useAuthStore.getState().updateUser({
        panNumber: pan,
        aadhaarNumber: aadhaar.replace(/\s/g, ''),
        kycStatus: 'verified', 
      });
      router.push('/(auth)/create-mpin' as Href);
    }, 800);
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background.app }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background.app} />

      {/* Back button */}
      <TouchableOpacity
        style={[styles.backBtn, { backgroundColor: colors.background.card }]}
        onPress={() => router.back()}
        activeOpacity={0.7}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <MaterialCommunityIcons name="arrow-left" size={24} color="#C89B3C" />
      </TouchableOpacity>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Brand logo ── */}
          <View style={[styles.iconBox, { backgroundColor: colors.background.card }]}>
            <Image
              source={require('../../assets/icon.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>

          {/* ── Step header ── */}
          <AuthFormHeader
            badge={t('step2of3')}
            title={t('verifyIdentity')}
            subtitle={t('rbiChitFundEnrollmentDesc')}
            align="center"
          />

          {/* ── Form container ── */}
          <View style={styles.form}>
            {/* PAN Number */}
            <CustomInput
              label={t('panNumber')}
              placeholder={t('panPlaceholder')}
              value={pan}
              onChangeText={handlePanChange}
              leftIcon="card-account-details-outline"
              autoCapitalize="characters"
              error={errors.pan}
              isFocused={isPanFocused}
              onFocus={() => setIsPanFocused(true)}
              onBlur={() => setIsPanFocused(false)}
              maxLength={10}
              required
            />

            {/* Aadhaar Number */}
            <CustomInput
              label={t('aadhaarNumberLabel')}
              placeholder={t('aadhaarPlaceholder')}
              value={aadhaar}
              onChangeText={handleAadhaarChange}
              leftIcon="card-account-details-outline"
              keyboardType="number-pad"
              error={errors.aadhaar}
              isFocused={isAadhaarFocused}
              onFocus={() => setIsAadhaarFocused(true)}
              onBlur={() => setIsAadhaarFocused(false)}
              maxLength={14}
              required
            />
          </View>

          {/* ── Continue button ── */}
          <AuthButton
            label={t('continueBtn')}
            onPress={handleContinue}
            loading={loading}
            disabled={!isFormValid}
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

  // Brand logo
  iconBox: {
    width: 80,
    height: 80,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#C89B3C',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    alignSelf: 'center',
  },
  logoImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },

  // Scroll
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing[6],
    paddingTop: Spacing[4],
    paddingBottom: Spacing[12],
    alignItems: 'center',
  },

  // Form container
  form: {
    flex: 1,
    width: '100%',
    marginTop: Spacing[4],
  },

  // Field spacing inside form
  inputGroup: {
    marginBottom: Spacing[4],
  },
  inputLabel: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    fontWeight: 'bold',
    color: '#888888',
    marginBottom: Spacing[2],
    letterSpacing: 0.5,
  },
  customInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    borderWidth: 1.5,
    borderColor: '#E5D5C5',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: Spacing[4],
  },
  customInputFocused: {
    borderColor: GOLD,
    borderWidth: 1.5,
  },
  customInputError: {
    borderColor: '#E53935',
    borderWidth: 1.5,
  },
  customTextInput: {
    flex: 1,
    height: '100%',
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    color: '#1A1A1A',
    letterSpacing: 0.5,
  },
  inputLeftIcon: {
    marginRight: Spacing[3],
  },

  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: '#E53935',
    marginTop: Spacing[1],
    paddingLeft: Spacing[1],
  },



  // Continue button
  continueBtn: {
    marginTop: Spacing[4],
    width: '100%',
  },
});
