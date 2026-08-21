/**
 * AGS Thangamaligai — Screen: Edit Profile Wizard
 *
 * Route: /(app)/edit-profile
 * Multi-step wizard to edit profile details:
 * Step 1: Basic Details Form
 * Step 2: KYC Verification
 * Step 3: Nominee Details
 * Step 4: Bank Details
 * Step 5: Success & Summary page
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
  BackHandler,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSafeArea } from '@/hooks/useAppSafeArea';
import { useRouter, useLocalSearchParams } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppHeader, PrimaryButton, Card, Dropdown, ConfirmationModal } from '@/components/ui';
import { CalendarPicker } from '@/components/ui/CalendarPicker';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius, Layout } from '@/constants';
// ─── Options ──────────────────────────────────────────────────────────────────

export const RELATIONSHIP_OPTIONS = [
  { label: 'Spouse', value: 'Spouse' },
  { label: 'Father', value: 'Father' },
  { label: 'Mother', value: 'Mother' },
  { label: 'Son', value: 'Son' },
  { label: 'Daughter', value: 'Daughter' },
  { label: 'Other', value: 'Other' },
];

export const INDIAN_STATES = [
  { label: 'Andhra Pradesh', value: 'Andhra Pradesh' },
  { label: 'Arunachal Pradesh', value: 'Arunachal Pradesh' },
  { label: 'Assam', value: 'Assam' },
  { label: 'Bihar', value: 'Bihar' },
  { label: 'Chhattisgarh', value: 'Chhattisgarh' },
  { label: 'Goa', value: 'Goa' },
  { label: 'Gujarat', value: 'Gujarat' },
  { label: 'Haryana', value: 'Haryana' },
  { label: 'Himachal Pradesh', value: 'Himachal Pradesh' },
  { label: 'Jharkhand', value: 'Jharkhand' },
  { label: 'Karnataka', value: 'Karnataka' },
  { label: 'Kerala', value: 'Kerala' },
  { label: 'Madhya Pradesh', value: 'Madhya Pradesh' },
  { label: 'Maharashtra', value: 'Maharashtra' },
  { label: 'Manipur', value: 'Manipur' },
  { label: 'Meghalaya', value: 'Meghalaya' },
  { label: 'Mizoram', value: 'Mizoram' },
  { label: 'Nagaland', value: 'Nagaland' },
  { label: 'Odisha', value: 'Odisha' },
  { label: 'Punjab', value: 'Punjab' },
  { label: 'Rajasthan', value: 'Rajasthan' },
  { label: 'Sikkim', value: 'Sikkim' },
  { label: 'Tamil Nadu', value: 'Tamil Nadu' },
  { label: 'Telangana', value: 'Telangana' },
  { label: 'Tripura', value: 'Tripura' },
  { label: 'Uttar Pradesh', value: 'Uttar Pradesh' },
  { label: 'Uttarakhand', value: 'Uttarakhand' },
  { label: 'West Bengal', value: 'West Bengal' },
];

export const COUNTRY_CODES = [
  { label: '🇮🇳 +91', value: '+91' },
  { label: '🇺🇸 +1', value: '+1' },
  { label: '🇬🇧 +44', value: '+44' },
  { label: '🇦🇪 +971', value: '+971' },
  { label: '🇸🇦 +966', value: '+966' },
  { label: '🇸🇬 +65', value: '+65' },
  { label: '🇲🇾 +60', value: '+60' },
  { label: '🇦🇺 +61', value: '+61' },
];

function parsePhoneNumber(fullPhone?: string): { countryCode: string; localNumber: string } {
  if (!fullPhone) return { countryCode: '+91', localNumber: '' };

  const trimmed = fullPhone.trim();
  // Sort codes descending by length so longer codes match first
  const sortedCodes = [...COUNTRY_CODES].sort((a, b) => b.value.length - a.value.length);
  for (const item of sortedCodes) {
    if (trimmed.startsWith(item.value)) {
      const local = trimmed.slice(item.value.length).trim();
      return { countryCode: item.value, localNumber: local };
    }
  }

  if (trimmed.startsWith('+')) {
    const match = trimmed.match(/^(\+\d{1,4})[ -]?(.*)$/);
    if (match) {
      return { countryCode: match[1], localNumber: match[2].trim() };
    }
  }

  return { countryCode: '+91', localNumber: trimmed };
}

const handleDateChange = (text: string, prevText: string, setter: (val: string) => void) => {
  let clean = text;
  if (prevText.endsWith('-') && text.length < prevText.length) {
    clean = text.slice(0, -1);
  }

  const digits = clean.replace(/[^0-9]/g, '');
  let formatted = '';
  if (digits.length <= 4) {
    formatted = digits;
  } else if (digits.length <= 6) {
    formatted = `${digits.slice(0, 4)}-${digits.slice(4)}`;
  } else {
    formatted = `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
  }
  setter(formatted);
};

// ─── Input Helper Component ───────────────────────────────────────────────────

interface FormInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'number-pad';
  maxLength?: number;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  isDatePicker?: boolean;
  onPress?: () => void;
  required?: boolean;
}

const FormInput: React.FC<FormInputProps> = ({
  label,
  placeholder,
  value,
  onChangeText,
  error,
  keyboardType = 'default',
  maxLength,
  autoCapitalize = 'none',
  isDatePicker = false,
  onPress,
  required = false,
}) => {
  const { colors } = useTheme();
  const [isFocused, setIsFocused] = React.useState(false);

  const renderInput = () => (
    <View style={styles.textInputWrapper}>
      <TextInput
        style={[
          styles.textInput,
          {
            backgroundColor: colors.background.elevated,
            borderColor: error ? colors.text.negative : colors.border.default,
            color: colors.text.primary,
            paddingRight: isDatePicker ? 40 : Spacing[3],
          },
        ]}
        placeholder={placeholder}
        placeholderTextColor={colors.text.muted}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        maxLength={maxLength}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        editable={!isDatePicker}
        pointerEvents={isDatePicker ? 'none' : 'auto'}
      />
      {isDatePicker && (
        <View style={styles.rightIconContainer}>
          <MaterialCommunityIcons name="calendar" size={20} color={colors.text.secondary} />
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.inputGroup}>
      <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>
        {label}
        {required && <Text style={{ color: colors.text.negative }}> *</Text>}
      </Text>
      {isDatePicker ? (
        <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
          {renderInput()}
        </TouchableOpacity>
      ) : (
        renderInput()
      )}
      {error && <Text style={[styles.inputError, { color: colors.text.negative }]}>{error}</Text>}
    </View>
  );
};

// ─── Main Screen Component ─────────────────────────────────────────────────────

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, updateUser } = useAuthStore();
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();
  const { step: stepParam } = useLocalSearchParams<{ step?: string }>();
  const { scrollBottom, actionBarBottom, actionBarRight } = useAppSafeArea();

  // Wizard state: 1 (Basic), 2 (KYC), 3 (Nominee)
  const initialStep = Math.min(3, Math.max(1, parseInt(stepParam ?? '1', 10) || 1));
  const [step, setStep] = useState(initialStep);
  const [isDiscardModalVisible, setIsDiscardModalVisible] = useState(false);

  // Jump to step when deep-linked with ?step=N
  useEffect(() => {
    if (stepParam) {
      const parsed = Math.min(3, Math.max(1, parseInt(stepParam, 10) || 1));
      setStep(parsed);
    }
  }, [stepParam]);

  // Step 1: Basic States
  const [name, setName] = useState(user?.name ?? '');
  const initialPhoneParsed = parsePhoneNumber(user?.phone);
  const [phoneCountryCode] = useState('+91');
  const [phoneLocal, setPhoneLocal] = useState(initialPhoneParsed.localNumber);
  const [email, setEmail] = useState(user?.email ?? '');
  const [city, setCity] = useState(user?.city ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [state, setState] = useState(user?.state ?? '');
  const [pincode, setPincode] = useState(user?.pincode ?? '');
  const [dob, setDob] = useState(user?.dob ?? '');
  const [anniversaryDate, setAnniversaryDate] = useState(user?.anniversaryDate ?? '');

  // Date Picker visibility states
  const [isDobPickerVisible, setIsDobPickerVisible] = useState(false);
  const [isAnniversaryPickerVisible, setIsAnniversaryPickerVisible] = useState(false);

  // Step 2: KYC States
  const [aadhaar, setAadhaar] = useState(user?.aadhaarNumber ?? '');
  const [pan, setPan] = useState(user?.panNumber ?? '');

  // Step 3: Nominee States
  const [nomineeName, setNomineeName] = useState(user?.nomineeName ?? '');
  const [nomineeRelationship, setNomineeRelationship] = useState(user?.nomineeRelationship ?? '');
  const initialNomineePhoneParsed = parsePhoneNumber(user?.nomineePhone);
  const [nomineePhoneCountryCode] = useState('+91');
  const [nomineePhoneLocal, setNomineePhoneLocal] = useState(initialNomineePhoneParsed.localNumber);

  // Step 4: Bank States
  const [bankHolderName, setBankHolderName] = useState(user?.bankHolderName ?? '');
  const [bankAccountNumber, setBankAccountNumber] = useState(user?.bankAccountNumber ?? '');
  const [confirmBankAccountNumber, setConfirmBankAccountNumber] = useState(user?.bankAccountNumber ?? '');
  const [bankIfscCode, setBankIfscCode] = useState(user?.bankIfscCode ?? '');
  const [bankName, setBankName] = useState(user?.bankName ?? '');
  const [bankBranch, setBankBranch] = useState(user?.bankBranch ?? '');

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ─── Actions ─────────────────────────────────────────────────────────────────

  const validateStep = (currentStep: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (currentStep === 1) {
      if (!name.trim()) newErrors.name = 'Full Name is required';

      const cleanLocal = phoneLocal.trim();
      if (!cleanLocal) {
        newErrors.phone = 'Phone Number is required';
      } else {
        const numericLocal = cleanLocal.replace(/[^0-9]/g, '');
        if (phoneCountryCode === '+91') {
          if (numericLocal.length !== 10 || !/^[6789]/.test(numericLocal)) {
            newErrors.phone = 'Indian phone number must be exactly 10 digits and start with 6-9';
          }
        } else {
          if (numericLocal.length < 6 || numericLocal.length > 14) {
            newErrors.phone = 'Invalid phone number length (must be 6-14 digits)';
          }
        }
      }

      const cleanEmail = email.trim();
      if (!cleanEmail) {
        newErrors.email = 'Email Address is required';
      } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(cleanEmail)) {
          newErrors.email = 'Invalid email address format';
        }
      }
      if (!city.trim()) newErrors.city = 'City is required';
      if (!state.trim()) newErrors.state = 'State is required';

      const cleanPincode = pincode.trim();
      if (!cleanPincode) {
        newErrors.pincode = 'Pincode is required';
      } else if (cleanPincode.length !== 6 || isNaN(Number(cleanPincode))) {
        newErrors.pincode = 'Pincode must be exactly 6 digits';
      }

      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (dob.trim() && !dateRegex.test(dob.trim())) {
        newErrors.dob = 'Use format YYYY-MM-DD';
      }
      if (anniversaryDate.trim() && !dateRegex.test(anniversaryDate.trim())) {
        newErrors.anniversaryDate = 'Use format YYYY-MM-DD';
      }
    } else if (currentStep === 2) {
      const cleanAadhaar = aadhaar.replace(/\s/g, '');
      if (!cleanAadhaar) {
        newErrors.aadhaar = 'Aadhaar Number is required';
      } else if (cleanAadhaar.length !== 12 || isNaN(Number(cleanAadhaar))) {
        newErrors.aadhaar = 'Aadhaar must be exactly 12 digits';
      }

      const cleanPan = pan.trim().toUpperCase();
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
      if (!cleanPan) {
        newErrors.pan = 'PAN Card Number is required';
      } else if (cleanPan.length !== 10) {
        newErrors.pan = 'PAN must be exactly 10 characters';
      } else if (!panRegex.test(cleanPan)) {
        newErrors.pan = 'Enter a valid 10-character PAN (e.g. ABCDE1234F)';
      }
    } else if (currentStep === 3) {
      if (!nomineeName.trim()) newErrors.nomineeName = 'Nominee Name is required';
      if (!nomineeRelationship) newErrors.nomineeRelationship = 'Nominee Relationship is required';

      const cleanLocal = nomineePhoneLocal.trim();
      if (cleanLocal) {
        const numericLocal = cleanLocal.replace(/[^0-9]/g, '');
        if (nomineePhoneCountryCode === '+91') {
          if (numericLocal.length !== 10 || !/^[6789]/.test(numericLocal)) {
            newErrors.nomineePhone = 'Nominee Indian phone number must be exactly 10 digits and start with 6-9';
          }
        } else {
          if (numericLocal.length < 6 || numericLocal.length > 14) {
            newErrors.nomineePhone = 'Invalid nominee phone number length (must be 6-14 digits)';
          }
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      if (step < 3) {
        setStep(step + 1);
      } else {
        // Complete wizard: Save to Zustand store
        updateUser({
          name,
          phone: `${phoneCountryCode} ${phoneLocal.trim()}`,
          email,
          city,
          address,
          state,
          pincode,
          dob,
          anniversaryDate,
          aadhaarNumber: aadhaar.replace(/\s/g, ''),
          panNumber: pan.trim().toUpperCase(),
          nomineeName,
          nomineeRelationship,
          nomineePhone: `${nomineePhoneCountryCode} ${nomineePhoneLocal.trim()}`,
        });
        // Navigate immediately — toast will show on the profile screen
        router.replace('/profile?updated=1' as any);
      }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      setIsDiscardModalVisible(true);
    }
  };

  useEffect(() => {
    const onBackPress = () => {
      handleBack();
      return true;
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => subscription.remove();
  }, [step]);

  // ─── Render Components ───────────────────────────────────────────────────────

  const renderStepIndicator = () => {
    const steps = [
      { id: 1, label: t('stepBasicLabel') },
      { id: 2, label: t('stepKycLabel') },
      { id: 3, label: t('stepNomineeLabel') },
    ];

    return (
      <View style={[styles.indicatorContainer, { borderBottomColor: colors.border.default }]}>
        {steps.map((s, index) => {
          const isActive = s.id === step;
          const isCompleted = s.id < step;
          const isLast = index === steps.length - 1;

          return (
            <React.Fragment key={s.id}>
              <TouchableOpacity
                style={styles.stepWrapper}
                onPress={() => {
                  // Allow jumping to any step screen directly
                  setStep(s.id);
                }}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.stepBadge,
                    { backgroundColor: colors.background.elevated, borderColor: colors.border.default },
                    isActive && { backgroundColor: colors.brand.primary, borderColor: colors.brand.primary },
                    isCompleted && { backgroundColor: colors.brand.primary, borderColor: colors.brand.primary },
                  ]}
                >
                  {isCompleted ? (
                    <MaterialIcons name="check" size={12} color="#FFFFFF" />
                  ) : (
                    <Text
                      style={[
                        styles.stepBadgeText,
                        { color: colors.text.secondary },
                        (isActive || isCompleted) && { color: '#FFFFFF', fontWeight: 'bold' },
                      ]}
                    >
                      {s.id}
                    </Text>
                  )}
                </View>
                <Text
                  style={[
                    styles.stepLabel,
                    { color: colors.text.muted },
                    isActive && { color: colors.brand.primary, fontWeight: 'bold' },
                    isCompleted && { color: colors.text.secondary },
                  ]}
                >
                  {s.label}
                </Text>
              </TouchableOpacity>
              {!isLast && (
                <View
                  style={[
                    styles.stepLine,
                    { backgroundColor: colors.border.default },
                    isCompleted && { backgroundColor: colors.brand.primary },
                  ]}
                />
              )}
            </React.Fragment>
          );
        })}
      </View>
    );
  };

  const renderFormContent = () => {
    switch (step) {
      case 1:
        return (
          <Card variant="default" style={StyleSheet.flatten([styles.card, { borderColor: colors.border.muted }])}>
            <Text style={[styles.sectionHeading, { color: colors.text.primary }]}>{t('basicDetailsHeading')}</Text>
            <Text style={[styles.sectionSubheading, { color: colors.text.secondary }]}>
              {t('basicDetailsSubheading')}
            </Text>

            <FormInput
              label={t('fullNameLabel')}
              placeholder={t('enterYourName')}
              value={name}
              onChangeText={setName}
              error={errors.name}
              autoCapitalize="words"
              required
            />

            <View style={styles.phoneInputRowContainer}>
              <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>
                {t('phoneNumberLabel')}
                <Text style={{ color: colors.text.negative }}> *</Text>
              </Text>
              <View style={styles.phoneInputRow}>
                <View
                  style={[
                    styles.countryStaticBadge,
                    {
                      backgroundColor: colors.background.muted,
                      borderColor: colors.border.default,
                    },
                  ]}
                >
                  <Text style={[styles.countryStaticText, { color: colors.text.secondary }]}>+91</Text>
                </View>
                <TextInput
                  style={[
                    styles.textInput,
                    {
                      backgroundColor: colors.background.muted,
                      borderColor: colors.border.default,
                      color: colors.text.secondary,
                      flex: 1,
                      opacity: 0.8,
                    },
                  ]}
                  placeholder="e.g. 98765 43210"
                  placeholderTextColor={colors.text.muted}
                  value={phoneLocal}
                  editable={false}
                  keyboardType="phone-pad"
                  autoCorrect={false}
                  maxLength={phoneCountryCode === '+91' ? 10 : 14}
                />
              </View>
              {errors.phone && <Text style={[styles.inputError, { color: colors.text.negative }]}>{errors.phone}</Text>}
            </View>

            <FormInput
              label={t('emailAddress')}
              placeholder={t('emailPlaceholder')}
              value={email}
              onChangeText={setEmail}
              error={errors.email}
              keyboardType="email-address"
              required
            />

            {!email.includes('@') && email.trim().length > 0 && (
              <View style={styles.suggestionRow}>
                {['@gmail.com', '@yahoo.com', '@outlook.com', '@hotmail.com', '@icloud.com'].map((domain) => (
                  <TouchableOpacity
                    key={domain}
                    style={[styles.suggestionChip, { backgroundColor: colors.background.muted }]}
                    onPress={() => setEmail((prev) => prev.trim() + domain)}
                  >
                    <Text style={[styles.suggestionChipText, { color: colors.text.secondary }]}>
                      {domain}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <FormInput
              label={t('addressLabel')}
              placeholder={t('doorNoStreet')}
              value={address}
              onChangeText={setAddress}
              error={errors.address}
              autoCapitalize="sentences"
            />

            <FormInput
              label={t('cityLabel')}
              placeholder={t('cityExample')}
              value={city}
              onChangeText={setCity}
              error={errors.city}
              autoCapitalize="words"
              required
            />

            <View style={styles.dropdownWrapper}>
              <Dropdown
                label={t('stateLabel')}
                options={INDIAN_STATES}
                value={state}
                onValueChange={(val) => setState(val)}
                searchable
                searchPlaceholder={t('searchStatePlaceholder')}
                required
              />
              {errors.state && (
                <Text style={[styles.inputError, { color: colors.text.negative, marginTop: 4 }]}>
                  {errors.state}
                </Text>
              )}
            </View>

            <FormInput
              label={t('pincodeLabel')}
              placeholder={t('pincodePlaceholder')}
              value={pincode}
              onChangeText={(txt) => setPincode(txt.replace(/[^0-9]/g, ''))}
              error={errors.pincode}
              keyboardType="number-pad"
              maxLength={6}
              required
            />

            <FormInput
              label={t('dobOptionalLabel')}
              placeholder={t('dobPlaceholder')}
              value={dob}
              onChangeText={setDob}
              error={errors.dob}
              isDatePicker
              onPress={() => setIsDobPickerVisible(true)}
            />

            <FormInput
              label={t('anniversaryOptionalLabel')}
              placeholder={t('dobPlaceholder')}
              value={anniversaryDate}
              onChangeText={setAnniversaryDate}
              error={errors.anniversaryDate}
              isDatePicker
              onPress={() => setIsAnniversaryPickerVisible(true)}
            />
          </Card>
        );

      case 2:
        return (
          <Card variant="default" style={StyleSheet.flatten([styles.card, { borderColor: colors.border.muted }])}>
            <Text style={[styles.sectionHeading, { color: colors.text.primary }]}>{t('kycHeadingEdit')}</Text>
            <Text style={[styles.sectionSubheading, { color: colors.text.secondary }]}>
              {t('kycSubheading')}
            </Text>

            <FormInput
              label={t('aadhaarCardNumberLabel')}
              placeholder={t('aadhaarPlaceholder')}
              value={aadhaar}
              onChangeText={(txt) => setAadhaar(txt.replace(/[^0-9]/g, ''))}
              error={errors.aadhaar}
              keyboardType="number-pad"
              maxLength={12}
              required
            />

            <FormInput
              label={t('panCardNumberLabel')}
              placeholder={t('panPlaceholder')}
              value={pan}
              onChangeText={setPan}
              error={errors.pan}
              autoCapitalize="characters"
              maxLength={10}
              required
            />
          </Card>
        );

      case 3:
        return (
          <Card variant="default" style={StyleSheet.flatten([styles.card, { borderColor: colors.border.muted }])}>
            <Text style={[styles.sectionHeading, { color: colors.text.primary }]}>{t('nomineeHeadingEdit')}</Text>
            <Text style={[styles.sectionSubheading, { color: colors.text.secondary }]}>
              {t('nomineeSubheading')}
            </Text>

            <FormInput
              label={t('nomineeFullNameLabel')}
              placeholder={t('nomineeFullNamePlaceholder')}
              value={nomineeName}
              onChangeText={setNomineeName}
              error={errors.nomineeName}
              autoCapitalize="words"
              required
            />

            <View style={styles.dropdownWrapper}>
              <Dropdown
                label={t('nomineeRelationshipLabel')}
                options={RELATIONSHIP_OPTIONS}
                value={nomineeRelationship}
                onValueChange={(val) => setNomineeRelationship(val)}
                required
              />
              {errors.nomineeRelationship && (
                <Text style={[styles.inputError, { color: colors.text.negative, marginTop: 4 }]}>
                  {errors.nomineeRelationship}
                </Text>
              )}
            </View>

            <View style={styles.phoneInputRowContainer}>
              <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>{t('nomineePhoneLabel')}</Text>
              <View style={styles.phoneInputRow}>
                <View
                  style={[
                    styles.countryStaticBadge,
                    {
                      backgroundColor: colors.background.muted,
                      borderColor: colors.border.default,
                    },
                  ]}
                >
                  <Text style={[styles.countryStaticText, { color: colors.text.secondary }]}>+91</Text>
                </View>
                <TextInput
                  style={[
                    styles.textInput,
                    {
                      backgroundColor: colors.background.elevated,
                      borderColor: errors.nomineePhone ? colors.text.negative : colors.border.default,
                      color: colors.text.primary,
                      flex: 1,
                    },
                  ]}
                  placeholder={t('nomineePhonePlaceholder')}
                  placeholderTextColor={colors.text.muted}
                  value={nomineePhoneLocal}
                  onChangeText={(val) => {
                    const clean = val.replace(/[^0-9]/g, '');
                    const max = nomineePhoneCountryCode === '+91' ? 10 : 14;
                    setNomineePhoneLocal(clean.slice(0, max));
                  }}
                  keyboardType="phone-pad"
                  autoCorrect={false}
                  maxLength={nomineePhoneCountryCode === '+91' ? 10 : 14}
                />
              </View>
              {errors.nomineePhone && (
                <Text style={[styles.inputError, { color: colors.text.negative }]}>
                  {errors.nomineePhone}
                </Text>
              )}
            </View>
          </Card>
        );

    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background.app }]} edges={['left', 'right']}>
      {/* Header */}
      <AppHeader
        title={`${t('editProfileStep')} ${step}/3)`}
        variant="brand"
        showBack={true}
        onBackPress={() => setIsDiscardModalVisible(true)}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardAvoid}
      >
        {renderStepIndicator()}

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom + 72 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {renderFormContent()}
        </ScrollView>

        {/* Floating actions container — padded for Android Accessibility button */}
        <View
          style={[
            styles.actionsBar,
            {
              backgroundColor: colors.background.card,
              borderTopColor: colors.border.default,
              paddingBottom: actionBarBottom + Spacing[3.5],
              paddingRight: actionBarRight + Spacing[3.5],
            },
          ]}
        >
          <TouchableOpacity
            onPress={handleBack}
            style={[styles.backBtn, { borderColor: colors.border.default }]}
            activeOpacity={0.7}
          >
            <Text style={[styles.backBtnText, { color: colors.text.secondary }]}>
              {step === 1 ? t('editProfileCancel') : t('editProfileBack')}
            </Text>
          </TouchableOpacity>

          <PrimaryButton
            label={step === 3 ? t('editProfileFinish') : t('editProfileNext')}
            variant="primary"
            onPress={handleNext}
            disabled={step === 2 && !(aadhaar.replace(/\s/g, '').length === 12 && pan.trim().length === 10)}
            style={styles.nextBtn}
          />
        </View>
      </KeyboardAvoidingView>

      <CalendarPicker
        visible={isDobPickerVisible}
        value={dob}
        onClose={() => setIsDobPickerVisible(false)}
        onChange={setDob}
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
      <ConfirmationModal
        visible={isDiscardModalVisible}
        title={t('discardTitle')}
        message={t('discardDesc')}
        confirmLabel={t('discardConfirmLabel')}
        cancelLabel={t('discardCancelLabel')}
        confirmVariant="destructive"
        iconName="alert-circle-outline"
        onConfirm={() => {
          setIsDiscardModalVisible(false);
          router.back();
        }}
        onCancel={() => setIsDiscardModalVisible(false)}
      />

    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardAvoid: {
    flex: 1,
  },
  indicatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing[4],
    paddingHorizontal: Spacing[4],
    borderBottomWidth: 1,
  },
  stepWrapper: {
    alignItems: 'center',
    gap: 4,
    minWidth: 50,
  },
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
  },
  stepLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  stepLine: {
    flex: 1,
    height: 2,
    marginHorizontal: Spacing[1.5],
    maxWidth: 40,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[4],
    // paddingBottom is set dynamically via useAppSafeArea
  },
  card: {
    padding: Spacing[4],
    borderWidth: 1,
  },
  sectionHeading: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    marginBottom: 4,
  },
  sectionSubheading: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    lineHeight: 16,
    marginBottom: Spacing[4],
  },
  inputGroup: {
    marginBottom: Spacing[3.5],
  },
  inputLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semiBold,
    marginBottom: 6,
  },
  textInput: {
    height: 44,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing[3],
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
  },
  inputError: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    marginTop: 4,
  },
  dropdownWrapper: {
    marginBottom: Spacing[3.5],
  },
  phoneInputRowContainer: {
    marginBottom: Spacing[3.5],
  },
  phoneInputRow: {
    flexDirection: 'row',
    gap: Spacing[2],
    alignItems: 'center',
  },
  countryDropdown: {
    width: 105,
  },
  countryStaticBadge: {
    width: 65,
    height: 44,
    borderWidth: 1,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countryStaticText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
  },
  actionsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Spacing[3.5],
    paddingLeft: Spacing[3.5],
    // paddingBottom and paddingRight are set dynamically via useAppSafeArea
    borderTopWidth: 1,
    gap: Spacing[3],
  },
  backBtn: {
    flex: 1,
    height: Layout.buttonHeightLg,
    borderWidth: 1,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
  },
  nextBtn: {
    flex: 2.2,
  },
  successContainer: {
    alignItems: 'center',
    paddingTop: Spacing[6],
  },
  successIconOuter: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[4],
  },
  successIconInner: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing[2],
  },
  successDescription: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: Spacing[4],
    marginBottom: Spacing[6],
  },
  summaryCard: {
    width: '100%',
    marginBottom: Spacing[6],
  },
  summaryTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    letterSpacing: 1.0,
    marginBottom: Spacing[3],
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing[2],
  },
  summaryLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
  },
  summaryVal: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  summaryDivider: {
    height: 1,
    marginVertical: Spacing[1.5],
  },
  doneBtn: {
    width: '100%',
    marginTop: Spacing[2],
  },
  textInputWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  rightIconContainer: {
    position: 'absolute',
    right: 12,
    alignSelf: 'center',
  },
  suggestionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing[2],
    marginTop: -Spacing[2],
    marginBottom: Spacing[3.5],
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
});
