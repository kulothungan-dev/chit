/**
 * AGS Thangamaligai — Screen: Investment & Enrollment Details
 *
 * Route: /(app)/investment
 * Renders the denomination options, allows editing/verifying profile details,
 * shows a scheme information popup on join click, and handles scheme joining.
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
  Modal,
  ActivityIndicator,
  TouchableWithoutFeedback,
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
import { useSchemeStore } from '@/stores/schemeStore';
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

const DENOMINATIONS = [500, 1000, 2000, 3000, 5000, 10000, 20000, 30000, 50000];

export default function InvestmentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { type, name: routeName } = params;

  const { user, updateUser } = useAuthStore();
  const addScheme = useSchemeStore((state) => state.addScheme);
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();

  const isFixed = type === 'FIXED_TERM';
  const schemeTitleText = routeName ? String(routeName) : (isFixed ? 'Fixed Term Swarna Plan' : 'Flexi Gold Accumulator');

  // Selected Denomination State (Default to 5000)
  const [selectedAmount, setSelectedAmount] = useState<number>(5000);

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
  const [expandedSection, setExpandedSection] = useState<'basic' | 'kyc' | 'nominee' | null>('basic');

  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Modals / Popups States
  const [isInfoPopupVisible, setIsInfoPopupVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isIncompleteModalVisible, setIsIncompleteModalVisible] = useState(false);
  const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);

  const toggleSection = (section: 'basic' | 'kyc' | 'nominee') => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const validate = (): boolean => {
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

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleJoinClick = () => {
    if (!validate()) {
      setIsIncompleteModalVisible(true);
      return;
    }
    setIsInfoPopupVisible(true);
  };

  const handlePayNow = () => {
    setIsInfoPopupVisible(false);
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
      });

      // Insert new joined scheme mock item
      const newSchemeId = `AGS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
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
        rateAtEnrollment: 7200,
        startDate: new Date().toISOString(),
        maturityDate: new Date(Date.now() + 11 * 30 * 24 * 60 * 60 * 1000).toISOString(),
        nextDueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      setIsSuccessModalVisible(true);
    }, 1500);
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
        title="Scheme Investment"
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
              {DENOMINATIONS.map((amt) => {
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


              </View>
            )}
          </View>

          {/* 2. KYC Verification Section */}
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

          {/* 3. Nominee Details Section */}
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


              </View>
            )}
          </View>

          {/* Join New Scheme Button */}
          <PrimaryButton
            label="Join New Scheme"
            onPress={handleJoinClick}
            fullWidth
            style={styles.joinBtn}
          />
        </ScrollView>
      </KeyboardAvoidingView>



      {/* Incomplete details error Modal */}
      <ConfirmationModal
        visible={isIncompleteModalVisible}
        title="Incomplete Details"
        message={t('validationProfileIncomplete') || 'Please fill in all the required fields in the forms above.'}
        confirmLabel="OK"
        confirmVariant="primary"
        iconName="alert-circle-outline"
        onConfirm={() => setIsIncompleteModalVisible(false)}
      />

      {/* Success Modal */}
      <ConfirmationModal
        visible={isSuccessModalVisible}
        title={t('joinSuccessTitle') || 'Scheme Joined!'}
        message={t('joinSuccessMessage') || 'You have successfully joined the gold saving scheme.'}
        confirmLabel="View My Schemes"
        confirmVariant="success"
        iconName="check-circle-outline"
        onConfirm={() => {
          setIsSuccessModalVisible(false);
          router.replace('/(app)/(tabs)/schemes');
        }}
      />

      <Modal
        visible={isInfoPopupVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsInfoPopupVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsInfoPopupVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={[styles.modalContent, { backgroundColor: colors.background.elevated }]}>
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
                  <Text style={[styles.modalTitle, { color: colors.text.primary }]}>Confirm Scheme Details</Text>
                  <Text style={[styles.modalSubtitle, { color: colors.text.secondary }]}>
                    Please review your selection before making payment
                  </Text>
                </View>

                {/* Receipt-style Preview Details Card */}
                <View style={[styles.previewCard, { backgroundColor: colors.background.app, borderColor: colors.border.default }]}>
                  {/* Row 1: Scheme Name */}
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.text.secondary }]}>Scheme Name</Text>
                    <Text style={[styles.previewValueBold, { color: colors.text.primary }]}>{schemeTitleText}</Text>
                  </View>

                  {/* Row 2: Instalment Amount */}
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.text.secondary }]}>Monthly Contribution</Text>
                    <Text style={[styles.previewValuePrice, { color: colors.brand.primary }]}>₹{selectedAmount.toLocaleString('en-IN')}</Text>
                  </View>

                  {/* Row 3: Tenure */}
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.text.secondary }]}>Tenure</Text>
                    <Text style={[styles.previewValue, { color: colors.text.primary }]}>11 Months</Text>
                  </View>

                  {/* Row 4: Total Expected Investment */}
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.text.secondary }]}>Total Savings Target</Text>
                    <Text style={[styles.previewValue, { color: colors.text.primary }]}>₹{(selectedAmount * 11).toLocaleString('en-IN')}</Text>
                  </View>

                  {/* Row 5: Approximate Gold Saved */}
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.text.secondary }]}>Est. First Month Gold Weight</Text>
                    <Text style={[styles.previewValueGold, { color: Colors.gold.gold }]}>
                      {(selectedAmount / 7200).toFixed(3)} g (@ ₹7,200/g)
                    </Text>
                  </View>

                  <View style={[styles.divider, { backgroundColor: colors.border.muted }]} />

                  {/* Personal Info summary */}
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.text.secondary }]}>Member Name</Text>
                    <Text style={[styles.previewValue, { color: colors.text.primary }]} numberOfLines={1}>{profileName}</Text>
                  </View>
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.text.secondary }]}>KYC Aadhaar & PAN</Text>
                    <Text style={[styles.previewValue, { color: colors.text.primary }]}>
                      {aadhaar.slice(0, 4)}... & {pan.toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.previewRow}>
                    <Text style={[styles.previewLabel, { color: colors.text.secondary }]}>Nominee</Text>
                    <Text style={[styles.previewValue, { color: colors.text.primary }]} numberOfLines={1}>
                      {nomineeName} ({nomineeRelationship})
                    </Text>
                  </View>
                </View>

                {/* Note */}
                <Text style={[styles.previewDisclaimer, { color: colors.text.muted }]}>
                  Note: Tapping "Pay Now" will initialize payment processing for the first instalment.
                </Text>

                {/* Buttons */}
                <View style={styles.modalButtonsRow}>
                  <TouchableOpacity
                    style={[styles.payBtn, { backgroundColor: colors.brand.primary }]}
                    onPress={handlePayNow}
                    activeOpacity={0.9}
                  >
                    <MaterialCommunityIcons name="credit-card-outline" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.payBtnText}>Pay Now</Text>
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
            <Text style={[styles.loadingText, { color: colors.text.secondary }]}>Processing your enrollment...</Text>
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
    paddingBottom: Spacing[8],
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
});
