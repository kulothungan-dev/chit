/**
 * AGS Thangamaligai — Screen: Personal Details (Step 1 of 3)
 *
 * Route: /(auth)/personal-details
 *
 * Collects the user's basic profile details:
 * Full Name, Email Address, Address, City, State, Pincode, Date of Birth,
 * and Anniversary Date (Optional).
 *
 * Uses:
 *   - AppKeyboardAvoidingView (iOS padding only, Android native adjustResize)
 *   - AppDatePicker for DOB & Anniversary fields
 *   - Dropdown for state selection
 *   - Centralized validation from src/utils/validation.ts
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  StyleSheet,
  ScrollView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Href } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { FontFamily, FontSize, Spacing, Radius } from '@/constants';
import {
  AuthFormHeader,
  AuthButton,
  Dropdown,
  AppKeyboardAvoidingView,
  AppDatePicker,
} from '@/components/ui';
import { INDIAN_STATES } from '../(app)/edit-profile';
import { useAuthStore } from '@/stores/authStore';
import { useTranslation } from '@/utils/i18n';
import { useTheme } from '@/hooks/useTheme';
import {
  validateEmail,
  validatePincode,
  validateRequired,
} from '@/utils/validation';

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
  maxLength,
  required = false,
}: CustomInputProps) {
  const { colors } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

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
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          maxLength={maxLength}
        />
      </View>
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

export default function PersonalDetailsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();

  // State variables
  const [fullName, setFullName]               = useState('');
  const [email, setEmail]                     = useState('');
  const [address, setAddress]                 = useState('');
  const [city, setCity]                       = useState('');
  const [stateVal, setStateVal]               = useState('');
  const [pincode, setPincode]                 = useState('');
  const [dob, setDob]                         = useState('');
  const [anniversaryDate, setAnniversaryDate] = useState('');

  const [errors, setErrors]   = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validate = useCallback(() => {
    const e: Record<string, string> = {};

    const nameErr = validateRequired(fullName, t('fullNameLabel'));
    if (nameErr) e.fullName = nameErr;

    const emailErr = validateEmail(email);
    if (emailErr) e.email = emailErr;

    const cityErr = validateRequired(city, t('cityLabel'));
    if (cityErr) e.city = cityErr;

    const stateErr = validateRequired(stateVal, t('stateLabel'));
    if (stateErr) e.stateVal = stateErr;

    const pinErr = validatePincode(pincode);
    if (pinErr) e.pincode = pinErr;

    setErrors(e);
    return Object.keys(e).length === 0;
  }, [fullName, email, city, stateVal, pincode, t]);

  const isFormValid =
    fullName.trim().length > 0 &&
    email.trim().length > 0 &&
    city.trim().length > 0 &&
    stateVal.trim().length > 0 &&
    pincode.trim().length === 6;

  const handleContinue = () => {
    if (!validate()) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      useAuthStore.getState().updateUser({
        name: fullName.trim(),
        email: email.trim(),
        address: address.trim(),
        city: city.trim(),
        state: stateVal.trim(),
        pincode: pincode.trim(),
        dob: dob || undefined,
        anniversaryDate: anniversaryDate || undefined,
      });
      router.push('/(auth)/kyc-details' as Href);
    }, 600);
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
        <MaterialCommunityIcons name="arrow-left" size={24} color={GOLD} />
      </TouchableOpacity>

      <AppKeyboardAvoidingView style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand logo */}
          <View style={[styles.iconBox, { backgroundColor: colors.background.card }]}>
            <Image
              source={require('../../assets/icon.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>

          {/* Step header */}
          <AuthFormHeader
            badge={t('step1of3')}
            title={t('tellUsAboutYourself')}
            subtitle={t('basicDetailsDesc')}
            align="center"
          />

          {/* Form container */}
          <View style={styles.form}>
            <CustomInput
              label={t('fullNameLabel')}
              placeholder={t('enterYourName')}
              value={fullName}
              onChangeText={(v) => { setFullName(v); setErrors((e) => ({ ...e, fullName: '' })); }}
              leftIcon="account-outline"
              autoCapitalize="words"
              error={errors.fullName}
              required
            />

            <CustomInput
              label={t('emailAddress')}
              placeholder="e.g. name@example.com"
              value={email}
              onChangeText={(v) => { setEmail(v); setErrors((e) => ({ ...e, email: '' })); }}
              leftIcon="email-outline"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              error={errors.email}
              required
            />

            {!email.includes('@') && email.trim().length > 0 && (
              <View style={styles.suggestionRow}>
                {['@gmail.com', '@yahoo.com', '@outlook.com', '@icloud.com'].map((domain) => (
                  <TouchableOpacity
                    key={domain}
                    style={[styles.suggestionChip, { backgroundColor: isDark ? '#374151' : '#F3F4F6' }]}
                    onPress={() => {
                      setEmail((prev) => prev.trim() + domain);
                      setErrors((e) => ({ ...e, email: '' }));
                    }}
                  >
                    <Text style={[styles.suggestionChipText, { color: colors.text.secondary }]}>
                      {domain}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <CustomInput
              label={t('addressLabel')}
              placeholder={t('doorNoStreet')}
              value={address}
              onChangeText={(v) => { setAddress(v); setErrors((e) => ({ ...e, address: '' })); }}
              leftIcon="map-marker-outline"
              autoCapitalize="sentences"
              error={errors.address}
            />

            <CustomInput
              label={t('cityLabel')}
              placeholder={t('cityExample')}
              value={city}
              onChangeText={(v) => { setCity(v); setErrors((e) => ({ ...e, city: '' })); }}
              leftIcon="office-building-outline"
              autoCapitalize="words"
              error={errors.city}
              required
            />

            {/* State Dropdown */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>
                {t('stateLabel').toUpperCase()}
                <Text style={{ color: '#E53935' }}> *</Text>
              </Text>
              <Dropdown
                value={stateVal}
                options={INDIAN_STATES}
                onValueChange={(val) => {
                  setStateVal(val);
                  setErrors((e) => ({ ...e, stateVal: '' }));
                }}
                searchable
                searchPlaceholder="Search State..."
                leftIcon="map-legend"
                triggerStyle={[
                  styles.customDropdownTrigger,
                  {
                    backgroundColor: colors.background.card,
                    borderColor: errors.stateVal ? '#E53935' : colors.border.default,
                  },
                ]}
              />
              {!!errors.stateVal && <Text style={styles.errorText}>{errors.stateVal}</Text>}
            </View>

            <CustomInput
              label={t('pincodeLabel')}
              placeholder={t('pincodePlaceholder')}
              value={pincode}
              onChangeText={(v) => { setPincode(v.replace(/\D/g, '').slice(0, 6)); setErrors((e) => ({ ...e, pincode: '' })); }}
              leftIcon="mailbox-outline"
              keyboardType="number-pad"
              maxLength={6}
              error={errors.pincode}
              required
            />

            {/* Self-contained AppDatePickers (Encapsulates modal state internally) */}
            <AppDatePicker
              label={t('dobOptionalLabel')}
              placeholder={t('dobPlaceholder')}
              value={dob}
              onChange={(val) => setDob(val)}
              leftIcon="calendar-month-outline"
              title={t('selectDobTitle')}
              disableFutureDates
            />

            <AppDatePicker
              label={t('anniversaryOptionalLabel')}
              placeholder={t('dobPlaceholder')}
              value={anniversaryDate}
              onChange={(val) => setAnniversaryDate(val)}
              leftIcon="calendar-heart"
              title={t('selectAnniversaryTitle')}
              disableFutureDates
            />
          </View>

          {/* Continue button */}
          <AuthButton
            label={t('continueBtn')}
            onPress={handleContinue}
            loading={loading}
            disabled={!isFormValid}
            style={styles.continueBtn}
          />
        </ScrollView>
      </AppKeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  backBtn: {
    paddingHorizontal: Spacing[5],
    paddingTop: Spacing[3],
    paddingBottom: Spacing[1],
    alignSelf: 'flex-start',
  },
  iconBox: {
    width: 80,
    height: 80,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: GOLD,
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
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing[6],
    paddingTop: Spacing[4],
    paddingBottom: Spacing[12],
    alignItems: 'center',
  },
  form: {
    flex: 1,
    width: '100%',
    marginTop: Spacing[4],
  },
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
    borderRadius: 14,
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
    letterSpacing: 0.5,
  },
  inputLeftIcon: {
    marginRight: Spacing[3],
  },
  customDropdownTrigger: {
    height: 56,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: Spacing[4],
  },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: '#E53935',
    marginTop: Spacing[1],
    paddingLeft: Spacing[1],
  },
  suggestionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing[2],
    marginTop: -Spacing[2],
    marginBottom: Spacing[3],
  },
  suggestionChip: {
    paddingVertical: 6,
    paddingHorizontal: Spacing[3],
    borderRadius: Radius.full,
  },
  suggestionChipText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
  continueBtn: {
    marginTop: Spacing[4],
    width: '100%',
  },
});
