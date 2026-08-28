/**
 * AGS Thangamaligai — Screen: Investment & Enrollment Details
 *
 * Route: /(app)/investment
 * Renders the denomination options, allows editing/verifying profile details,
 * shows a scheme information popup on join click, and handles scheme joining.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  Platform,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  TouchableWithoutFeedback,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppHeader, PrimaryButton, Card, Dropdown, ConfirmationModal, KeyboardAvoidingContainer } from '@/components/ui';
import { CalendarPicker } from '@/components/ui/CalendarPicker';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/hooks/useTheme';
import { useAppSafeArea } from '@/hooks/useAppSafeArea';
import { useTranslation } from '@/utils/i18n';
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';
import { useSchemeStore } from '@/stores/schemeStore';
import { useRateStore } from '@/stores/rateStore';
import { SchemeType, SchemeStatus, MetalType, NotificationType } from '@/types';
import { sendAppNotification } from '@/services/notificationTemplates';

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

const DENOMINATIONS = [500, 1000, 2000, 3000, 5000, 10000, 20000, 30000, 50000];

export default function InvestmentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { type, name: routeName, amount: paramAmount } = params;

  const { user, updateUser } = useAuthStore();
  const addScheme = useSchemeStore((state) => state.addScheme);
  const recordPaymentAttempt = useSchemeStore((state) => state.recordPaymentAttempt);
  const liveGoldRate = useRateStore((state) => state.currentRates.gold.ratePerGram);
  const { colors, isDark } = useTheme();
  const { t, language } = useTranslation();
  const { scrollBottom, actionBarBottom } = useAppSafeArea();

  const isFixed = type === 'FIXED_TERM';
  const schemeTitleText = routeName ? String(routeName) : (isFixed ? 'Fixed Term Swarna Plan' : 'Flexi Gold Accumulator');

  // Selected Denomination State (Default to 1000 as per prompt description)
  const [selectedAmount, setSelectedAmount] = useState<number>(() => {
    if (paramAmount) {
      const parsed = parseInt(String(paramAmount), 10);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
    return 1000;
  });

  // Gold grams calculation: contribution ÷ live board rate (recalculates reactively)
  const goldGrams = selectedAmount / liveGoldRate;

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

  // Calendar Visibilities
  const [isDobVisible, setIsDobVisible] = useState(false);
  const [isAnniversaryVisible, setIsAnniversaryVisible] = useState(false);

  // Section Expansion States (Accordion)
  const isBasicFilled = 
    profileName.trim() !== '' &&
    phoneLocal.trim() !== '' &&
    !(phoneCountry === '+91' && phoneLocal.trim().length !== 10) &&
    email.trim() !== '' &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
    city.trim() !== '' &&
    state.trim() !== '' &&
    pincode.trim().length === 6;

  const isKycFilled = 
    aadhaar.trim().length === 12 &&
    pan.trim().length === 10;

  const isNomineeFilled = 
    nomineeName.trim() !== '' &&
    nomineeRelationship !== '';

  const [expandedSections, setExpandedSections] = useState<Record<'basic' | 'kyc' | 'nominee', boolean>>({
    basic: !isBasicFilled,
    kyc: !isKycFilled,
    nominee: !isNomineeFilled,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const denominationsList = React.useMemo(() => {
    if (selectedAmount && !DENOMINATIONS.includes(selectedAmount)) {
      return [...DENOMINATIONS, selectedAmount].sort((a, b) => a - b);
    }
    return DENOMINATIONS;
  }, [selectedAmount]);
  
  // Modals / Popups States
  const [isInfoPopupVisible, setIsInfoPopupVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isIncompleteModalVisible, setIsIncompleteModalVisible] = useState(false);
  const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);
  const [isFailedModalVisible, setIsFailedModalVisible] = useState(false);
  const [lastSchemeId, setLastSchemeId] = useState<string>('');

  const toggleSection = (section: 'basic' | 'kyc' | 'nominee') => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const validate = (): Record<string, string> => {
    const newErrors: Record<string, string> = {};

    // 1. Amount selection validation
    if (!selectedAmount) {
      newErrors.investmentAmount = 'Please select a valid investment amount';
    }

    // 2. Profile details validations
    if (!profileName.trim()) newErrors.profileName = 'Full Name is required';
    if (!phoneLocal.trim()) {
      newErrors.phone = 'Phone Number is required';
    } else if (phoneCountry === '+91' && phoneLocal.trim().length !== 10) {
      newErrors.phone = 'Indian phone number must be 10 digits';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = 'Valid email is required';
    }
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

    return newErrors;
  };

  const handleJoinClick = () => {
    const validationErrors = validate();
    setErrors(validationErrors);
    const isValid = Object.keys(validationErrors).length === 0;
    if (!isValid) {
      const hasBasicError = !!(validationErrors.profileName || validationErrors.phone || validationErrors.email || validationErrors.city || validationErrors.state || validationErrors.pincode);
      const hasKycError = !!(validationErrors.aadhaar || validationErrors.pan);
      const hasNomineeError = !!(validationErrors.nomineeName || validationErrors.nomineeRelationship);

      setExpandedSections(prev => ({
        basic: hasBasicError ? true : prev.basic,
        kyc: hasKycError ? true : prev.kyc,
        nominee: hasNomineeError ? true : prev.nominee,
      }));

      setIsIncompleteModalVisible(true);
      return;
    }
    setIsInfoPopupVisible(true);
  };

  const handleIncompleteConfirm = () => {
    setIsIncompleteModalVisible(false);
    setExpandedSections({
      basic: !isBasicFilled,
      kyc: !isKycFilled,
      nominee: !isNomineeFilled,
    });
  };

  const handlePayNow = () => {
    setIsInfoPopupVisible(false);
    setIsLoading(true);

    // Simulate 2-second payment processing, then randomly succeed or fail
    setTimeout(() => {
      setIsLoading(false);

      // 80% success, 20% failure simulation (adjust ratio as needed)
      const isSuccess = Math.random() < 0.8;

      const newSchemeId = `AGS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

      if (isSuccess) {
        // Update profile info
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
        });

        // Create scheme with initial baseline values set to 0.
        // The first paid instalment is recorded as a transaction via recordPaymentAttempt,
        // so setting monthsCompleted, totalSavedAmount, and totalWeightSaved to 0 here
        // prevents double-counting (1 baseline + 1 payment = 2) and correctly results in exactly 1.
        addScheme({
          id: `scheme-${Date.now()}`,
          schemeId: newSchemeId,
          userId: user?.id ?? 'user-1',
          type: isFixed ? SchemeType.FIXED_TERM : SchemeType.FLEXI_GOLD,
          name: schemeTitleText,
          status: SchemeStatus.ACTIVE,
          metal: MetalType.GOLD,
          totalMonths: 11,
          monthsCompleted: 0,
          monthlyInstalment: selectedAmount,
          totalSavedAmount: 0,
          totalWeightSaved: 0,
          rateAtEnrollment: liveGoldRate,
          startDate: new Date().toISOString(),
          maturityDate: new Date(Date.now() + 11 * 30 * 24 * 60 * 60 * 1000).toISOString(),
          nextDueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });

        // Record first instalment receipt with live rate + idempotency key
        const iKey = `INV-${newSchemeId}-${Date.now()}`;
        recordPaymentAttempt(newSchemeId, 'Success', selectedAmount, 'Online Payment', liveGoldRate, iKey);
        setLastSchemeId(newSchemeId);

        // Fire local notification using centralized sendAppNotification
        sendAppNotification(NotificationType.SCHEME_JOIN, {
          schemeName: schemeTitleText,
          schemeId: newSchemeId,
        });

        setIsSuccessModalVisible(true);
      } else {
        // Record failed attempt (no scheme created)
        recordPaymentAttempt(newSchemeId, 'Failed', selectedAmount, 'Online Payment', liveGoldRate);

        sendAppNotification(NotificationType.PAYMENT_FAILED, {
          schemeName: schemeTitleText,
        });

        setIsFailedModalVisible(true);
      }
    }, 2000);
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

  const styles = getStyles(colors, isDark);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background.app }]} edges={['left', 'right']}>
      <AppHeader
        title={t('schemeInvestmentTitle')}
        onBackPress={() => router.back()}
        showBack
      />

      <KeyboardAvoidingContainer
        style={styles.keyboardView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom }]}
        scrollable
      >
          {/* Scheme Info Pill */}
          <View style={[styles.schemePill, { backgroundColor: colors.background.elevated, borderColor: colors.border.muted }]}>
            <MaterialCommunityIcons name="crown-outline" size={20} color={Colors.gold.gold} />
            <Text style={[styles.schemePillText, { color: colors.text.primary }]}>
              Joining: <Text style={{ fontFamily: FontFamily.bold }}>{schemeTitleText}</Text>
            </Text>
          </View>

          {/* Payment Choose Denomination Section */}
          <Card variant="default" style={styles.denomCard}>
            <Text style={[styles.sectionLabel, { color: colors.text.secondary }]}>
              Choose Monthly Instalment Amount
            </Text>
            
            <View style={styles.denomGrid}>
              {denominationsList.map((amt) => {
                const isSelected = selectedAmount === amt;
                return (
                  <TouchableOpacity
                    key={amt}
                    style={[
                      styles.denomTab,
                      { backgroundColor: colors.background.app, borderColor: colors.border.default },
                      isSelected && styles.denomTabSelected,
                    ]}
                    onPress={() => setSelectedAmount(amt)}
                    activeOpacity={0.8}
                  >
                    <Text style={[
                      styles.denomTabText,
                      { color: colors.text.secondary },
                      isSelected && styles.denomTabTextSelected,
                    ]}>
                      ₹{amt.toLocaleString('en-IN')}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            
            <View style={styles.selectedAmountDisplay}>
              <Text style={[styles.displayLabel, { color: colors.text.secondary }]}>Monthly Contribution:</Text>
              <Text style={styles.displayValue}>₹{selectedAmount.toLocaleString('en-IN')}</Text>
            </View>
          </Card>

          {/* User Information Forms Accordion */}
          <Text style={[styles.accordionTitle, { color: colors.text.primary }]}>
            Verify Personal & Nominee Details
          </Text>

          {/* 1. Basic Information Section */}
          <View style={styles.accordionContainer}>
            {renderSectionHeader(
              '1. Basic Information', 
              expandedSections.basic, 
              () => toggleSection('basic'),
              !!(errors.profileName || errors.phone || errors.email || errors.city || errors.state || errors.pincode)
            )}
            
            {expandedSections.basic && (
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
                  placeholder={t('namePlaceholderInvestment')}
                  placeholderTextColor={colors.text.muted}
                />
                {errors.profileName && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.profileName}</Text>}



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
                {errors.email && <Text style={[styles.fieldError, { color: colors.text.negative }, { marginBottom: Spacing[2] }]}>{errors.email}</Text>}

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

                {/* Address */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary, marginTop: Spacing[3] }]}>{t('addressDetail')}</Text>
                <TextInput
                  style={[styles.inputField, { backgroundColor: colors.background.app, color: colors.text.primary, borderColor: colors.border.default }]}
                  value={address}
                  onChangeText={(val) => {
                    setAddress(val);
                  }}
                  placeholder={t('streetPlaceholder')}
                  placeholderTextColor={colors.text.muted}
                />

                {/* City */}
                <Text style={[styles.fieldLabel, { color: colors.text.secondary, marginTop: Spacing[3] }]}>City *</Text>
                <TextInput
                  style={[styles.inputField, { backgroundColor: colors.background.app, color: colors.text.primary, borderColor: errors.city ? colors.text.negative : colors.border.default }]}
                  value={city}
                  onChangeText={(val) => {
                    setCity(val);
                    if (errors.city) setErrors(prev => ({ ...prev, city: '' }));
                  }}
                  placeholder={t('cityPlaceholder')}
                  placeholderTextColor={colors.text.muted}
                />
                {errors.city && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.city}</Text>}

                {/* State */}
                <View style={{ marginTop: Spacing[3] }}>
                  <Dropdown
                    label={`${t('stateLabel')} *`}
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


              </View>
            )}
          </View>

          {/* 2. KYC Verification Section */}
          <View style={styles.accordionContainer}>
            {renderSectionHeader(
              '2. KYC Verification', 
              expandedSections.kyc, 
              () => toggleSection('kyc'),
              !!(errors.aadhaar || errors.pan)
            )}

            {expandedSections.kyc && (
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

          {/* 3. Nominee Details Section */}
          <View style={styles.accordionContainer}>
            {renderSectionHeader(
              '3. Nominee Details', 
              expandedSections.nominee, 
              () => toggleSection('nominee'),
              !!(errors.nomineeName || errors.nomineeRelationship)
            )}

            {expandedSections.nominee && (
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
                  placeholder={t('nomineeFullNamePlaceholder')}
                  placeholderTextColor={colors.text.muted}
                />
                {errors.nomineeName && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.nomineeName}</Text>}

                {/* Nominee Relationship */}
                <View style={{ marginTop: Spacing[3] }}>
                  <Dropdown
                    label={`${t('nomineeRelationshipLabel')} *`}
                    options={RELATIONSHIP_OPTIONS}
                    value={nomineeRelationship}
                    onValueChange={(val) => {
                      setNomineeRelationship(val);
                      if (errors.nomineeRelationship) setErrors(prev => ({ ...prev, nomineeRelationship: '' }));
                    }}
                  />
                  {errors.nomineeRelationship && <Text style={[styles.fieldError, { color: colors.text.negative }]}>{errors.nomineeRelationship}</Text>}
                </View>


              </View>
            )}
          </View>

          {/* Join New Scheme Button */}
          <PrimaryButton
            label={t('joinNewSchemeBtn')}
            onPress={handleJoinClick}
            fullWidth
            style={styles.joinBtn}
          />
        </KeyboardAvoidingContainer>



      {/* Incomplete details error Modal */}
      <ConfirmationModal
        visible={isIncompleteModalVisible}
        title={t('incompleteDetails')}
        message={t('validationProfileIncomplete') || 'Please fill in all the required fields in the forms above.'}
        confirmLabel={t('ok')}
        confirmVariant="primary"
        iconName="alert-circle-outline"
        onConfirm={handleIncompleteConfirm}
      />

      {/* ── Payment Success Modal ── */}
      <Modal
        visible={isSuccessModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {}}
      >
        <View style={styles.resultOverlay}>
          <View style={[styles.resultCard, { backgroundColor: colors.background.elevated }]}>
            {/* Green circle icon */}
            <View style={[styles.resultIconCircle, { backgroundColor: 'rgba(34,197,94,0.12)' }]}>
              <MaterialCommunityIcons name="check-circle" size={56} color="#22c55e" />
            </View>

            <Text style={[styles.resultTitle, { color: '#22c55e' }]}>{t('paymentSuccessTitle')}</Text>
            <Text style={[styles.resultSubtitle, { color: colors.text.secondary }]}>
              {language === 'Tamil'
                ? `உங்களது முதல் தவணைத் தொகையான ₹${selectedAmount.toLocaleString('en-IN')} பெறப்பட்டது.`
                : `Your first instalment of ₹${selectedAmount.toLocaleString('en-IN')} has been received.`}
            </Text>

            {/* Receipt strip */}
            <View style={[styles.resultReceiptStrip, { backgroundColor: colors.background.app, borderColor: colors.border.muted }]}>
              <View style={styles.resultReceiptRow}>
                <Text style={[styles.resultReceiptLabel, { color: colors.text.muted }]}>{t('schemeId')}</Text>
                <Text style={[styles.resultReceiptValue, { color: colors.text.primary }]}>{lastSchemeId}</Text>
              </View>
              <View style={styles.resultReceiptRow}>
                <Text style={[styles.resultReceiptLabel, { color: colors.text.muted }]}>{t('amountPaid')}</Text>
                <Text style={[styles.resultReceiptValue, { color: '#22c55e' }]}>₹{selectedAmount.toLocaleString('en-IN')}</Text>
              </View>
              <View style={styles.resultReceiptRow}>
                <Text style={[styles.resultReceiptLabel, { color: colors.text.muted }]}>{t('goldCredited')}</Text>
                <Text style={[styles.resultReceiptValue, { color: Colors.gold.gold }]}>{goldGrams.toFixed(4)} g</Text>
              </View>
              <View style={styles.resultReceiptRow}>
                <Text style={[styles.resultReceiptLabel, { color: colors.text.muted }]}>{t('boardRate')}</Text>
                <Text style={[styles.resultReceiptValue, { color: colors.text.primary }]}>₹{liveGoldRate.toLocaleString('en-IN', { maximumFractionDigits: 2 })}/g</Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.resultBtn, { backgroundColor: '#22c55e' }]}
              onPress={() => {
                setIsSuccessModalVisible(false);
                router.replace('/(app)/(tabs)/schemes');
              }}
              activeOpacity={0.85}
            >
              <MaterialCommunityIcons name="view-list" size={18} color="#fff" style={{ marginRight: 6 }} />
              <Text style={styles.resultBtnText}>{t('viewMySchemes')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Payment Failed Modal ── */}
      <Modal
        visible={isFailedModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {}}
      >
        <View style={styles.resultOverlay}>
          <View style={[styles.resultCard, { backgroundColor: colors.background.elevated }]}>
            {/* Red circle icon */}
            <View style={[styles.resultIconCircle, { backgroundColor: 'rgba(239,68,68,0.12)' }]}>
              <MaterialCommunityIcons name="close-circle" size={56} color="#ef4444" />
            </View>

            <Text style={[styles.resultTitle, { color: '#ef4444' }]}>{t('paymentFailedTitle')}</Text>
            <Text style={[styles.resultSubtitle, { color: colors.text.secondary }]}>
              {language === 'Tamil'
                ? `உங்களது ₹${selectedAmount.toLocaleString('en-IN')} செலுத்துதலை எங்களால் செயல்படுத்த முடியவில்லை.\nமீண்டும் முயற்சிக்கவும்.`
                : `We couldn't process your payment of ₹${selectedAmount.toLocaleString('en-IN')}.\nPlease try again.`}
            </Text>

            <View style={[styles.resultReceiptStrip, { backgroundColor: colors.background.app, borderColor: colors.border.muted }]}>
              <View style={styles.resultReceiptRow}>
                <Text style={[styles.resultReceiptLabel, { color: colors.text.muted }]}>{t('amount')}</Text>
                <Text style={[styles.resultReceiptValue, { color: colors.text.primary }]}>₹{selectedAmount.toLocaleString('en-IN')}</Text>
              </View>
              <View style={styles.resultReceiptRow}>
                <Text style={[styles.resultReceiptLabel, { color: colors.text.muted }]}>{t('reason')}</Text>
                <Text style={[styles.resultReceiptValue, { color: '#ef4444' }]}>{t('transactionDeclined')}</Text>
              </View>
            </View>

            <View style={styles.resultBtnRow}>
              <TouchableOpacity
                style={[styles.resultBtnOutline, { borderColor: colors.border.default }]}
                onPress={() => {
                  setIsFailedModalVisible(false);
                  router.back();
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.resultBtnOutlineText, { color: colors.text.secondary }]}>{t('goBack')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.resultBtn, { backgroundColor: colors.brand.primary, flex: 1 }]}
                onPress={() => {
                  setIsFailedModalVisible(false);
                  setIsInfoPopupVisible(true);
                }}
                activeOpacity={0.85}
              >
                <MaterialCommunityIcons name="refresh" size={16} color="#fff" style={{ marginRight: 6 }} />
                <Text style={styles.resultBtnText}>{t('tryAgain')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={isInfoPopupVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsInfoPopupVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsInfoPopupVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={[styles.modalContent, { backgroundColor: colors.background.elevated, paddingBottom: actionBarBottom + Spacing[5] }]}>
                {/* Close Button at top-right */}
                <TouchableOpacity 
                  style={styles.modalCloseBtn} 
                  onPress={() => setIsInfoPopupVisible(false)}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel="Close modal"
                >
                  <MaterialCommunityIcons name="close" size={24} color={colors.text.secondary} />
                </TouchableOpacity>

                {/* Header */}
                <View style={styles.modalHeader}>
                  <MaterialCommunityIcons name="crown" size={32} color={Colors.gold.gold} />
                  <Text style={[styles.modalTitle, { color: colors.text.primary }]}>{t('confirmSchemeDetails')}</Text>
                  <Text style={[styles.modalSubtitle, { color: colors.text.secondary }]}>
                    {t('reviewBeforePayment')}
                  </Text>
                </View>

                {/* Receipt-style Preview Details Card */}
                <View style={[styles.previewCard, { backgroundColor: colors.background.app, borderColor: colors.border.default }]}>
                  {/* Row 1: Scheme Name */}
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.text.secondary }]}>{t('schemeName')}</Text>
                    <Text style={[styles.previewValueBold, { color: colors.text.primary }]}>{schemeTitleText}</Text>
                  </View>

                  {/* Row 2: Contribution Amount */}
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.text.secondary }]}>{t('contributionAmount')}</Text>
                    <Text style={[styles.previewValuePrice, { color: colors.brand.primary }]}>₹{selectedAmount.toLocaleString('en-IN')}</Text>
                  </View>

                  {/* Row 3: Live Board Rate */}
                  <View style={[styles.previewRow, styles.boardRateRow]}>
                    <View style={styles.boardRateLeft}>
                      <Text style={[styles.previewLabel, { color: colors.text.secondary }]}>{t('boardRate')}</Text>
                      <Text style={[styles.boardRateLive, { color: colors.text.muted }]}>{t('liveUpdates6s')}</Text>
                    </View>
                    <View style={styles.boardRateRight}>
                      <Text style={[styles.previewValueGold, { color: Colors.gold.gold }]}>₹{liveGoldRate.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Text>
                      <Text style={[styles.boardRateUnit, { color: colors.text.muted }]}>{t('perGram')}</Text>
                    </View>
                  </View>

                  {/* Row 4: Gold Grams Calculated */}
                  <View style={[styles.previewRow, styles.goldGramsRow]}>
                    <Text style={[styles.previewLabel, { color: colors.text.secondary }]}>{t('goldYouReceive')}</Text>
                    <View style={styles.goldGramsRight}>
                      <Text style={[styles.goldGramsValue, { color: Colors.gold.gold }]}>{goldGrams.toFixed(4)} g</Text>
                      <Text style={[styles.goldGramsNote, { color: colors.text.muted }]}>≈ {(goldGrams * 1000).toFixed(2)} mg</Text>
                    </View>
                  </View>

                  {/* Row 5: Tenure */}
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.text.secondary }]}>{t('tenure')}</Text>
                    <Text style={[styles.previewValue, { color: colors.text.primary }]}>{t('elevenMonths')}</Text>
                  </View>

                  {/* Row 6: Total Expected Investment */}
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.text.secondary }]}>{t('totalSavingsTarget')}</Text>
                    <Text style={[styles.previewValue, { color: colors.text.primary }]}>₹{(selectedAmount * 11).toLocaleString('en-IN')}</Text>
                  </View>

                  <View style={[styles.divider, { backgroundColor: colors.border.muted }]} />

                  {/* Personal Info summary */}
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.text.secondary }]}>{t('memberName')}</Text>
                    <Text style={[styles.previewValue, { color: colors.text.primary }]} numberOfLines={1}>{profileName}</Text>
                  </View>
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.text.secondary }]}>{t('kycAadhaarPan')}</Text>
                    <Text style={[styles.previewValue, { color: colors.text.primary }]}>
                      {aadhaar.slice(0, 4)}... & {pan.toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.text.secondary }]}>{t('nominee')}</Text>
                    <Text style={[styles.previewValue, { color: colors.text.primary }]} numberOfLines={1}>
                      {nomineeName} ({nomineeRelationship})
                    </Text>
                  </View>
                </View>

                {/* Note */}
                <Text style={[styles.previewDisclaimer, { color: colors.text.muted }]}>
                  {t('payNowNote')}
                </Text>

                {/* Buttons */}
                <View style={styles.modalButtonsRow}>
                  <TouchableOpacity
                    style={[styles.payBtn, { backgroundColor: colors.brand.primary }]}
                    onPress={handlePayNow}
                    activeOpacity={0.9}
                  >
                    <MaterialCommunityIcons name="credit-card-outline" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.payBtnText}>{t('payNow')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Screen blocker loading spinner */}
      {isLoading && (
        <View style={styles.loadingScreen}>
          <Card style={styles.loadingCard}>
            <ActivityIndicator size="large" color={colors.brand.primary} />
            <Text style={[styles.loadingText, { color: colors.text.secondary }]}>{t('processingEnrollment')}</Text>
          </Card>
        </View>
      )}
    </SafeAreaView>
  );
}

const getStyles = (colors: any, isDark: boolean) => StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[3],
    // paddingBottom set dynamically via useAppSafeArea scrollBottom
  },
  schemePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
    paddingVertical: Spacing[2.5],
    paddingHorizontal: Spacing[4],
    borderRadius: Radius.full,
    borderWidth: 1,
    marginBottom: Spacing[4],
  },
  schemePillText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
  },
  denomCard: {
    padding: Spacing[4],
    marginBottom: Spacing[4],
  },
  sectionLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
    marginBottom: Spacing[3.5],
  },
  denomGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing[2.5],
    justifyContent: 'space-between',
    marginBottom: Spacing[4],
  },
  denomTab: {
    width: '30%',
    paddingVertical: Spacing[3],
    borderRadius: Radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  denomTabSelected: {
    borderColor: Colors.gold.gold,
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
  },
  denomTabText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
  },
  denomTabTextSelected: {
    color: Colors.gold.gold,
  },
  selectedAmountDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border.muted,
    paddingTop: Spacing[3],
    marginTop: Spacing[1],
  },
  displayLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
  },
  displayValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.gold.gold,
  },
  accordionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    marginTop: Spacing[2],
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
  joinBtn: {
    marginTop: Spacing[4],
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[5],
    paddingBottom: Platform.OS === 'ios' ? Spacing[8] : Spacing[6],
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: Spacing[4],
  },
  modalTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    marginTop: Spacing[1.5],
    marginBottom: 4,
  },
  modalSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    textAlign: 'center',
  },
  previewCard: {
    borderWidth: 1.5,
    borderRadius: Radius.md,
    padding: Spacing[4],
    gap: Spacing[3],
    marginBottom: Spacing[4],
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
  },
  previewValue: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
  },
  previewValueBold: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  previewValuePrice: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  previewValueGold: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  divider: {
    height: 1,
    marginVertical: Spacing[1],
  },
  previewDisclaimer: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    textAlign: 'center',
    marginBottom: Spacing[5],
    lineHeight: 16,
  },
  modalButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  payBtn: {
    width: '75%',
    height: 48,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  payBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: '#FFFFFF',
  },
  modalCloseBtn: {
    position: 'absolute',
    top: Spacing[4],
    right: Spacing[4],
    zIndex: 10,
    padding: Spacing[1],
  },
  loadingScreen: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  },
  loadingCard: {
    padding: Spacing[5],
    alignItems: 'center',
    gap: Spacing[3],
    borderRadius: Radius.md,
  },
  loadingText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
  },

  // ── Board Rate Row ──
  boardRateRow: {
    alignItems: 'flex-start',
  },
  boardRateLeft: {
    flex: 1,
    gap: 2,
  },
  boardRateRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  boardRateLive: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
    letterSpacing: 0.2,
  },
  boardRateUnit: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
  },

  // ── Gold Grams Row ──
  goldGramsRow: {
    alignItems: 'flex-start',
    backgroundColor: 'rgba(212, 175, 55, 0.07)',
    borderRadius: Radius.sm,
    paddingVertical: Spacing[2],
    paddingHorizontal: Spacing[2],
    marginHorizontal: -Spacing[2],
  },
  goldGramsRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  goldGramsValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  goldGramsNote: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
  },

  // ── Payment Result Modals ──
  resultOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing[5],
  },
  resultCard: {
    width: '100%',
    borderRadius: Radius.lg,
    padding: Spacing[6],
    alignItems: 'center',
    gap: Spacing[3],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
  },
  resultIconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[1],
  },
  resultTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    textAlign: 'center',
  },
  resultSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
  resultReceiptStrip: {
    width: '100%',
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing[3.5],
    gap: Spacing[2.5],
    marginTop: Spacing[1],
  },
  resultReceiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resultReceiptLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
  },
  resultReceiptValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
  },
  resultBtn: {
    width: '100%',
    height: 48,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing[2],
  },
  resultBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: '#FFFFFF',
  },
  resultBtnRow: {
    flexDirection: 'row',
    gap: Spacing[3],
    width: '100%',
    marginTop: Spacing[2],
  },
  resultBtnOutline: {
    height: 48,
    paddingHorizontal: Spacing[4],
    borderRadius: Radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultBtnOutlineText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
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
