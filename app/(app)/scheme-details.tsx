/**
 * AGS Thangamaligai — Screen: Scheme Details & Enrollment
 *
 * Route: /(app)/scheme-details
 * Renders details of the selected scheme (Flexi Gold or Fixed Term),
 * allows inputting an investment amount, verifying/updating profile sections,
 * agreeing to terms, and joining the scheme.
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppHeader, PrimaryButton, Card, Dropdown, ConfirmationModal } from '@/components/ui';
import { CalendarPicker } from '@/components/ui/CalendarPicker';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';
import { mockSchemes } from '@/features/schemes/data/schemes.mock';
import { SchemeType, SchemeStatus, MetalType } from '@/types';

// Options reused from edit profile
import { RELATIONSHIP_OPTIONS, INDIAN_STATES, COUNTRY_CODES } from './edit-profile';

// Helper to parse phone number
function parsePhoneNumber(fullPhone?: string): { countryCode: string; localNumber: string } {
  if (!fullPhone) return { countryCode: '+91', localNumber: '' };
  const trimmed = fullPhone.trim();
  const sortedCodes = [...COUNTRY_CODES].sort((a, b) => b.value.length - a.value.length);
  for (const item of sortedCodes) {
    if (trimmed.startsWith(item.value)) {
      return { countryCode: item.value, localNumber: trimmed.slice(item.value.length).trim() };
    }
  }
  return { countryCode: '+91', localNumber: trimmed };
}

export default function SchemeDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { type, name: routeName } = params;
  
  const { user, updateUser } = useAuthStore();
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();

  // Selected scheme properties
  const isFixed = type === 'FIXED_TERM';
  const schemeTitleText = routeName ? String(routeName) : (isFixed ? 'Fixed Term Swarna Plan' : 'Flexi Gold Accumulator');
  
  let schemeDescText = isFixed 
    ? 'Maximize your gold savings with a disciplined 11-month fixed instalment plan. Build secure wealth systematically.'
    : 'Save gold at your own convenience. Flexible deposits anytime you wish, tailored to help you build gold wealth at your own pace.';

  if (routeName) {
    const nameStr = String(routeName).toUpperCase();
    if (nameStr.includes('GOLDEN SEED')) {
      schemeDescText = 'Save gold systematically based on gold weight each month and receive a massive 50% discount on making/wastage charges.';
    } else if (nameStr.includes('GOLDEN MONEY')) {
      schemeDescText = 'Disciplined monthly cash saving plan with flexible maturity benefit of 0% wastage or 1 full month instalment bonus.';
    } else if (nameStr.includes('DAILY SAVINGS')) {
      schemeDescText = 'Flexible daily saving option allowing you to save money step-by-step with zero wastage upon redemption.';
    } else if (nameStr.includes('ONE TIME')) {
      schemeDescText = 'Pay a single one-time lump sum and buy your dream jewellery with 100% wastage discount upon maturity.';
    } else if (nameStr.includes('DIGI GOLD')) {
      schemeDescText = 'Start accumulating pure gold digitally from the comfort of your home starting from just ₹100.';
    }
  }

  // Main Scheme Join States
  const [investmentAmount, setInvestmentAmount] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Profile Edit Section States
  const [profileName, setProfileName] = useState(user?.name ?? '');
  const parsedPhone = parsePhoneNumber(user?.phone);
  const [phoneCountry] = useState('+91');
  const [phoneLocal, setPhoneLocal] = useState(parsedPhone.localNumber);
  const [email, setEmail] = useState(user?.email ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [city, setCity] = useState(user?.city ?? '');
  const [state, setState] = useState(user?.state ?? '');
  const [pincode, setPincode] = useState(user?.pincode ?? '');
  const [dob, setDob] = useState(user?.dob ?? '');
  const [anniversaryDate, setAnniversaryDate] = useState(user?.anniversaryDate ?? '');

  // KYC States
  const [aadhaar, setAadhaar] = useState(user?.aadhaarNumber ?? '');
  const [pan, setPan] = useState(user?.panNumber ?? '');

  // Nominee States
  const [nomineeName, setNomineeName] = useState(user?.nomineeName ?? '');
  const [nomineeRelationship, setNomineeRelationship] = useState(user?.nomineeRelationship ?? '');
  const parsedNomineePhone = parsePhoneNumber(user?.nomineePhone);
  const [nomineePhoneCountry] = useState('+91');
  const [nomineePhoneLocal, setNomineePhoneLocal] = useState(parsedNomineePhone.localNumber);

  // Bank States
  const [bankHolderName, setBankHolderName] = useState(user?.bankHolderName ?? '');
  const [bankName, setBankName] = useState(user?.bankName ?? '');
  const [bankBranch, setBankBranch] = useState(user?.bankBranch ?? '');
  const [bankAccountNumber, setBankAccountNumber] = useState(user?.bankAccountNumber ?? '');
  const [confirmBankAccount, setConfirmBankAccount] = useState(user?.bankAccountNumber ?? '');
  const [bankIfsc, setBankIfsc] = useState(user?.bankIfscCode ?? '');

  // Calendar Visibilities
  const [isDobVisible, setIsDobVisible] = useState(false);
  const [isAnniversaryVisible, setIsAnniversaryVisible] = useState(false);

  // Section Expansion States (Accordion)
  const [expandedSection, setExpandedSection] = useState<'basic' | 'kyc' | 'nominee' | 'bank' | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isIncompleteModalVisible, setIsIncompleteModalVisible] = useState(false);
  const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);

  const toggleSection = (section: 'basic' | 'kyc' | 'nominee' | 'bank') => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    // 1. Investment Amount validation
    const amt = Number(investmentAmount.trim());
    if (!investmentAmount.trim()) {
      newErrors.investmentAmount = t('validationAmountRequired');
    } else if (isNaN(amt) || amt < 500) {
      newErrors.investmentAmount = t('validationAmountMin');
    }

    // 2. Terms agreement validation
    if (!agreedToTerms) {
      newErrors.terms = t('validationTermsRequired');
    }

    // 3. Profile details validations
    if (!profileName.trim()) newErrors.profileName = 'Full Name is required';
    if (!phoneLocal.trim()) {
      newErrors.phone = 'Phone Number is required';
    } else if (phoneCountry === '+91' && phoneLocal.trim().length !== 10) {
      newErrors.phone = 'Indian phone number must be 10 digits';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = 'Valid email is required';
    }
    if (!address.trim()) newErrors.address = 'Address is required';
    if (!city.trim()) newErrors.city = 'City is required';
    if (!state.trim()) newErrors.state = 'State is required';
    if (pincode.trim().length !== 6) newErrors.pincode = 'Pincode must be 6 digits';

    // Aadhaar / PAN validations
    const cleanAadhaar = aadhaar.trim();
    if (!cleanAadhaar) {
      newErrors.aadhaar = 'Aadhaar Number is required';
    } else if (cleanAadhaar.length !== 12) {
      newErrors.aadhaar = 'Aadhaar must be 12 digits';
    }

    const cleanPan = pan.trim().toUpperCase();
    if (!cleanPan) {
      newErrors.pan = 'PAN is required';
    } else if (cleanPan.length !== 10) {
      newErrors.pan = 'PAN must be 10 characters';
    }

    // Nominee validation
    if (!nomineeName.trim()) newErrors.nomineeName = 'Nominee Name is required';
    if (!nomineeRelationship) newErrors.nomineeRelationship = 'Nominee Relationship is required';

    // Bank validation
    if (!bankHolderName.trim()) newErrors.bankHolderName = 'Account Holder Name is required';
    if (!bankName.trim()) newErrors.bankName = 'Bank Name is required';
    if (!bankAccountNumber.trim()) {
      newErrors.bankAccountNumber = 'Account Number is required';
    }
    if (bankAccountNumber.trim() !== confirmBankAccount.trim()) {
      newErrors.confirmBankAccount = 'Bank Account Numbers do not match';
    }
    if (bankIfsc.trim().length !== 11) {
      newErrors.bankIfsc = 'IFSC Code must be 11 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleJoinScheme = () => {
    if (!validate()) {
      setIsIncompleteModalVisible(true);
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      
      // Update store with updated profile info
      updateUser({
        name: profileName,
        phone: `${phoneCountry} ${phoneLocal}`,
        email,
        address,
        city,
        state,
        pincode,
        dob,
        anniversaryDate,
        aadhaarNumber: aadhaar,
        panNumber: pan.toUpperCase(),
        nomineeName,
        nomineeRelationship,
        nomineePhone: nomineePhoneLocal ? `${nomineePhoneCountry} ${nomineePhoneLocal}` : undefined,
        bankHolderName,
        bankName,
        bankBranch,
        bankAccountNumber,
        bankIfscCode: bankIfsc.toUpperCase(),
      });

      // Insert new joined scheme mock item
      const newSchemeId = `AGS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      mockSchemes.push({
        id: `scheme-${Date.now()}`,
        schemeId: newSchemeId,
        userId: user?.id ?? 'user-1',
        type: isFixed ? SchemeType.FIXED_TERM : SchemeType.FLEXI_GOLD,
        name: routeName ? String(routeName) : (isFixed ? '11-Month Swarna Plan' : 'Flexi Gold Accumulator'),
        status: SchemeStatus.ACTIVE,
        metal: MetalType.GOLD,
        totalMonths: 11,
        monthsCompleted: 0,
        monthlyInstalment: Number(investmentAmount),
        totalSavedAmount: 0,
        totalWeightSaved: 0,
        rateAtEnrollment: 7200,
        startDate: new Date().toISOString(),
        maturityDate: new Date(Date.now() + 11 * 30 * 24 * 60 * 60 * 1000).toISOString(),
        nextDueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      setIsSuccessModalVisible(true);
    }, 1200);
  };

  const renderSectionHeader = (title: string, isExpanded: boolean, onPress: () => void, errorExists: boolean) => (
    <TouchableOpacity
      style={[
        styles.sectionHeader,
        { 
          backgroundColor: colors.background.elevated,
          borderColor: errorExists ? colors.text.negative : colors.border.default,
        }
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.sectionHeaderLeft}>
        {errorExists ? (
          <MaterialIcons name="error-outline" size={20} color={colors.text.negative} style={{ marginRight: 8 }} />
        ) : (
          <MaterialCommunityIcons name="check-circle-outline" size={20} color={Colors.gold.gold} style={{ marginRight: 8 }} />
        )}
        <Text style={[styles.sectionHeaderTitle, { color: colors.text.primary }]}>{title}</Text>
      </View>
      <MaterialIcons
        name={isExpanded ? 'expand-less' : 'expand-more'}
        size={24}
        color={colors.text.secondary}
      />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background.app }]} edges={['left', 'right']}>
      <AppHeader
        title={t('schemeDetailsTitle')}
        onBackPress={() => router.back()}
        showBack
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Scheme Card */}
          <Card variant="default" style={StyleSheet.flatten([styles.schemeCard, { borderColor: Colors.gold.gold }])}>
            <View style={styles.schemeHeaderRow}>
              <View style={[styles.iconWrap, { backgroundColor: isFixed ? 'rgba(192, 0, 30, 0.1)' : 'rgba(201, 146, 10, 0.1)' }]}>
                <MaterialCommunityIcons 
                  name={isFixed ? 'lock-outline' : 'piggy-bank-outline'} 
                  size={28} 
                  color={isFixed ? colors.brand.primary : Colors.gold.gold} 
                />
              </View>
              <View style={styles.schemeHeaderInfo}>
                <Text style={[styles.schemeTitle, { color: colors.text.primary }]}>{schemeTitleText}</Text>
                <Text style={[styles.schemeSubtitle, { color: colors.text.muted }]}>Tenure: 11 Months</Text>
              </View>
            </View>
            <Text style={[styles.schemeDescription, { color: colors.text.secondary }]}>
              {schemeDescText}
            </Text>
          </Card>

          {/* Investment Input Provision */}
          <Card variant="default" style={StyleSheet.flatten([styles.formCard, { borderColor: colors.border.muted }])}>
            <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>
              {t('enterInvestmentAmount')} <Text style={{ color: colors.text.negative }}>*</Text>
            </Text>
            
            <View style={styles.amountInputRow}>
              <Text style={[styles.currencyPrefix, { color: colors.text.primary }]}>₹</Text>
              <TextInput
                style={[
                  styles.amountInput,
                  {
                    backgroundColor: colors.background.elevated,
                    borderColor: errors.investmentAmount ? colors.text.negative : colors.border.default,
                    color: colors.text.primary,
                  }
                ]}
                placeholder={t('investmentAmountPlaceholder')}
                placeholderTextColor={colors.text.muted}
                value={investmentAmount}
                onChangeText={(val) => {
                  setInvestmentAmount(val.replace(/[^0-9]/g, ''));
                  if (errors.investmentAmount) setErrors(prev => ({ ...prev, investmentAmount: '' }));
                }}
                keyboardType="number-pad"
                maxLength={7}
              />
            </View>
            {errors.investmentAmount && (
              <Text style={[styles.inputError, { color: colors.text.negative }]}>
                {errors.investmentAmount}
              </Text>
            )}
          </Card>

          {/* Inline Profile Editing Section */}
          <Text style={[styles.profileSectionTitle, { color: colors.text.primary }]}>
            {t('editProfileSectionTitle')}
          </Text>

          {/* Basic Details Section */}
          <View style={styles.accordionContainer}>
            {renderSectionHeader(
              '1. Basic Details', 
              expandedSection === 'basic', 
              () => toggleSection('basic'),
              !!(errors.profileName || errors.phone || errors.email || errors.address || errors.city || errors.state || errors.pincode)
            )}
            
            {expandedSection === 'basic' && (
              <View style={[styles.accordionBody, { backgroundColor: colors.background.elevated, borderColor: colors.border.default }]}>
                {/* Full name */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Full Name *</Text>
                <TextInput
                  style={[styles.inputField, { backgroundColor: colors.background.app, color: colors.text.primary, borderColor: errors.profileName ? colors.text.negative : colors.border.default }]}
                  value={profileName}
                  onChangeText={(val) => {
                    setProfileName(val);
                    if (errors.profileName) setErrors(prev => ({ ...prev, profileName: '' }));
                  }}
                  placeholder="e.g. Venkatesh Prasad"
                  placeholderTextColor={colors.text.muted}
                />
                {errors.profileName && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.profileName}</Text>}

                {/* Phone number */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary, marginTop: Spacing[3] }]}>Phone Number *</Text>
                <View style={styles.phoneInputContainer}>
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
                    style={[styles.inputField, { flex: 1, backgroundColor: colors.background.app, color: colors.text.primary, borderColor: errors.phone ? colors.text.negative : colors.border.default }]}
                    value={phoneLocal}
                    onChangeText={(val) => {
                      setPhoneLocal(val.replace(/[^0-9]/g, ''));
                      if (errors.phone) setErrors(prev => ({ ...prev, phone: '' }));
                    }}
                    placeholder="10-digit number"
                    placeholderTextColor={colors.text.muted}
                    keyboardType="phone-pad"
                    maxLength={phoneCountry === '+91' ? 10 : 14}
                  />
                </View>
                {errors.phone && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.phone}</Text>}

                {/* Email Address */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary, marginTop: Spacing[3] }]}>Email Address *</Text>
                <TextInput
                  style={[styles.inputField, { backgroundColor: colors.background.app, color: colors.text.primary, borderColor: errors.email ? colors.text.negative : colors.border.default }]}
                  value={email}
                  onChangeText={(val) => {
                    setEmail(val);
                    if (errors.email) setErrors(prev => ({ ...prev, email: '' }));
                  }}
                  placeholder="e.g. name@example.com"
                  placeholderTextColor={colors.text.muted}
                  keyboardType="email-address"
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
                {errors.email && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.email}</Text>}

                {/* Address */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary, marginTop: Spacing[3] }]}>Address *</Text>
                <TextInput
                  style={[styles.inputField, { backgroundColor: colors.background.app, color: colors.text.primary, borderColor: errors.address ? colors.text.negative : colors.border.default }]}
                  value={address}
                  onChangeText={(val) => {
                    setAddress(val);
                    if (errors.address) setErrors(prev => ({ ...prev, address: '' }));
                  }}
                  placeholder="Street details"
                  placeholderTextColor={colors.text.muted}
                />
                {errors.address && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.address}</Text>}

                {/* City */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary, marginTop: Spacing[3] }]}>City *</Text>
                <TextInput
                  style={[styles.inputField, { backgroundColor: colors.background.app, color: colors.text.primary, borderColor: errors.city ? colors.text.negative : colors.border.default }]}
                  value={city}
                  onChangeText={(val) => {
                    setCity(val);
                    if (errors.city) setErrors(prev => ({ ...prev, city: '' }));
                  }}
                  placeholder="City Name"
                  placeholderTextColor={colors.text.muted}
                />
                {errors.city && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.city}</Text>}

                {/* State */}
                <View style={{ marginTop: Spacing[3] }}>
                  <Dropdown
                    label="State *"
                    options={INDIAN_STATES}
                    value={state}
                    onValueChange={(val) => {
                      setState(val);
                      if (errors.state) setErrors(prev => ({ ...prev, state: '' }));
                    }}
                    searchable
                    searchPlaceholder="Search State..."
                  />
                  {errors.state && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.state}</Text>}
                </View>

                {/* Pincode */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary, marginTop: Spacing[3] }]}>Pincode *</Text>
                <TextInput
                  style={[styles.inputField, { backgroundColor: colors.background.app, color: colors.text.primary, borderColor: errors.pincode ? colors.text.negative : colors.border.default }]}
                  value={pincode}
                  onChangeText={(val) => {
                    setPincode(val.replace(/[^0-9]/g, ''));
                    if (errors.pincode) setErrors(prev => ({ ...prev, pincode: '' }));
                  }}
                  placeholder="6-digit Pincode"
                  placeholderTextColor={colors.text.muted}
                  keyboardType="number-pad"
                  maxLength={6}
                />
                {errors.pincode && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.pincode}</Text>}

                {/* Date of Birth */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary, marginTop: Spacing[3] }]}>Date of Birth</Text>
                <TouchableOpacity onPress={() => setIsDobVisible(true)} activeOpacity={0.7} style={[styles.dateSelector, { backgroundColor: colors.background.app, borderColor: colors.border.default }]}>
                  <Text style={{ color: dob ? colors.text.primary : colors.text.muted }}>{dob || 'Select date'}</Text>
                  <MaterialCommunityIcons name="calendar" size={20} color={colors.text.secondary} />
                </TouchableOpacity>

                {/* Anniversary Date */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary, marginTop: Spacing[3] }]}>Anniversary Date</Text>
                <TouchableOpacity onPress={() => setIsAnniversaryVisible(true)} activeOpacity={0.7} style={[styles.dateSelector, { backgroundColor: colors.background.app, borderColor: colors.border.default }]}>
                  <Text style={{ color: anniversaryDate ? colors.text.primary : colors.text.muted }}>{anniversaryDate || 'Select date'}</Text>
                  <MaterialCommunityIcons name="calendar" size={20} color={colors.text.secondary} />
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* KYC Details Section */}
          <View style={styles.accordionContainer}>
            {renderSectionHeader(
              '2. KYC Verification', 
              expandedSection === 'kyc', 
              () => toggleSection('kyc'),
              !!(errors.aadhaar || errors.pan)
            )}

            {expandedSection === 'kyc' && (
              <View style={[styles.accordionBody, { backgroundColor: colors.background.elevated, borderColor: colors.border.default }]}>
                {/* Aadhaar */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Aadhaar Card Number *</Text>
                <TextInput
                  style={[styles.inputField, { backgroundColor: colors.background.app, color: colors.text.primary, borderColor: errors.aadhaar ? colors.text.negative : colors.border.default }]}
                  value={aadhaar}
                  onChangeText={(val) => {
                    setAadhaar(val.replace(/[^0-9]/g, ''));
                    if (errors.aadhaar) setErrors(prev => ({ ...prev, aadhaar: '' }));
                  }}
                  placeholder="12-digit Aadhaar Number"
                  placeholderTextColor={colors.text.muted}
                  keyboardType="number-pad"
                  maxLength={12}
                />
                {errors.aadhaar && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.aadhaar}</Text>}

                {/* PAN */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary, marginTop: Spacing[3] }]}>PAN Card Number *</Text>
                <TextInput
                  style={[styles.inputField, { backgroundColor: colors.background.app, color: colors.text.primary, borderColor: errors.pan ? colors.text.negative : colors.border.default }]}
                  value={pan}
                  onChangeText={(val) => {
                    setPan(val);
                    if (errors.pan) setErrors(prev => ({ ...prev, pan: '' }));
                  }}
                  placeholder="10-character PAN Card"
                  placeholderTextColor={colors.text.muted}
                  autoCapitalize="characters"
                  maxLength={10}
                />
                {errors.pan && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.pan}</Text>}
              </View>
            )}
          </View>

          {/* Nominee Details Section */}
          <View style={styles.accordionContainer}>
            {renderSectionHeader(
              '3. Nominee Details', 
              expandedSection === 'nominee', 
              () => toggleSection('nominee'),
              !!(errors.nomineeName || errors.nomineeRelationship)
            )}

            {expandedSection === 'nominee' && (
              <View style={[styles.accordionBody, { backgroundColor: colors.background.elevated, borderColor: colors.border.default }]}>
                {/* Nominee Name */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Nominee Full Name *</Text>
                <TextInput
                  style={[styles.inputField, { backgroundColor: colors.background.app, color: colors.text.primary, borderColor: errors.nomineeName ? colors.text.negative : colors.border.default }]}
                  value={nomineeName}
                  onChangeText={(val) => {
                    setNomineeName(val);
                    if (errors.nomineeName) setErrors(prev => ({ ...prev, nomineeName: '' }));
                  }}
                  placeholder="Enter Nominee's Full Name"
                  placeholderTextColor={colors.text.muted}
                />
                {errors.nomineeName && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.nomineeName}</Text>}

                {/* Nominee Relationship */}
                <View style={{ marginTop: Spacing[3] }}>
                  <Dropdown
                    label="Nominee Relationship *"
                    options={RELATIONSHIP_OPTIONS}
                    value={nomineeRelationship}
                    onValueChange={(val) => {
                      setNomineeRelationship(val);
                      if (errors.nomineeRelationship) setErrors(prev => ({ ...prev, nomineeRelationship: '' }));
                    }}
                  />
                  {errors.nomineeRelationship && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.nomineeRelationship}</Text>}
                </View>

                {/* Nominee Phone */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary, marginTop: Spacing[3] }]}>Nominee Phone Number</Text>
                <View style={styles.phoneInputContainer}>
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
                    style={[styles.inputField, { flex: 1, backgroundColor: colors.background.app, color: colors.text.primary, borderColor: colors.border.default }]}
                    value={nomineePhoneLocal}
                    onChangeText={(val) => setNomineePhoneLocal(val.replace(/[^0-9]/g, ''))}
                    placeholder="10-digit number"
                    placeholderTextColor={colors.text.muted}
                    keyboardType="phone-pad"
                    maxLength={nomineePhoneCountry === '+91' ? 10 : 14}
                  />
                </View>
              </View>
            )}
          </View>

          {/* Bank Details Section */}
          <View style={styles.accordionContainer}>
            {renderSectionHeader(
              '4. Bank Details', 
              expandedSection === 'bank', 
              () => toggleSection('bank'),
              !!(errors.bankHolderName || errors.bankName || errors.bankAccountNumber || errors.confirmBankAccount || errors.bankIfsc)
            )}

            {expandedSection === 'bank' && (
              <View style={[styles.accordionBody, { backgroundColor: colors.background.elevated, borderColor: colors.border.default }]}>
                {/* Account Holder Name */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary }]}>Account Holder Name *</Text>
                <TextInput
                  style={[styles.inputField, { backgroundColor: colors.background.app, color: colors.text.primary, borderColor: errors.bankHolderName ? colors.text.negative : colors.border.default }]}
                  value={bankHolderName}
                  onChangeText={(val) => {
                    setBankHolderName(val);
                    if (errors.bankHolderName) setErrors(prev => ({ ...prev, bankHolderName: '' }));
                  }}
                  placeholder="e.g. Venkatesh Prasad"
                  placeholderTextColor={colors.text.muted}
                />
                {errors.bankHolderName && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.bankHolderName}</Text>}

                {/* Bank Name */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary, marginTop: Spacing[3] }]}>Bank Name *</Text>
                <TextInput
                  style={[styles.inputField, { backgroundColor: colors.background.app, color: colors.text.primary, borderColor: errors.bankName ? colors.text.negative : colors.border.default }]}
                  value={bankName}
                  onChangeText={(val) => {
                    setBankName(val);
                    if (errors.bankName) setErrors(prev => ({ ...prev, bankName: '' }));
                  }}
                  placeholder="e.g. State Bank of India"
                  placeholderTextColor={colors.text.muted}
                />
                {errors.bankName && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.bankName}</Text>}

                {/* Branch */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary, marginTop: Spacing[3] }]}>Bank Branch Name</Text>
                <TextInput
                  style={[styles.inputField, { backgroundColor: colors.background.app, color: colors.text.primary, borderColor: colors.border.default }]}
                  value={bankBranch}
                  onChangeText={setBankBranch}
                  placeholder="e.g. T. Nagar Branch"
                  placeholderTextColor={colors.text.muted}
                />

                {/* Account Number */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary, marginTop: Spacing[3] }]}>Bank Account Number *</Text>
                <TextInput
                  style={[styles.inputField, { backgroundColor: colors.background.app, color: colors.text.primary, borderColor: errors.bankAccountNumber ? colors.text.negative : colors.border.default }]}
                  value={bankAccountNumber}
                  onChangeText={(val) => {
                    setBankAccountNumber(val.replace(/[^0-9]/g, ''));
                    if (errors.bankAccountNumber) setErrors(prev => ({ ...prev, bankAccountNumber: '' }));
                  }}
                  placeholder="Account Number"
                  placeholderTextColor={colors.text.muted}
                  keyboardType="number-pad"
                  maxLength={18}
                />
                {errors.bankAccountNumber && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.bankAccountNumber}</Text>}

                {/* Confirm Account Number */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary, marginTop: Spacing[3] }]}>Confirm Bank Account Number *</Text>
                <TextInput
                  style={[styles.inputField, { backgroundColor: colors.background.app, color: colors.text.primary, borderColor: errors.confirmBankAccount ? colors.text.negative : colors.border.default }]}
                  value={confirmBankAccount}
                  onChangeText={(val) => {
                    setConfirmBankAccount(val.replace(/[^0-9]/g, ''));
                    if (errors.confirmBankAccount) setErrors(prev => ({ ...prev, confirmBankAccount: '' }));
                  }}
                  placeholder="Confirm Account Number"
                  placeholderTextColor={colors.text.muted}
                  keyboardType="number-pad"
                  maxLength={18}
                />
                {errors.confirmBankAccount && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.confirmBankAccount}</Text>}

                {/* IFSC */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary, marginTop: Spacing[3] }]}>IFSC Code *</Text>
                <TextInput
                  style={[styles.inputField, { backgroundColor: colors.background.app, color: colors.text.primary, borderColor: errors.bankIfsc ? colors.text.negative : colors.border.default }]}
                  value={bankIfsc}
                  onChangeText={(val) => {
                    setBankIfsc(val);
                    if (errors.bankIfsc) setErrors(prev => ({ ...prev, bankIfsc: '' }));
                  }}
                  placeholder="e.g. SBIN0001234"
                  placeholderTextColor={colors.text.muted}
                  autoCapitalize="characters"
                  maxLength={11}
                />
                {errors.bankIfsc && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.bankIfsc}</Text>}
              </View>
            )}
          </View>

          {/* Agreement Checkbox */}
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => {
              setAgreedToTerms(!agreedToTerms);
              if (errors.terms) setErrors(prev => ({ ...prev, terms: '' }));
            }}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons
              name={agreedToTerms ? 'checkbox-marked' : 'checkbox-blank-outline'}
              size={24}
              color={agreedToTerms ? Colors.gold.gold : colors.text.secondary}
            />
            <Text style={[styles.checkboxText, { color: colors.text.secondary }]}>
              {t('agreeTerms')}
            </Text>
          </TouchableOpacity>
          {errors.terms && (
            <Text style={[styles.inputError, { color: colors.text.negative, marginTop: -Spacing[2], marginBottom: Spacing[4] }]}>
              {errors.terms}
            </Text>
          )}

          {/* Join Scheme Button */}
          <PrimaryButton
            label={t('joinScheme')}
            onPress={handleJoinScheme}
            loading={isLoading}
            fullWidth
            style={styles.joinButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Date Pickers */}
      <CalendarPicker
        visible={isDobVisible}
        value={dob}
        onChange={setDob}
        onClose={() => setIsDobVisible(false)}
        title="Select Date of Birth"
      />

      <CalendarPicker
        visible={isAnniversaryVisible}
        value={anniversaryDate}
        onChange={setAnniversaryDate}
        onClose={() => setIsAnniversaryVisible(false)}
        title="Select Anniversary Date"
      />

      <ConfirmationModal
        visible={isIncompleteModalVisible}
        title="Incomplete Details"
        message={t('validationProfileIncomplete')}
        confirmLabel="OK"
        confirmVariant="primary"
        iconName="alert-circle-outline"
        onConfirm={() => setIsIncompleteModalVisible(false)}
      />

      <ConfirmationModal
        visible={isSuccessModalVisible}
        title={t('joinSuccessTitle')}
        message={t('joinSuccessMessage')}
        confirmLabel="View My Schemes"
        confirmVariant="success"
        iconName="check-circle-outline"
        onConfirm={() => {
          setIsSuccessModalVisible(false);
          router.replace('/(app)/(tabs)/schemes');
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[3],
    paddingBottom: Spacing[8],
  },
  schemeCard: {
    padding: Spacing[4],
    borderWidth: 1.5,
    borderRadius: Radius.lg,
    marginBottom: Spacing[4],
  },
  schemeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing[3],
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing[3],
  },
  schemeHeaderInfo: {
    flex: 1,
  },
  schemeTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  schemeSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
  },
  schemeDescription: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
  formCard: {
    padding: Spacing[4],
    marginBottom: Spacing[4],
  },
  inputLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
    marginBottom: Spacing[2],
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencyPrefix: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    marginRight: Spacing[2],
  },
  amountInput: {
    flex: 1,
    height: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing[3],
    fontFamily: FontFamily.medium,
    fontSize: FontSize.md,
  },
  inputError: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    marginTop: Spacing[1.5],
  },
  profileSectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    marginTop: Spacing[3],
    marginBottom: Spacing[3],
  },
  accordionContainer: {
    marginBottom: Spacing[3],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing[3.5],
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionHeaderTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semiBold,
  },
  accordionBody: {
    padding: Spacing[4],
    borderWidth: 1,
    borderTopWidth: 0,
    borderBottomLeftRadius: Radius.md,
    borderBottomRightRadius: Radius.md,
  },
  fieldLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    marginBottom: 6,
  },
  inputField: {
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing[3],
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
  },
  fieldError: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    marginTop: 4,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    gap: Spacing[2],
  },
  countryDropdown: {
    width: 90,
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
  dateSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing[3],
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
    marginTop: Spacing[4],
    marginBottom: Spacing[4],
    paddingHorizontal: Spacing[1],
  },
  checkboxText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    flex: 1,
  },
  joinButton: {
    marginTop: Spacing[2],
  },
  suggestionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing[2],
    marginTop: Spacing[2],
    marginBottom: Spacing[2],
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
