/**
 * AGS Thangamaligai — Screen: My Profile
 *
 * Route: /(app)/(tabs)/profile
 * Displays active user details, membership card, settings, biometrics, and account controls.
 */

import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  FlatList,
  TouchableWithoutFeedback,
  Pressable,
  Animated,
  Image,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

// Dynamically import expo-image-picker to prevent crash when native module is not compiled in the binary
let ImagePicker: any = null;
try {
  ImagePicker = require('expo-image-picker');
} catch (error) {
  console.warn('expo-image-picker native module is not linked or compiled. Rebuild the app.');
}

// ── Shared UI ────────────────────────────────────────────────────────────────
import { AppHeader, Avatar, MenuItem, Card, Toggle, PrimaryButton, Badge, ConfirmationModal, TransactionCard, TransactionDetailModal, EmptyState } from '@/components/ui';
import type { TransactionItem } from '@/components/ui';

// ── State Stores ─────────────────────────────────────────────────────────────
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';
import { useSchemeStore } from '@/stores/schemeStore';

// ── Constants ─────────────────────────────────────────────────────────────────
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius, Layout } from '@/constants';

const DUMMY_LEDGER: import('@/components/ui').TransactionItem[] = [];

// ─────────────────────────────────────────────────────────────────────────────
// Screen Component
// ─────────────────────────────────────────────────────────────────────────────

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { colors, isDark } = useTheme();
  const styles = getStyles(colors, isDark);

  const { t, language } = useTranslation();
  const setLanguage = useUIStore((state) => state.setLanguage);
  const [isFingerprintEnabled, setIsFingerprintEnabled] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [isLanguageModalVisible, setIsLanguageModalVisible] = useState(false);
  const [isPhotoModalVisible, setIsPhotoModalVisible] = useState(false);
  const [isLedgerModalVisible, setIsLedgerModalVisible] = useState(false);
  const [isLogoutModalVisible, setIsLogoutModalVisible] = useState(false);
  const [isPhotoSuccessModalVisible, setIsPhotoSuccessModalVisible] = useState(false);
  const [isProfileUpdatedToastVisible, setIsProfileUpdatedToastVisible] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionItem | null>(null);
  const [isClearDataModalVisible, setIsClearDataModalVisible] = useState(false);

  const payments = useSchemeStore((state) => state.payments);
  const schemes = useSchemeStore((state) => state.schemes);

  const resolvedTransactions = useMemo<TransactionItem[]>(() => {
    // Requirements: Display all transactions (both success and failed) together in
    // reverse chronological order (newest first). Do not group or separate by status.
    const generatedTxns: TransactionItem[] = [];
    
    Object.entries(payments).forEach(([schemeId, paymentEntry]) => {
      const attempts = paymentEntry.attempts ?? [];
      const matchingScheme = schemes.find(s => s.schemeId === schemeId);
      const schemeName = matchingScheme ? matchingScheme.name : 'Gold Scheme';
      const instalment = matchingScheme ? matchingScheme.monthlyInstalment : 5000;
      
      if (attempts.length > 0) {
        attempts.forEach((txn) => {
          generatedTxns.push({
            ...txn,
            scheme: schemeName,
          });
        });
      } else {
        const additionalPaid = paymentEntry.additionalPaid || 0;
        const paymentTimes = paymentEntry.paymentTimes || [];
        for (let idx = 0; idx < additionalPaid; idx++) {
          const timeIndex = additionalPaid - 1 - idx;
          let formattedDate = '';
          if (paymentTimes[timeIndex]) {
            formattedDate = paymentTimes[timeIndex];
          } else {
            const d = new Date();
            d.setDate(d.getDate() - idx);
            const day = String(d.getDate()).padStart(2, '0');
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            const month = months[d.getMonth()];
            const year = d.getFullYear();
            formattedDate = `${day} ${month} ${year}, 04:30 PM`;
          }

          generatedTxns.push({
            id: `TXN-GEN-${schemeId}-${1000 + idx}`,
            date: formattedDate,
            scheme: schemeName,
            amount: `₹${instalment.toLocaleString('en-IN')}`,
            weight: `${(instalment / 7200).toFixed(3)} g`,
            method: 'UPI (GPay)',
            status: 'Success' as const,
          });
        }
      }
    });

    const parseTxnDate = (dateStr: string): number => {
      if (!dateStr) return 0;
      try {
        const match = dateStr.match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4}),\s+(\d{1,2}):(\d{2})\s+(AM|PM)$/i);
        if (match) {
          const [_, dayStr, monthStr, yearStr, hourStr, minStr, ampm] = match;
          const day = parseInt(dayStr, 10);
          const year = parseInt(yearStr, 10);
          const hourVal = parseInt(hourStr, 10);
          const min = parseInt(minStr, 10);
          const months: Record<string, number> = {
            jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
            jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
          };
          const month = months[monthStr.toLowerCase()] ?? 0;
          let hour = hourVal;
          if (ampm.toUpperCase() === 'PM' && hour < 12) hour += 12;
          else if (ampm.toUpperCase() === 'AM' && hour === 12) hour = 0;
          return new Date(year, month, day, hour, min).getTime();
        }

        const matchSimple = dateStr.match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/i);
        if (matchSimple) {
          const [_, dayStr, monthStr, yearStr] = matchSimple;
          const day = parseInt(dayStr, 10);
          const year = parseInt(yearStr, 10);
          const months: Record<string, number> = {
            jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
            jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
          };
          const month = months[monthStr.toLowerCase()] ?? 0;
          return new Date(year, month, day).getTime();
        }
      } catch {}
      const parsed = Date.parse(dateStr);
      return isNaN(parsed) ? 0 : parsed;
    };

    const combined = [...generatedTxns, ...DUMMY_LEDGER];
    combined.sort((a, b) => parseTxnDate(b.date) - parseTxnDate(a.date));

    return combined;
  }, [payments, schemes]);

  const resolvedSchemes = useMemo<import('@/types').Scheme[]>(() => {
    return schemes.map((scheme) => {
      const entry = payments[scheme.schemeId];
      const additionalPaid = entry?.additionalPaid ?? 0;
      const effectiveMonthsCompleted = scheme.monthsCompleted + additionalPaid;

      const successAttempts = entry?.attempts?.filter(a => a.status === 'Success') ?? [];
      const extraWeightFromAttempts = successAttempts.reduce((sum, a) => {
        const w = (a as any).weightRaw ?? ((a as any).amountRaw ? (a as any).amountRaw / 7200 : 0);
        return sum + w;
      }, 0);
      const extraWeight = extraWeightFromAttempts > 0
        ? extraWeightFromAttempts
        : (additionalPaid * scheme.monthlyInstalment) / 7200;

      const extraAmount = additionalPaid * scheme.monthlyInstalment;

      return {
        ...scheme,
        monthsCompleted: effectiveMonthsCompleted,
        totalSavedAmount: scheme.totalSavedAmount + extraAmount,
        totalWeightSaved: scheme.totalWeightSaved + extraWeight,
      };
    });
  }, [payments, schemes]);

  const totalPaidSum = useMemo(() => {
    return resolvedSchemes.reduce((sum, s) => sum + s.totalSavedAmount, 0);
  }, [resolvedSchemes]);

  const totalGoldEarned = useMemo(() => {
    return resolvedSchemes.reduce((sum, s) => sum + s.totalWeightSaved, 0);
  }, [resolvedSchemes]);

  // Helper to get formatted display phone (hides country code if local number is missing)
  const getDisplayPhone = useCallback(() => {
    if (!user?.phone) return '';
    const trimmed = user.phone.trim();
    if (trimmed === '' || trimmed === '+91') {
      return '';
    }
    if (trimmed.startsWith('+91')) {
      const localPart = trimmed.slice(3).trim();
      if (localPart === '') {
        return '';
      }
    }
    return trimmed;
  }, [user?.phone]);

  // KYC Status: Aadhaar & PAN are both required
  const hasAadhaar = !!user?.aadhaarNumber;
  const hasPan = !!user?.panNumber;
  const kycStatus = (user as any)?.kycStatus === 'rejected'
    ? 'rejected'
    : (hasAadhaar && hasPan)
      ? 'verified'
      : (hasAadhaar || hasPan)
        ? 'incomplete'
        : 'pending';

  // Nominee Status: Nominee Name & Relationship are both required
  const hasNomineeName = !!user?.nomineeName;
  const hasNomineeRel = !!user?.nomineeRelationship;
  const nomineeStatus = (hasNomineeName && hasNomineeRel)
    ? 'added'
    : (hasNomineeName || hasNomineeRel)
      ? 'incomplete'
      : 'pending';

  // Bank Status: Bank Account Holder, Account Number, and IFSC Code are all required
  const hasBankHolder = !!user?.bankHolderName;
  const hasBankAcc = !!user?.bankAccountNumber;
  const hasBankIfsc = !!user?.bankIfscCode;
  const bankStatus = (hasBankHolder && hasBankAcc && hasBankIfsc)
    ? 'saved'
    : (hasBankHolder || hasBankAcc || hasBankIfsc)
      ? 'incomplete'
      : 'pending';

  // ── Show success toast when navigated back from edit-profile ─────────────
  const { updated } = useLocalSearchParams<{ updated?: string }>();
  useEffect(() => {
    if (updated === '1') {
      setIsProfileUpdatedToastVisible(true);
      const t = setTimeout(() => setIsProfileUpdatedToastVisible(false), 2200);
      return () => clearTimeout(t);
    }
  }, [updated]);

  // ── Profile card press animation ─────────────────────────────────────────
  const profileCardScale = useRef(new Animated.Value(1)).current;

  const handleProfileCardPressIn = useCallback(() => {
    Animated.spring(profileCardScale, {
      toValue: 0.975,
      useNativeDriver: true,
      speed: 40,
      bounciness: 0,
    }).start();
  }, [profileCardScale]);

  const handleProfileCardPressOut = useCallback(() => {
    Animated.spring(profileCardScale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 5,
    }).start();
  }, [profileCardScale]);

  // ── Upload Handlers ───────────────────────────────────────────────────────

  const uploadToCloudinary = (fileUri: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      setIsUploading(true);

      const cloudName = 'dwmtw74vr';
      const uploadPreset = 'ags_profile';

      const uriParts = fileUri.split('.');
      const fileType = uriParts[uriParts.length - 1] || 'jpg';
      const mimeType = `image/${fileType === 'jpg' ? 'jpeg' : fileType}`;

      const formData = new FormData();
      formData.append('file', {
        uri: fileUri,
        name: `avatar.${fileType}`,
        type: mimeType,
      } as any);
      formData.append('upload_preset', uploadPreset);

      const xhr = new XMLHttpRequest();
      xhr.open('POST', `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`);

      xhr.onload = () => {
        setIsUploading(false);
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const data = JSON.parse(xhr.responseText);
            const secureUrl = data.secure_url;
            if (secureUrl) {
              useAuthStore.getState().updateUser({ avatarUrl: secureUrl });
              resolve();
            } else {
              reject(new Error('No secure_url in Cloudinary response'));
            }
          } catch {
            reject(new Error('Failed to parse Cloudinary response'));
          }
        } else {
          reject(new Error(`Cloudinary responded with status ${xhr.status}`));
        }
      };

      xhr.onerror = () => {
        setIsUploading(false);
        reject(new Error('Network error during Cloudinary upload'));
      };

      xhr.send(formData);
    });
  };

  const handlePickImage = useCallback(async () => {
    if (!ImagePicker) {
      alert('Image Picker native module not found. Please rebuild the app (e.g. run "npm run android" or "npm run ios") to register native modules.');
      return;
    }
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        alert('Permission to access camera roll is required!');
        return;
      }

      const pickerResult = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaType?.Images ?? 'images',
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (pickerResult.canceled) {
        return;
      }

      const uri = pickerResult.assets[0].uri;
      try {
        await uploadToCloudinary(uri);
        setIsPhotoSuccessModalVisible(true);
        setTimeout(() => {
          setIsPhotoSuccessModalVisible(false);
        }, 2200);
      } catch (uploadErr) {
        console.error('Cloudinary upload error:', uploadErr);
        alert('Failed to upload image. Please try again.');
      }
    } catch (err) {
      console.error('Error selecting image:', err);
      alert('Failed to select image');
    }
  }, []);

  // ── Handlers ──────────────────────────────────────────────────────────────


  const handleNavigate = useCallback(
    (path: string) => {
      router.push(path as any);
    },
    [router],
  );

  const handleLogout = useCallback(() => {
    setIsLogoutModalVisible(true);
  }, []);

  const handleDeleteAccount = useCallback(() => {
    setIsDeleteModalVisible(false);
    useSchemeStore.getState().resetPayments();
    useAuthStore.getState().resetOnboarding();
    logout();
    router.replace('/login' as any);
  }, [logout, router]);

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      {/* ── AppHeader ── */}
      <AppHeader
        title={t('profile')}
        variant="brand"
        showNotification
        notificationCount={2}
        onNotificationPress={() => console.log('notifs')}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Profile Overview & Avatar ── */}
        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: colors.background.card,
              borderColor: colors.border.muted,
            },
          ]}
        >
          {/* ── Avatar + upload overlay ── */}
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              if (user?.avatarUrl) {
                setIsPhotoModalVisible(true);
              } else {
                handlePickImage();
              }
            }}
            disabled={isUploading}
            accessibilityRole="button"
            accessibilityLabel="Tap to view or change profile photo"
            activeOpacity={0.8}
          >
            <View style={{ position: 'relative' }}>
              <Avatar
                name={user?.name ?? 'Guest User'}
                uri={user?.avatarUrl}
                size="xl"
                style={styles.avatar}
                showEditBadge={false}
              />
              {isUploading ? (
                <View style={styles.avatarLoadingOverlay}>
                  <ActivityIndicator color={Colors.neutral.white} size="large" />
                </View>
              ) : (
                <View style={styles.avatarCameraHint}>
                  <MaterialCommunityIcons
                    name="camera"
                    size={16}
                    color={Colors.neutral.white}
                  />
                </View>
              )}
            </View>
          </TouchableOpacity>

          {/* ── User info ── */}
          <Text style={styles.userName}>{user?.name ?? 'Welcome, Guest'}</Text>

          {/* ── Membership Badge ── */}
          <View style={styles.badgeGoldContainer}>
            <MaterialCommunityIcons name="crown" size={12} color="#FFFFFF" style={{ marginRight: 4 }} />
            <Text style={styles.badgeGoldText}>Gold Member since 2024</Text>
          </View>

          {user ? (
            getDisplayPhone() ? (
              <Text style={[styles.userPhone, { marginTop: Spacing[2] }]}>{getDisplayPhone()}</Text>
            ) : null
          ) : (
            <Text style={[styles.userPhone, { marginTop: Spacing[2] }]}>Sign in to access options</Text>
          )}

          {user?.city && (
            <View style={styles.locationContainer}>
              <MaterialCommunityIcons
                name="map-marker-outline"
                size={12}
                color={colors.brand.primary}
                style={{ marginRight: 2 }}
              />
              <Text style={styles.locationText}>{user.city}</Text>
            </View>
          )}

          {/* ── Edit Profile button/link ── */}
          <TouchableOpacity
            onPress={() => handleNavigate('/edit-profile')}
            style={styles.editProfileLink}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Edit Profile"
          >
            <MaterialCommunityIcons
              name="pencil-outline"
              size={13}
              color={colors.brand.primary}
              style={{ marginRight: 4 }}
            />
            <Text style={styles.editProfileLinkText}>{t('editProfile')}</Text>
          </TouchableOpacity>
        </View>

        {/* ── My Details Card ── */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>{t('myDetails')}</Text>
          <Card variant="default" style={styles.menuCard}>
            {/* Contact & Address */}
            <MenuItem
              label={t('contactAddress')}
              subtitle={
                (user?.email || user?.address)
                  ? `${user?.city ? user.city + ' · ' : ''}${user?.email || ''}`
                  : '+ Add email & address'
              }
              subtitleColor={(!user?.email && !user?.address) ? colors.brand.primary : undefined}
              onSubtitlePress={(!user?.email && !user?.address) ? () => handleNavigate('/edit-profile?step=1') : undefined}
              icon={{ name: 'map-marker-outline', library: 'MCI' }}
              showChevron={false}
              rightElement={
                <MaterialCommunityIcons
                  name={expandedSection === 'contact' ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={colors.text.secondary}
                />
              }
              onPress={() => setExpandedSection(prev => prev === 'contact' ? null : 'contact')}
              showDivider={expandedSection !== 'contact'}
            />
            {expandedSection === 'contact' && (
              <View style={[styles.detailsContent, { backgroundColor: colors.background.card }]}>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Email</Text>
                  {user?.email ? (
                    <Text style={styles.detailsValue}>{user.email}</Text>
                  ) : (
                    <MaterialCommunityIcons name="alert-circle" size={20} color={colors.semantic.error} />
                  )}
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Phone Number</Text>
                  {getDisplayPhone() ? (
                    <Text style={styles.detailsValue}>{getDisplayPhone()}</Text>
                  ) : (
                    <MaterialCommunityIcons name="alert-circle" size={20} color={colors.semantic.error} />
                  )}
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Address</Text>
                  {user?.address ? (
                    <Text style={[styles.detailsValue, { maxWidth: '70%', textAlign: 'right' }]}>
                      {user.address}
                    </Text>
                  ) : (
                    <MaterialCommunityIcons name="alert-circle" size={20} color={colors.semantic.error} />
                  )}
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>City & State</Text>
                  {user?.city && user?.state ? (
                    <Text style={styles.detailsValue}>
                      {user.city}, {user.state}
                    </Text>
                  ) : (
                    <MaterialCommunityIcons name="alert-circle" size={20} color={colors.semantic.error} />
                  )}
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Pincode</Text>
                  {user?.pincode ? (
                    <Text style={styles.detailsValue}>{user.pincode}</Text>
                  ) : (
                    <MaterialCommunityIcons name="alert-circle" size={20} color={colors.semantic.error} />
                  )}
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Date of Birth</Text>
                  <Text style={styles.detailsValue}>{user?.dob || '--'}</Text>
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Anniversary Date</Text>
                  <Text style={styles.detailsValue}>{user?.anniversaryDate || '--'}</Text>
                </View>
                <TouchableOpacity
                  style={[styles.editSectionBtn, { borderColor: colors.border.default }]}
                  activeOpacity={0.7}
                  onPress={() => handleNavigate('/edit-profile?step=1')}
                >
                  <MaterialCommunityIcons
                    name="pencil-outline"
                    size={16}
                    color={colors.text.secondary}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={[styles.editSectionBtnText, { color: colors.text.primary }]}>
                    Edit contact
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {expandedSection === 'contact' && <View style={[styles.detailsDivider, { backgroundColor: colors.border.default }]} />}

            {/* KYC Verification */}
            <MenuItem
              label={t('kycVerification')}
              subtitle={
                user?.aadhaarNumber
                  ? `Aadhaar: •••• •••• ${user.aadhaarNumber.slice(-4)}`
                  : kycStatus === 'incomplete'
                    ? 'KYC Details (Incomplete)'
                    : '+ Verify now'
              }
              subtitleColor={kycStatus === 'pending' ? colors.brand.primary : undefined}
              onSubtitlePress={kycStatus === 'pending' ? () => handleNavigate('/edit-profile?step=2') : undefined}
              icon={{ name: 'shield-check-outline', library: 'MCI' }}
              showChevron={false}
              rightElement={
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  {kycStatus === 'pending' && (
                    <View style={styles.badgePending}>
                      <Text style={styles.badgePendingText}>Pending</Text>
                    </View>
                  )}
                  {kycStatus === 'incomplete' && (
                    <View style={styles.badgeIncomplete}>
                      <Text style={styles.badgeIncompleteText}>Incomplete</Text>
                    </View>
                  )}
                  {kycStatus === 'verified' && (
                    <View style={styles.badgeVerified}>
                      <Text style={styles.badgeVerifiedText}>Verified</Text>
                    </View>
                  )}
                  {kycStatus === 'rejected' && (
                    <View style={styles.badgeRejected}>
                      <Text style={styles.badgeRejectedText}>Rejected</Text>
                    </View>
                  )}
                  <MaterialCommunityIcons
                    name={expandedSection === 'kyc' ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color={colors.text.secondary}
                  />
                </View>
              }
              onPress={() => setExpandedSection(prev => prev === 'kyc' ? null : 'kyc')}
              showDivider={expandedSection !== 'kyc'}
            />
            {expandedSection === 'kyc' && (
              <View style={[styles.detailsContent, { backgroundColor: colors.background.card }]}>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Aadhaar Card</Text>
                  {user?.aadhaarNumber ? (
                    <Text style={styles.detailsValue}>•••• •••• {user.aadhaarNumber.slice(-4)}</Text>
                  ) : (
                    <MaterialCommunityIcons name="alert-circle" size={20} color={colors.semantic.error} />
                  )}
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>PAN Card</Text>
                  {user?.panNumber ? (
                    <Text style={styles.detailsValue}>••••••••{user.panNumber.slice(-2)}</Text>
                  ) : (
                    <MaterialCommunityIcons name="alert-circle" size={20} color={colors.semantic.error} />
                  )}
                </View>
                <TouchableOpacity
                  style={[styles.editSectionBtn, { borderColor: colors.border.default }]}
                  activeOpacity={0.7}
                  onPress={() => handleNavigate('/edit-profile?step=2')}
                >
                  <MaterialCommunityIcons
                    name="pencil-outline"
                    size={16}
                    color={colors.text.secondary}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={[styles.editSectionBtnText, { color: colors.text.primary }]}>
                    Edit KYC
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {expandedSection === 'kyc' && <View style={[styles.detailsDivider, { backgroundColor: colors.border.default }]} />}

            {/* Nominee Details */}
            <MenuItem
              label={t('nomineeDetails')}
              subtitle={
                nomineeStatus !== 'pending'
                  ? `${user?.nomineeName || 'Nominee'}${user?.nomineeRelationship ? ' · ' + user.nomineeRelationship : ''}`
                  : '+ Add nominee'
              }
              subtitleColor={nomineeStatus === 'pending' ? colors.brand.primary : undefined}
              onSubtitlePress={nomineeStatus === 'pending' ? () => handleNavigate('/edit-profile?step=3') : undefined}
              icon={{ name: 'account-multiple-outline', library: 'MCI' }}
              showChevron={false}
              rightElement={
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  {nomineeStatus === 'incomplete' && (
                    <View style={styles.badgeIncomplete}>
                      <Text style={styles.badgeIncompleteText}>Incomplete</Text>
                    </View>
                  )}
                  {nomineeStatus === 'added' && (
                    <View style={styles.badgeAdded}>
                      <Text style={styles.badgeAddedText}>Added</Text>
                    </View>
                  )}
                  <MaterialCommunityIcons
                    name={expandedSection === 'nominee' ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color={colors.text.secondary}
                  />
                </View>
              }
              onPress={() => setExpandedSection(prev => prev === 'nominee' ? null : 'nominee')}
              showDivider={false}
            />
            {expandedSection === 'nominee' && (
              <View style={[styles.detailsContent, { backgroundColor: colors.background.card }]}>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Nominee Name</Text>
                  {user?.nomineeName ? (
                    <Text style={styles.detailsValue}>{user.nomineeName}</Text>
                  ) : (
                    <MaterialCommunityIcons name="alert-circle" size={20} color={colors.semantic.error} />
                  )}
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Relationship</Text>
                  {user?.nomineeRelationship ? (
                    <Text style={styles.detailsValue}>{user.nomineeRelationship}</Text>
                  ) : (
                    <MaterialCommunityIcons name="alert-circle" size={20} color={colors.semantic.error} />
                  )}
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Nominee Phone</Text>
                  <Text style={styles.detailsValue}>{user?.nomineePhone || '--'}</Text>
                </View>
                <TouchableOpacity
                  style={[styles.editSectionBtn, { borderColor: colors.border.default }]}
                  activeOpacity={0.7}
                  onPress={() => handleNavigate('/edit-profile?step=3')}
                >
                  <MaterialCommunityIcons
                    name="pencil-outline"
                    size={16}
                    color={colors.text.secondary}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={[styles.editSectionBtnText, { color: colors.text.primary }]}>
                    Edit nominee
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </Card>
        </View>


        {/* ── 2. My Money ── */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>My Money</Text>
          <Card variant="default" style={styles.menuCard}>
            <MenuItem
              label={t('paymentHistory')}
              subtitle="View all transactions & gold credits"
              icon={{ name: 'receipt', library: 'MI' }}
              onPress={() => setIsLedgerModalVisible(true)}
              showDivider
            />
            <MenuItem
              label="Scheme Certificates & Receipts"
              subtitle="View digital certificates for your schemes"
              icon={{ name: 'file-certificate-outline', library: 'MCI' }}
              onPress={() => {
                // TODO: Implement backend integration for Scheme Certificates & Receipts.
                Alert.alert("Coming Soon", "Scheme Certificates & Receipts will be available in a future update.");
              }}
            />
          </Card>
        </View>

        {/* ── 3. Security & Access ── */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Security & Access</Text>
          <Card variant="default" style={styles.menuCard}>
            <MenuItem
              label={t('updateSecurityPin')}
              subtitle="Change your login MPIN"
              icon={{ name: 'lock-outline', library: 'MI' }}
              onPress={() => handleNavigate('/change-pin')}
              showDivider
            />
            <MenuItem
              label={t('enableFingerprint')}
              subtitle="Enable Fingerprint unlock"
              icon={{ name: 'fingerprint', library: 'MI' }}
              onPress={() => setIsFingerprintEnabled((prev) => !prev)}
              showChevron={false}
              rightElement={
                <Toggle
                  value={isFingerprintEnabled}
                  onValueChange={setIsFingerprintEnabled}
                />
              }
              showDivider
            />
            <MenuItem
              label={t('selectLanguage')}
              subtitle={language}
              icon={{ name: 'translate', library: 'MI' }}
              onPress={() => setIsLanguageModalVisible(true)}
            />
          </Card>
        </View>

        {/* ── 4. Support ── */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Support</Text>
          <Card variant="default" style={styles.menuCard}>
            <MenuItem
              label="Help & FAQs"
              subtitle="Read frequently asked questions"
              icon={{ name: 'help-circle-outline', library: 'MCI' }}
              onPress={() => {
                // TODO: Implement FAQ screen navigation.
                Alert.alert("Coming Soon", "Help & FAQs section is coming soon.");
              }}
              showDivider
            />
            <MenuItem
              label="Contact Support"
              subtitle="Call or message branch customer care"
              icon={{ name: 'phone-outline', library: 'MCI' }}
              onPress={() => {
                // TODO: Integrate calling support number or branch mapping.
                Linking.openURL('tel:1234567890');
              }}
              showDivider
            />
            <MenuItem
              label="Track Complaint"
              subtitle="Submit or check status of raised complaints"
              icon={{ name: 'alert-decagram-outline', library: 'MCI' }}
              onPress={() => {
                // TODO: Implement complaint ticketing system screen.
                Alert.alert("Coming Soon", "Complaint tracking will be available in a future update.");
              }}
            />
          </Card>
        </View>

        {/* ── 5. Legal & Info ── */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>{t('legalInfo')}</Text>
          <Card variant="default" style={styles.menuCard}>
            <MenuItem
              label={t('aboutAgs')}
              icon={{ name: 'information-outline', library: 'MCI' }}
              onPress={() => handleNavigate('/static/about')}
              showDivider
            />
            <MenuItem
              label={t('termsConditions')}
              icon={{ name: 'file-document-outline', library: 'MCI' }}
              onPress={() => handleNavigate('/static/terms')}
              showDivider
            />
            <MenuItem
              label="Refund Policy"
              icon={{ name: 'cash-refund', library: 'MCI' }}
              onPress={() => handleNavigate('/static/refund')}
              showDivider
            />
            <MenuItem
              label="Privacy Policy"
              icon={{ name: 'shield-lock-outline', library: 'MCI' }}
              onPress={() => handleNavigate('/static/privacy')}
            />
          </Card>
        </View>

        {/* ── 6. Account Control ── */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Account Control</Text>
          <Card variant="default" style={styles.menuCard}>
            {user && (
              <MenuItem
                label={t('logout')}
                icon={{ name: 'logout', library: 'MCI' }}
                showChevron={false}
                onPress={handleLogout}
                showDivider
              />
            )}
            <MenuItem
              label="Clear App Data"
              subtitle="Reset all your scheme savings and payment history"
              icon={{ name: 'refresh', library: 'MCI' }}
              showChevron={false}
              onPress={() => setIsClearDataModalVisible(true)}
              showDivider
            />
            <MenuItem
              label={t('deleteAccount')}
              subtitle="Permanently remove your profile data"
              icon={{ name: 'delete-outline', library: 'MI' }}
              variant="destructive"
              showChevron={false}
              onPress={() => {
                setIsDeleteModalVisible(true);
              }}
            />
          </Card>
        </View>

        {/* ── Footer / Copyright & Social Media Icons ── */}
        <View style={styles.footerContainer}>
          <Text style={styles.copyrightText}>
            © {new Date().getFullYear()} AGS Thangamaligai. All rights reserved.
          </Text>
          <View style={styles.socialIconsRow}>
            <TouchableOpacity
              onPress={() => Linking.openURL('tel:1234567890')}
              style={styles.socialIconBtn}
              activeOpacity={0.7}
              accessibilityRole="link"
              accessibilityLabel="Call support"
            >
              <MaterialCommunityIcons name="phone" size={24} color="#4CAF50" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => Linking.openURL('https://google.com')}
              style={styles.socialIconBtn}
              activeOpacity={0.7}
              accessibilityRole="link"
              accessibilityLabel="Visit website"
            >
              <MaterialCommunityIcons name="web" size={24} color="#2196F3" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => Linking.openURL('https://facebook.com')}
              style={styles.socialIconBtn}
              activeOpacity={0.7}
              accessibilityRole="link"
              accessibilityLabel="Facebook profile"
            >
              <MaterialCommunityIcons name="facebook" size={24} color="#1877F2" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => Linking.openURL('https://instagram.com')}
              style={styles.socialIconBtn}
              activeOpacity={0.7}
              accessibilityRole="link"
              accessibilityLabel="Instagram profile"
            >
              <MaterialCommunityIcons name="instagram" size={24} color="#E1306C" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => Linking.openURL('https://wa.me/1234567890')}
              style={styles.socialIconBtn}
              activeOpacity={0.7}
              accessibilityRole="link"
              accessibilityLabel="WhatsApp support"
            >
              <MaterialCommunityIcons name="whatsapp" size={24} color="#25D366" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => Linking.openURL('https://youtube.com')}
              style={styles.socialIconBtn}
              activeOpacity={0.7}
              accessibilityRole="link"
              accessibilityLabel="YouTube channel"
            >
              <MaterialCommunityIcons name="youtube" size={24} color="#FF0000" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* ── Logout Confirmation Modal ── */}
      <ConfirmationModal
        visible={isLogoutModalVisible}
        title={t('logout')}
        message={t('logout_confirm_desc')}
        confirmLabel={t('logout')}
        cancelLabel={t('cancel')}
        confirmVariant="destructive"
        iconName="logout"
        onConfirm={() => {
          setIsLogoutModalVisible(false);
          useSchemeStore.getState().resetPayments();
          useAuthStore.getState().resetOnboarding();
          logout();
          router.replace({
            pathname: '/(auth)/login' as any,
            params: { loggedOut: 'true' },
          });
        }}
        onCancel={() => setIsLogoutModalVisible(false)}
      />

      {/* ── Photo Success Confirmation Modal (Buttonless Toast) ── */}
      <ConfirmationModal
        visible={isPhotoSuccessModalVisible}
        title="Success!"
        message="Profile updated successfully."
        confirmVariant="success"
        iconName="check"
        isToast
        showConfirmButton={false}
      />

      {/* ── Profile Update Success Toast (from edit-profile wizard) ── */}
      <ConfirmationModal
        visible={isProfileUpdatedToastVisible}
        title="Profile Updated!"
        message="Your profile has been saved successfully."
        confirmVariant="success"
        iconName="check"
        iconLibrary="MI"
        isToast
        showConfirmButton={false}
      />


      {/* ── Delete Confirmation Modal ── */}
      <ConfirmationModal
        visible={isDeleteModalVisible}
        title="Are you sure?"
        message="Once you delete your account, you won't be able to log in to this app. Do you really want to delete your account?"
        confirmLabel="DELETE MY ACCOUNT"
        cancelLabel="CANCEL"
        confirmVariant="destructive"
        iconName="delete-outline"
        iconLibrary="MI"
        onConfirm={handleDeleteAccount}
        onCancel={() => setIsDeleteModalVisible(false)}
      />

      {/* ── Clear Data Confirmation Modal ── */}
      <ConfirmationModal
        visible={isClearDataModalVisible}
        title="Clear App Data"
        message="Are you sure you want to reset all schemes, progress, and transaction receipt history? This action is permanent."
        confirmLabel="Clear Data"
        cancelLabel={t('cancel')}
        confirmVariant="destructive"
        iconName="refresh"
        onConfirm={() => {
          setIsClearDataModalVisible(false);
          useSchemeStore.getState().resetPayments();
          useAuthStore.getState().resetOnboarding();
          Alert.alert("Success", "All scheme progress, payment history, and onboarding settings have been successfully cleared.");
        }}
        onCancel={() => setIsClearDataModalVisible(false)}
      />

      {/* ── Language Selection Modal ── */}
      <Modal
        visible={isLanguageModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsLanguageModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsLanguageModalVisible(false)}>
          <View style={styles.backdrop}>
            <TouchableWithoutFeedback>
              <View style={styles.sheetContent}>
                {/* Header */}
                <View style={styles.sheetHeader}>
                  <Text style={styles.sheetTitle}>Select Language</Text>
                  <TouchableOpacity
                    onPress={() => setIsLanguageModalVisible(false)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <MaterialCommunityIcons name="close" size={22} color={colors.text.secondary} />
                  </TouchableOpacity>
                </View>

                {/* Options List */}
                <FlatList
                  data={[
                    { label: 'English', value: 'English' },
                    { label: 'Tamil (தமிழ்)', value: 'Tamil' },
                    { label: 'Malayalam (മലയാളം)', value: 'Malayalam' },
                    { label: 'Hindi (हिन्दी)', value: 'Hindi' },
                    { label: 'Telugu (తెలుగు)', value: 'Telugu' },
                  ]}
                  keyExtractor={(item) => item.value}
                  renderItem={({ item }) => {
                    const isSelected = item.value === language;
                    return (
                      <TouchableOpacity
                        onPress={() => {
                          setLanguage(item.value);
                          setIsLanguageModalVisible(false);
                        }}
                        style={[
                          styles.optionItem,
                          isSelected && styles.selectedOptionItem,
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            isSelected && styles.selectedOptionText,
                          ]}
                        >
                          {item.label}
                        </Text>
                        {isSelected && (
                          <MaterialCommunityIcons
                            name="check"
                            size={20}
                            color={Colors.brand.primary}
                          />
                        )}
                      </TouchableOpacity>
                    );
                  }}
                  contentContainerStyle={styles.listContent}
                />
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* ── Profile Photo Viewer Modal ── */}
      <Modal
        visible={isPhotoModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsPhotoModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsPhotoModalVisible(false)}>
          <View style={styles.photoModalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.photoModalContent}>
                {/* Header */}
                <View style={styles.photoModalHeader}>
                  <Text style={styles.photoModalTitle}>Profile Photo</Text>
                  <TouchableOpacity
                    onPress={() => setIsPhotoModalVisible(false)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <MaterialCommunityIcons name="close" size={24} color={Colors.neutral.white} />
                  </TouchableOpacity>
                </View>

                {/* Full Image */}
                <View style={styles.photoViewerContainer}>
                  {user?.avatarUrl ? (
                    <Image
                      source={{ uri: user.avatarUrl }}
                      style={styles.fullPhoto}
                      resizeMode="contain"
                    />
                  ) : null}
                </View>

                {/* Footer Action */}
                <View style={styles.photoModalFooter}>
                  <TouchableOpacity
                    style={styles.photoChangeBtn}
                    onPress={async () => {
                      setIsPhotoModalVisible(false);
                      // Allow modal close transition to finish
                      setTimeout(async () => {
                        await handlePickImage();
                      }, 300);
                    }}
                    activeOpacity={0.8}
                  >
                    <MaterialCommunityIcons
                      name="camera"
                      size={18}
                      color={Colors.neutral.white}
                      style={{ marginRight: 6 }}
                    />
                    <Text style={styles.photoChangeBtnText}>Change Photo</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* ── Payment History Modal ── */}
      <Modal
        visible={isLedgerModalVisible}
        transparent={false}
        animationType="slide"
        onRequestClose={() => setIsLedgerModalVisible(false)}
      >
        <SafeAreaView style={[styles.ledgerFullScreenContainer, { backgroundColor: colors.background.app }]}>

          {/* ── Header ── */}
          <View style={[styles.ledgerFullHeader, { borderBottomColor: colors.border.muted }]}>
            <TouchableOpacity
              onPress={() => setIsLedgerModalVisible(false)}
              style={styles.ledgerHeaderBackButton}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              accessibilityRole="button"
              accessibilityLabel="Close Payment History"
            >
              <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text.primary} />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={styles.ledgerFullTitle}>Payment History</Text>
              <Text style={[styles.ledgerFullSubtitle, { color: colors.text.secondary }]}>
                All transactions & gold credits
              </Text>
            </View>
            {/* transaction count chip */}
            <View style={[styles.txnCountChip, { backgroundColor: colors.background.muted }]}>
              <MaterialCommunityIcons name="receipt" size={13} color={colors.brand.primary} style={{ marginRight: 4 }} />
              <Text style={[styles.txnCountText, { color: colors.brand.primary }]}>
                {resolvedTransactions.length} txns
              </Text>
            </View>
          </View>

          {/* ── Summary Banner ── */}
          <View style={[styles.historySummaryBanner, { backgroundColor: colors.background.elevated, borderColor: colors.border.muted }]}>
            {/* Total paid */}
            <View style={styles.historySummaryItem}>
              <MaterialCommunityIcons name="cash-multiple" size={20} color={colors.brand.primary} style={{ marginBottom: 4 }} />
              <Text style={[styles.historySummaryLabel, { color: colors.text.muted }]}>Total Paid</Text>
              <Text style={[styles.historySummaryValue, { color: colors.brand.primary }]}>₹{totalPaidSum.toLocaleString('en-IN')}</Text>
            </View>
            {/* Divider */}
            <View style={[styles.historySummaryDivider, { backgroundColor: colors.border.muted }]} />
            {/* Gold accumulated */}
            <View style={styles.historySummaryItem}>
              <MaterialCommunityIcons name="gold" size={20} color={Colors.gold.gold} style={{ marginBottom: 4 }} />
              <Text style={[styles.historySummaryLabel, { color: colors.text.muted }]}>Gold Earned</Text>
              <Text style={[styles.historySummaryValue, { color: Colors.gold.gold }]}>{totalGoldEarned.toFixed(3)} g</Text>
            </View>
            {/* Divider */}
            <View style={[styles.historySummaryDivider, { backgroundColor: colors.border.muted }]} />
            {/* Successful */}
            <View style={styles.historySummaryItem}>
              <MaterialCommunityIcons name="check-circle-outline" size={20} color={Colors.semantic.success} style={{ marginBottom: 4 }} />
              <Text style={[styles.historySummaryLabel, { color: colors.text.muted }]}>Successful</Text>
              <Text style={[styles.historySummaryValue, { color: Colors.semantic.success }]}>
                {resolvedTransactions.filter((t: TransactionItem) => t.status === 'Success').length}/{resolvedTransactions.length}
              </Text>
            </View>
          </View>

          {/* ── Transaction List using TransactionCard ── */}
          <FlatList
            data={resolvedTransactions}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TransactionCard
                item={item}
                onPress={(txn) => setSelectedTransaction(txn)}
              />
            )}
            style={{ flex: 1 }}
            contentContainerStyle={styles.historyListContent}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => null}
            ListEmptyComponent={
              <EmptyState
                title="No records found"
                description="You don't have any transaction history yet."
                icon="receipt"
              />
            }
          />

        </SafeAreaView>
      </Modal>

      {/* ── Transaction Detail Modal ── */}
      <TransactionDetailModal
        visible={selectedTransaction !== null}
        item={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
        onSupport={() => setSelectedTransaction(null)}
        onRetry={() => setSelectedTransaction(null)}
      />
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const getStyles = (colors: any, isDark: boolean) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background.app,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[4],
    paddingBottom: Spacing[8],
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: Spacing[6],
    marginBottom: Spacing[5],
    borderRadius: Radius.lg,
    borderWidth: 1,
    // shadow for pressable card depth
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  avatar: {
    marginBottom: Spacing[3],
  },
  userName: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
    marginBottom: 2,
  },
  userPhone: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: colors.text.secondary,
    marginBottom: Spacing[2],
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.muted,
    paddingHorizontal: Spacing[3],
    paddingVertical: Spacing[1],
    borderRadius: Radius.full,
  },
  locationText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semiBold,
    color: colors.brand.primary,
  },
  editProfileLink: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing[3.5],
    borderWidth: 1,
    borderColor: colors.brand.primary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing[3],
    paddingVertical: Spacing[1.5],
  },
  editProfileLinkText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    color: colors.brand.primary,
  },
  // ── My Details inline badges ─────────────────────────────────────────────
  badgeGoldContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.brand.primary,
    paddingHorizontal: Spacing[2.5],
    paddingVertical: Spacing[0.5],
    borderRadius: Radius.full,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#C89B3C',
  },
  badgeGoldText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    fontWeight: FontWeight.bold,
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  badgePending: {
    backgroundColor: '#FFF3E0',
    borderWidth: 1,
    borderColor: '#FB8C00',
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgePendingText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    fontWeight: FontWeight.bold,
    color: '#E65100',
  },
  badgeAdded: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#43A047',
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeAddedText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    fontWeight: FontWeight.bold,
    color: '#2E7D32',
  },
  badgeSaved: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#43A047',
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeSavedText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    fontWeight: FontWeight.bold,
    color: '#2E7D32',
  },
  badgeVerified: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#43A047',
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeVerifiedText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    fontWeight: FontWeight.bold,
    color: '#2E7D32',
  },
  badgeRejected: {
    backgroundColor: '#FFEBEE',
    borderWidth: 1,
    borderColor: '#D32F2F',
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeRejectedText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    fontWeight: FontWeight.bold,
    color: '#C62828',
  },
  badgeIncomplete: {
    backgroundColor: '#FFFDE7',
    borderWidth: 1,
    borderColor: '#FBC02D',
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeIncompleteText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    fontWeight: FontWeight.bold,
    color: '#F57F17',
  },
  avatarLoadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: Spacing[3],
    borderRadius: Layout.avatarXl / 2,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCameraHint: {
    position: 'absolute',
    bottom: Spacing[3] + 2,
    right: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.neutral.white,
  },
  sectionContainer: {
    marginBottom: Spacing[5],
  },
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    color: Colors.gold.goldLight,
    textTransform: 'uppercase',
    letterSpacing: 1.0,
    marginBottom: Spacing[2],
    paddingHorizontal: Spacing[1],
  },

  menuCard: {
    padding: 0,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border.muted,
  },
  detailsGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[4],
    paddingBottom: Spacing[1.5],
    gap: 8,
  },
  detailsGroupTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailsContent: {
    paddingHorizontal: Spacing[4],
    paddingBottom: Spacing[4],
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.muted,
  },
  detailsLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: colors.text.secondary,
  },
  detailsValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
    color: colors.text.primary,
  },
  detailsDivider: {
    height: 1,
    marginVertical: Spacing[1],
  },
  editSectionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border.default,
    borderRadius: Radius.md,
    paddingVertical: Spacing[2.5],
    marginTop: Spacing[4],
  },
  editSectionBtnText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  footerContainer: {
    alignItems: 'center',
    marginTop: Spacing[8],
    paddingBottom: Spacing[8],
  },
  copyrightText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: Spacing[4],
  },
  socialIconsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing[4],
  },
  socialIconBtn: {
    padding: Spacing[1.5],
  },

  modalContentWrapper: {
    justifyContent: 'center',
  },
  modalContent: {
    backgroundColor: colors.background.card,
    borderRadius: Radius.lg,
    padding: Spacing[6],
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border.muted,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  warningIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(244, 67, 54, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[4],
  },
  modalTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
    marginBottom: Spacing[2],
  },
  modalDescription: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing[4],
  },
  confirmPrompt: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: colors.text.primary,
    marginBottom: Spacing[2],
  },
  deleteToken: {
    fontFamily: FontFamily.bold,
    fontWeight: FontWeight.bold,
    color: colors.semantic.error,
  },
  textInput: {
    width: '100%',
    height: 48,
    borderWidth: 1,
    borderColor: colors.border.muted,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing[3],
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: colors.text.primary,
    textAlign: 'center',
    backgroundColor: colors.background.app,
    marginBottom: Spacing[5],
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing[3],
  },
  modalButton: {
    flex: 1,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: colors.border.muted,
    backgroundColor: colors.background.card,
  },
  cancelButtonText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
    color: colors.text.secondary,
  },
  deleteButton: {
    backgroundColor: colors.semantic.error,
  },
  disabledDeleteButton: {
    backgroundColor: Colors.neutral.gray300,
    opacity: 0.6,
  },
  deleteButtonText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.neutral.white,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheetContent: {
    backgroundColor: colors.background.elevated,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    paddingTop: Spacing[4],
    paddingBottom: Spacing[6],
    maxHeight: '50%',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing[5],
    paddingBottom: Spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
  },
  sheetTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
  },
  listContent: {
    paddingVertical: Spacing[2],
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing[3.5],
    paddingHorizontal: Spacing[5],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.muted,
  },
  selectedOptionItem: {
    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
  },
  optionText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    color: colors.text.secondary,
  },
  selectedOptionText: {
    fontFamily: FontFamily.bold,
    fontWeight: FontWeight.bold,
    color: colors.brand.primary,
  },
  photoModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoModalContent: {
    width: '100%',
    height: '100%',
    justifyContent: 'space-between',
    paddingVertical: Spacing[6],
  },
  photoModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing[6],
    paddingTop: Platform.OS === 'ios' ? Spacing[10] : Spacing[4],
  },
  photoModalTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.neutral.white,
  },
  photoViewerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing[4],
  },
  fullPhoto: {
    width: '100%',
    height: '80%',
    maxHeight: 450,
    borderRadius: Radius.lg,
  },
  photoModalFooter: {
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? Spacing[8] : Spacing[4],
  },
  photoChangeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.brand.primary,
    paddingHorizontal: Spacing[6],
    paddingVertical: Spacing[3],
    borderRadius: Radius.full,
    shadowColor: colors.brand.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  photoChangeBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.neutral.white,
  },
  sheetSubtitle: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  ledgerFullScreenContainer: {
    flex: 1,
  },
  ledgerFullHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[3],
    paddingBottom: Spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.border.muted,
  },
  ledgerHeaderBackButton: {
    marginRight: Spacing[3],
    padding: Spacing[1],
  },
  ledgerFullTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
  },
  ledgerFullSubtitle: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  ledgerBottomButtonContainer: {
    paddingHorizontal: Spacing[5],
    paddingVertical: Spacing[4],
    borderTopWidth: 1,
    borderTopColor: colors.border.muted,
  },
  ledgerSummaryCard: {
    flexDirection: 'row',
    marginHorizontal: Spacing[5],
    marginTop: Spacing[4],
    marginBottom: Spacing[2],
    padding: Spacing[4],
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    height: 30,
  },
  ledgerListContent: {
    paddingHorizontal: Spacing[5],
    paddingVertical: Spacing[4],
  },
  ledgerItem: {
    paddingVertical: Spacing[3.5],
    borderBottomWidth: 1,
  },
  ledgerItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing[2],
  },
  ledgerDate: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
  ledgerItemBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ledgerScheme: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  ledgerTxnId: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  ledgerAmount: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  ledgerWeight: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    marginTop: 2,
  },

  // ── Payment History redesign ──────────────────────────────────────────────
  txnCountChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[2.5],
    paddingVertical: Spacing[1],
    borderRadius: Radius.full,
  },
  txnCountText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  historySummaryBanner: {
    flexDirection: 'row',
    marginHorizontal: Spacing[4],
    marginTop: Spacing[4],
    marginBottom: Spacing[2],
    borderRadius: Radius.lg,
    borderWidth: 1,
    paddingVertical: Spacing[4],
    paddingHorizontal: Spacing[2],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  historySummaryItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historySummaryLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  historySummaryValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  historySummaryDivider: {
    width: 1,
    alignSelf: 'stretch',
    marginVertical: Spacing[1],
  },
  historyListContent: {
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[3],
    paddingBottom: Spacing[8],
  },
});
