/**
 * AGS Thangamaligai — Screen: Personal Details (Step 1 of 3)
 *
 * Route: /(auth)/personal-details
 *
 * Collects the user's basic profile details matching the profile edit screen:
 * Full Name, Email Address, Address, City, State, Pincode, Date of Birth,
 * and Anniversary Date (Optional).
 *
 * Adopts the premium gold branding layout (flat, centered logo, beige border inputs).
 */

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
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppSafeArea } from '@/hooks/useAppSafeArea';
import { useRouter, Href } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';
import { AuthFormHeader } from '@/components/ui/AuthFormHeader';
import { AuthButton } from '@/components/ui/AuthButton';
import { Dropdown } from '@/components/ui/Dropdown';
import { CalendarPicker } from '@/components/ui/CalendarPicker';
import { INDIAN_STATES } from '../(app)/edit-profile';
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
  editable?: boolean;
  isDatePicker?: boolean;
  onPress?: () => void;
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
  editable = true,
  isDatePicker = false,
  onPress,
  required = false,
}: CustomInputProps) {
  const { colors } = useTheme();

  const renderContainer = () => (
    <View
      style={[
        styles.customInputContainer,
        { backgroundColor: colors.background.card, borderColor: colors.border.default },
        isFocused && styles.customInputFocused,
        !!error && styles.customInputError,
        !editable && { backgroundColor: colors.background.card, opacity: 0.8 }
      ]}
      pointerEvents={isDatePicker ? 'none' : 'auto'}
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
        editable={editable}
      />
      {isDatePicker && (
        <MaterialCommunityIcons
          name="calendar"
          size={20}
          color={colors.text.secondary}
          style={{ marginLeft: 8 }}
        />
      )}
    </View>
  );

  return (
    <View style={styles.inputGroup}>
      <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>
        {label.toUpperCase()}
        {required && <Text style={{ color: '#E53935' }}> *</Text>}
      </Text>
      {isDatePicker ? (
        <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={{ width: '100%' }}>
          {renderContainer()}
        </TouchableOpacity>
      ) : (
        renderContainer()
      )}
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

export default function PersonalDetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();
  const { scrollBottom } = useAppSafeArea();

  // State variables for basic details
  const [fullName, setFullName]                 = useState('');
  const [email, setEmail]                       = useState('');
  const [address, setAddress]                   = useState('');
  const [city, setCity]                         = useState('');
  const [state, setState]                       = useState('');
  const [pincode, setPincode]                   = useState('');
  const [dob, setDob]                           = useState('');
  const [anniversaryDate, setAnniversaryDate]   = useState('');

  // Date Pickers visibility
  const [isDobPickerVisible, setIsDobPickerVisible]                 = useState(false);
  const [isAnniversaryPickerVisible, setIsAnniversaryPickerVisible] = useState(false);

  // Focus states
  const [isNameFocused, setIsNameFocused]               = useState(false);
  const [isEmailFocused, setIsEmailFocused]             = useState(false);
  const [isAddressFocused, setIsAddressFocused]         = useState(false);
  const [isCityFocused, setIsCityFocused]               = useState(false);
  const [isPincodeFocused, setIsPincodeFocused]         = useState(false);
  const [isDobFocused, setIsDobFocused]                 = useState(false);
  const [isAnniversaryFocused, setIsAnniversaryFocused] = useState(false);

  const [errors, setErrors]   = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!fullName.trim())         e.fullName = t('fullNameRequired');
    if (!city.trim())             e.city     = t('cityRequired');
    if (!state.trim())            e.state    = t('stateRequired');
    
    if (!pincode.trim()) {
      e.pincode = t('pincodeRequired');
    } else if (pincode.length !== 6 || isNaN(Number(pincode))) {
      e.pincode = t('pincodeLengthError');
    }

    if (!email.trim()) {
      e.email = t('emailRequired');
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      e.email = t('emailInvalid');
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const isFormValid =
    fullName.trim().length > 0 &&
    email.trim().length > 0 &&
    city.trim().length > 0 &&
    state.trim().length > 0 &&
    pincode.trim().length > 0;

  const handleContinue = () => {
    if (!validate()) {
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      useAuthStore.getState().updateUser({
        name: fullName,
        email: email,
        address: address,
        city: city,
        state: state,
        pincode: pincode,
        dob: dob,
        anniversaryDate: anniversaryDate || undefined,
      });
      router.push('/(auth)/kyc-details' as Href);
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
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: scrollBottom },
          ]}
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
            badge={t('step1of3')}
            title={t('tellUsAboutYourself')}
            subtitle={t('basicDetailsDesc')}
            align="center"
          />

          {/* ── Form container ── */}
          <View style={styles.form}>
            <CustomInput
              label={t('fullNameLabel')}
              placeholder={t('enterYourName')}
              value={fullName}
              onChangeText={(v) => { setFullName(v); setErrors((e) => ({ ...e, fullName: '' })); }}
              leftIcon="account-outline"
              autoCapitalize="words"
              error={errors.fullName}
              isFocused={isNameFocused}
              onFocus={() => setIsNameFocused(true)}
              onBlur={() => setIsNameFocused(false)}
              required
            />

            {/* Email Address */}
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
              isFocused={isEmailFocused}
              onFocus={() => setIsEmailFocused(true)}
              onBlur={() => setIsEmailFocused(false)}
              required
            />

            {!email.includes('@') && email.trim().length > 0 && (
              <View style={styles.suggestionRow}>
                {['@gmail.com', '@yahoo.com', '@outlook.com', '@hotmail.com', '@icloud.com'].map((domain) => (
                  <TouchableOpacity
                    key={domain}
                    style={[styles.suggestionChip, { backgroundColor: '#F3F4F6' }]}
                    onPress={() => {
                      setEmail((prev) => prev.trim() + domain);
                      setErrors((e) => ({ ...e, email: '' }));
                    }}
                  >
                    <Text style={[styles.suggestionChipText, { color: '#6B7280' }]}>
                      {domain}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Address */}
            <CustomInput
              label={t('addressLabel')}
              placeholder={t('doorNoStreet')}
              value={address}
              onChangeText={(v) => { setAddress(v); setErrors((e) => ({ ...e, address: '' })); }}
              leftIcon="map-marker-outline"
              autoCapitalize="sentences"
              error={errors.address}
              isFocused={isAddressFocused}
              onFocus={() => setIsAddressFocused(true)}
              onBlur={() => setIsAddressFocused(false)}
            />

            {/* City */}
            <CustomInput
              label={t('cityLabel')}
              placeholder={t('cityExample')}
              value={city}
              onChangeText={(v) => { setCity(v); setErrors((e) => ({ ...e, city: '' })); }}
              leftIcon="office-building-outline"
              autoCapitalize="words"
              error={errors.city}
              isFocused={isCityFocused}
              onFocus={() => setIsCityFocused(true)}
              onBlur={() => setIsCityFocused(false)}
              required
            />

            {/* State */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>
                {t('stateLabel').toUpperCase()}
                <Text style={{ color: '#E53935' }}> *</Text>
              </Text>
              <Dropdown
                value={state}
                options={INDIAN_STATES}
                onValueChange={(val) => {
                  setState(val);
                  setErrors((e) => ({ ...e, state: '' }));
                }}
                searchable
                searchPlaceholder="Search State..."
                leftIcon="map-legend"
                triggerStyle={[
                  styles.customDropdownTrigger,
                  {
                    backgroundColor: colors.background.card,
                    borderColor: errors.state ? '#E53935' : colors.border.default,
                  },
                ]}
              />
              {!!errors.state && <Text style={styles.errorText}>{errors.state}</Text>}
            </View>

            {/* Pincode */}
            <CustomInput
              label={t('pincodeLabel')}
              placeholder={t('pincodePlaceholder')}
              value={pincode}
              onChangeText={(v) => { setPincode(v.replace(/\D/g, '').slice(0, 6)); setErrors((e) => ({ ...e, pincode: '' })); }}
              leftIcon="mailbox-outline"
              keyboardType="number-pad"
              maxLength={6}
              error={errors.pincode}
              isFocused={isPincodeFocused}
              onFocus={() => setIsPincodeFocused(true)}
              onBlur={() => setIsPincodeFocused(false)}
              required
            />

            {/* Date of Birth */}
            <CustomInput
              label={t('dobOptionalLabel')}
              placeholder={t('dobPlaceholder')}
              value={dob}
              onChangeText={() => {}}
              leftIcon="calendar-month-outline"
              error={errors.dob}
              isFocused={isDobFocused}
              onFocus={() => setIsDobFocused(true)}
              onBlur={() => setIsDobFocused(false)}
              editable={false}
              isDatePicker={true}
              onPress={() => setIsDobPickerVisible(true)}
            />

            {/* Anniversary Date */}
            <CustomInput
              label={t('anniversaryOptionalLabel')}
              placeholder={t('dobPlaceholder')}
              value={anniversaryDate}
              onChangeText={() => {}}
              leftIcon="calendar-heart"
              error={errors.anniversaryDate}
              isFocused={isAnniversaryFocused}
              onFocus={() => setIsAnniversaryFocused(true)}
              onBlur={() => setIsAnniversaryFocused(false)}
              editable={false}
              isDatePicker={true}
              onPress={() => setIsAnniversaryPickerVisible(true)}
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

      {/* Date Pickers */}
      <CalendarPicker
        visible={isDobPickerVisible}
        value={dob}
        onClose={() => setIsDobPickerVisible(false)}
        onChange={(val) => {
          setDob(val);
          setErrors((e) => ({ ...e, dob: '' }));
        }}
        title={t('selectDobTitle')}
        disableFutureDates={true}
      />

      <CalendarPicker
        visible={isAnniversaryPickerVisible}
        value={anniversaryDate}
        onClose={() => setIsAnniversaryPickerVisible(false)}
        onChange={setAnniversaryDate}
        title={t('selectAnniversaryTitle')}
        disableFutureDates={true}
      />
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
    marginTop: Spacing[2],
    marginBottom: Spacing[1],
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

  // Continue button
  continueBtn: {
    marginTop: Spacing[4],
    width: '100%',
  },
});
