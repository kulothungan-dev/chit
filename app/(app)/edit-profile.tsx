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

import React, { useState } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppHeader, PrimaryButton, Card, Dropdown } from '@/components/ui';
import { CalendarPicker } from '@/components/ui/CalendarPicker';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/hooks/useTheme';
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';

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
  { label: 'Andaman and Nicobar Islands', value: 'Andaman and Nicobar Islands' },
  { label: 'Chandigarh', value: 'Chandigarh' },
  { label: 'Dadra and Nagar Haveli and Daman and Diu', value: 'Dadra and Nagar Haveli and Daman and Diu' },
  { label: 'Delhi', value: 'Delhi' },
  { label: 'Jammu and Kashmir', value: 'Jammu and Kashmir' },
  { label: 'Ladakh', value: 'Ladakh' },
  { label: 'Lakshadweep', value: 'Lakshadweep' },
  { label: 'Puducherry', value: 'Puducherry' },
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

  // Wizard state: 1 (Basic), 2 (KYC), 3 (Nominee), 4 (Bank), 5 (Finished)
  const [step, setStep] = useState(1);

  // Step 1: Basic States
  const [name, setName] = useState(user?.name ?? '');
  const initialPhoneParsed = parsePhoneNumber(user?.phone);
  const [phoneCountryCode, setPhoneCountryCode] = useState(initialPhoneParsed.countryCode);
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
  const [nomineePhoneCountryCode, setNomineePhoneCountryCode] = useState(initialNomineePhoneParsed.countryCode);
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
      if (!address.trim()) newErrors.address = 'Address is required';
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
      if (!cleanPan) {
        newErrors.pan = 'PAN Card Number is required';
      } else if (cleanPan.length !== 10) {
        newErrors.pan = 'PAN must be exactly 10 characters';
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
    } else if (currentStep === 4) {
      if (!bankHolderName.trim()) newErrors.bankHolderName = 'Account Holder Name is required';
      if (!bankAccountNumber.trim()) {
        newErrors.bankAccountNumber = 'Account Number is required';
      }
      if (!confirmBankAccountNumber.trim()) {
        newErrors.confirmBankAccountNumber = 'Confirm Account Number is required';
      } else if (bankAccountNumber.trim() !== confirmBankAccountNumber.trim()) {
        newErrors.confirmBankAccountNumber = 'Bank Account Numbers do not match';
      }
      if (!bankIfscCode.trim()) {
        newErrors.bankIfscCode = 'IFSC Code is required';
      } else if (bankIfscCode.trim().length !== 11) {
        newErrors.bankIfscCode = 'IFSC Code must be exactly 11 characters';
      }
      if (!bankName.trim()) newErrors.bankName = 'Bank Name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      if (step < 4) {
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
          bankHolderName,
          bankAccountNumber,
          bankIfscCode: bankIfscCode.trim().toUpperCase(),
          bankName,
          bankBranch,
        });
        setStep(5);
      }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      router.back();
    }
  };

  // ─── Render Components ───────────────────────────────────────────────────────

  const renderStepIndicator = () => {
    const steps = [
      { id: 1, label: 'Basic' },
      { id: 2, label: 'KYC' },
      { id: 3, label: 'Nominee' },
      { id: 4, label: 'Bank' },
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
            <Text style={[styles.sectionHeading, { color: colors.text.primary }]}>Basic Details</Text>
            <Text style={[styles.sectionSubheading, { color: colors.text.secondary }]}>
              Please update your basic contact details and address.
            </Text>

            <FormInput
              label="Full Name"
              placeholder="e.g. Venkatesh Prasad"
              value={name}
              onChangeText={setName}
              error={errors.name}
              autoCapitalize="words"
              required
            />

            <View style={styles.phoneInputRowContainer}>
              <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>
                Phone Number
                <Text style={{ color: colors.text.negative }}> *</Text>
              </Text>
              <View style={styles.phoneInputRow}>
                <Dropdown
                  options={COUNTRY_CODES}
                  value={phoneCountryCode}
                  onValueChange={(val) => {
                    setPhoneCountryCode(val);
                    if (val === '+91') {
                      setPhoneLocal((prev) => prev.replace(/[^0-9]/g, '').slice(0, 10));
                    }
                  }}
                  style={styles.countryDropdown}
                />
                <TextInput
                  style={[
                    styles.textInput,
                    {
                      backgroundColor: colors.background.elevated,
                      borderColor: errors.phone ? colors.text.negative : colors.border.default,
                      color: colors.text.primary,
                      flex: 1,
                    },
                  ]}
                  placeholder="e.g. 98765 43210"
                  placeholderTextColor={colors.text.muted}
                  value={phoneLocal}
                  onChangeText={(val) => {
                    const clean = val.replace(/[^0-9]/g, '');
                    const max = phoneCountryCode === '+91' ? 10 : 14;
                    setPhoneLocal(clean.slice(0, max));
                  }}
                  keyboardType="phone-pad"
                  autoCorrect={false}
                  maxLength={phoneCountryCode === '+91' ? 10 : 14}
                />
              </View>
              {errors.phone && <Text style={[styles.inputError, { color: colors.text.negative }]}>{errors.phone}</Text>}
            </View>

            <FormInput
              label="Email Address"
              placeholder="e.g. name@example.com"
              value={email}
              onChangeText={setEmail}
              error={errors.email}
              keyboardType="email-address"
              required
            />

            <FormInput
              label="Address"
              placeholder="Door No, Street Name"
              value={address}
              onChangeText={setAddress}
              error={errors.address}
              autoCapitalize="sentences"
              required
            />

            <FormInput
              label="City"
              placeholder="e.g. Chennai"
              value={city}
              onChangeText={setCity}
              error={errors.city}
              autoCapitalize="words"
              required
            />

            <View style={styles.dropdownWrapper}>
              <Dropdown
                label="State"
                options={INDIAN_STATES}
                value={state}
                onValueChange={(val) => setState(val)}
                searchable
                searchPlaceholder="Search State..."
                required
              />
              {errors.state && (
                <Text style={[styles.inputError, { color: colors.text.negative, marginTop: 4 }]}>
                  {errors.state}
                </Text>
              )}
            </View>

            <FormInput
              label="Pincode"
              placeholder="6-digit Pincode"
              value={pincode}
              onChangeText={(txt) => setPincode(txt.replace(/[^0-9]/g, ''))}
              error={errors.pincode}
              keyboardType="number-pad"
              maxLength={6}
              required
            />

            <FormInput
              label="Date of Birth"
              placeholder="YYYY-MM-DD"
              value={dob}
              onChangeText={setDob}
              error={errors.dob}
              isDatePicker
              onPress={() => setIsDobPickerVisible(true)}
            />

            <FormInput
              label="Anniversary Date"
              placeholder="YYYY-MM-DD"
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
            <Text style={[styles.sectionHeading, { color: colors.text.primary }]}>KYC Verification</Text>
            <Text style={[styles.sectionSubheading, { color: colors.text.secondary }]}>
              Enter your government ID credentials for security.
            </Text>

            <FormInput
              label="Aadhaar Card Number"
              placeholder="12-digit Aadhaar Number"
              value={aadhaar}
              onChangeText={(txt) => setAadhaar(txt.replace(/[^0-9]/g, ''))}
              error={errors.aadhaar}
              keyboardType="number-pad"
              maxLength={12}
              required
            />

            <FormInput
              label="PAN Card Number"
              placeholder="10-character PAN Code"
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
            <Text style={[styles.sectionHeading, { color: colors.text.primary }]}>Nominee Details</Text>
            <Text style={[styles.sectionSubheading, { color: colors.text.secondary }]}>
              Add nominee information to manage your account fallback.
            </Text>

            <FormInput
              label="Nominee Full Name"
              placeholder="Enter Nominee's Name"
              value={nomineeName}
              onChangeText={setNomineeName}
              error={errors.nomineeName}
              autoCapitalize="words"
              required
            />

            <View style={styles.dropdownWrapper}>
              <Dropdown
                label="Nominee Relationship"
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
              <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>Nominee Phone Number</Text>
              <View style={styles.phoneInputRow}>
                <Dropdown
                  options={COUNTRY_CODES}
                  value={nomineePhoneCountryCode}
                  onValueChange={(val) => {
                    setNomineePhoneCountryCode(val);
                    if (val === '+91') {
                      setNomineePhoneLocal((prev) => prev.replace(/[^0-9]/g, '').slice(0, 10));
                    }
                  }}
                  style={styles.countryDropdown}
                />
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
                  placeholder="Enter Nominee's Phone"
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

      case 4:
        return (
          <Card variant="default" style={StyleSheet.flatten([styles.card, { borderColor: colors.border.muted }])}>
            <Text style={[styles.sectionHeading, { color: colors.text.primary }]}>Bank Details</Text>
            <Text style={[styles.sectionSubheading, { color: colors.text.secondary }]}>
              Fill in your bank credentials for payout procedures.
            </Text>

            <FormInput
              label="Account Holder Name"
              placeholder="Name as in Bank Account"
              value={bankHolderName}
              onChangeText={setBankHolderName}
              error={errors.bankHolderName}
              autoCapitalize="words"
              required
            />

            <FormInput
              label="Bank Name"
              placeholder="e.g. State Bank of India"
              value={bankName}
              onChangeText={setBankName}
              error={errors.bankName}
              autoCapitalize="words"
              required
            />

            <FormInput
              label="Bank Branch Name"
              placeholder="e.g. T. Nagar Branch"
              value={bankBranch}
              onChangeText={setBankBranch}
              error={errors.bankBranch}
              autoCapitalize="words"
            />

            <FormInput
              label="Bank Account Number"
              placeholder="Account Number"
              value={bankAccountNumber}
              onChangeText={(txt) => setBankAccountNumber(txt.replace(/[^0-9]/g, ''))}
              error={errors.bankAccountNumber}
              keyboardType="number-pad"
              required
            />

            <FormInput
              label="Confirm Bank Account Number"
              placeholder="Confirm Account Number"
              value={confirmBankAccountNumber}
              onChangeText={(txt) => setConfirmBankAccountNumber(txt.replace(/[^0-9]/g, ''))}
              error={errors.confirmBankAccountNumber}
              keyboardType="number-pad"
              required
            />

            <FormInput
              label="IFSC Code"
              placeholder="e.g. SBIN0001234"
              value={bankIfscCode}
              onChangeText={setBankIfscCode}
              error={errors.bankIfscCode}
              autoCapitalize="characters"
              maxLength={11}
              required
            />
          </Card>
        );

      case 5:
        // Mask helper
        const maskValue = (val: string, visibleDigits: number) => {
          if (!val) return 'Not Provided';
          if (val.length <= visibleDigits) return val;
          return '•'.repeat(val.length - visibleDigits) + val.slice(-visibleDigits);
        };

        return (
          <View style={styles.successContainer}>
            <View style={[styles.successIconOuter, { backgroundColor: isDark ? '#1C3224' : '#E8F5E9' }]}>
              <View style={[styles.successIconInner, { backgroundColor: isDark ? '#2E7D32' : '#C8E6C9' }]}>
                <MaterialCommunityIcons name="check-decagram" size={48} color={isDark ? '#81C784' : '#2E7D32'} />
              </View>
            </View>

            <Text style={[styles.successTitle, { color: colors.text.primary }]}>Profile Completed!</Text>
            <Text style={[styles.successDescription, { color: colors.text.secondary }]}>
              Your information has been successfully updated and verified in our secure database.
            </Text>

            <Card
              variant="default"
              style={StyleSheet.flatten([styles.card, styles.summaryCard, { borderColor: colors.border.muted }])}
            >
              <Text style={[styles.summaryTitle, { color: colors.brand.primary }]}>SUMMARY DETAILS</Text>

              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.text.muted }]}>Name</Text>
                <Text style={[styles.summaryVal, { color: colors.text.primary }]}>{name}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.text.muted }]}>City</Text>
                <Text style={[styles.summaryVal, { color: colors.text.primary }]}>{city}</Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.text.muted }]}>Address</Text>
                <Text style={[styles.summaryVal, { color: colors.text.primary, maxWidth: '60%', textAlign: 'right' }]}>
                  {address}, {state} - {pincode}
                </Text>
              </View>

              {dob ? (
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryLabel, { color: colors.text.muted }]}>Date of Birth</Text>
                  <Text style={[styles.summaryVal, { color: colors.text.primary }]}>{dob}</Text>
                </View>
              ) : null}

              {anniversaryDate ? (
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryLabel, { color: colors.text.muted }]}>Anniversary</Text>
                  <Text style={[styles.summaryVal, { color: colors.text.primary }]}>{anniversaryDate}</Text>
                </View>
              ) : null}

              <View style={[styles.summaryDivider, { backgroundColor: colors.border.default }]} />

              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.text.muted }]}>Aadhaar Card</Text>
                <Text style={[styles.summaryVal, { color: colors.text.primary }]}>{maskValue(aadhaar, 4)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.text.muted }]}>PAN Code</Text>
                <Text style={[styles.summaryVal, { color: colors.text.primary }]}>{maskValue(pan, 2)}</Text>
              </View>

              <View style={[styles.summaryDivider, { backgroundColor: colors.border.default }]} />

              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.text.muted }]}>Nominee</Text>
                <Text style={[styles.summaryVal, { color: colors.text.primary }]}>
                  {nomineeName} ({nomineeRelationship})
                </Text>
              </View>

              <View style={[styles.summaryDivider, { backgroundColor: colors.border.default }]} />

              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.text.muted }]}>Bank Account</Text>
                <Text style={[styles.summaryVal, { color: colors.text.primary }]}>{maskValue(bankAccountNumber, 4)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.text.muted }]}>Bank Name</Text>
                <Text style={[styles.summaryVal, { color: colors.text.primary }]}>
                  {bankName} ({bankBranch || 'N/A'})
                </Text>
              </View>
            </Card>

            <PrimaryButton
              label="Return to Profile"
              variant="primary"
              onPress={() => router.replace('/profile')}
              style={styles.doneBtn}
            />
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background.app }]} edges={['left', 'right']}>
      {/* Header */}
      <AppHeader
        title={step === 5 ? 'Wizard Finished' : `Edit Profile (Step ${step}/4)`}
        variant="brand"
        showBack={step < 5}
        onBackPress={handleBack}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        {step < 5 && renderStepIndicator()}

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {renderFormContent()}
        </ScrollView>

        {/* Floating actions container */}
        {step < 5 && (
          <View style={[styles.actionsBar, { backgroundColor: colors.background.card, borderTopColor: colors.border.default }]}>
            <TouchableOpacity
              onPress={handleBack}
              style={[styles.backBtn, { borderColor: colors.border.default }]}
              activeOpacity={0.7}
            >
              <Text style={[styles.backBtnText, { color: colors.text.secondary }]}>
                {step === 1 ? 'Cancel' : 'Back'}
              </Text>
            </TouchableOpacity>

            <PrimaryButton
              label={step === 4 ? 'Finish' : 'Continue'}
              variant="primary"
              onPress={handleNext}
              style={styles.nextBtn}
            />
          </View>
        )}
      </KeyboardAvoidingView>

      <CalendarPicker
        visible={isDobPickerVisible}
        value={dob}
        onClose={() => setIsDobPickerVisible(false)}
        onChange={setDob}
        title="Select Date of Birth"
        maxYear={new Date().getFullYear()}
      />

      <CalendarPicker
        visible={isAnniversaryPickerVisible}
        value={anniversaryDate}
        onClose={() => setIsAnniversaryPickerVisible(false)}
        onChange={setAnniversaryDate}
        title="Select Anniversary Date"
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
    paddingBottom: Spacing[24], // room for action floating bar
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
  actionsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing[3.5],
    borderTopWidth: 1,
    gap: Spacing[3],
  },
  backBtn: {
    flex: 1,
    height: 48,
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
});
