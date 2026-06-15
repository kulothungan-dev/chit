/**
 * AGS Thangamaligai — Screen: My Profile
 *
 * Route: /(app)/(tabs)/profile
 * Displays active user details, membership card, settings, biometrics, and account controls.
 */

import React, { useState, useCallback } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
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
import { AppHeader, Avatar, MenuItem, Card, Toggle, PrimaryButton, Badge } from '@/components/ui';

// ── State Stores ─────────────────────────────────────────────────────────────
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';

// ── Constants ─────────────────────────────────────────────────────────────────
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius, Layout } from '@/constants';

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
  const [confirmInputText, setConfirmInputText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [isLanguageModalVisible, setIsLanguageModalVisible] = useState(false);

  // ── Upload Handlers ───────────────────────────────────────────────────────

  const uploadToCloudinary = async (fileUri: string) => {
    setIsUploading(true);
    try {
      const cloudName = 'dwmtw74vr';
      const uploadPreset = 'ags_profile';

      const formData = new FormData();
      const uriParts = fileUri.split('.');
      const fileType = uriParts[uriParts.length - 1];

      formData.append('file', {
        uri: Platform.OS === 'android' ? fileUri : fileUri.replace('file://', ''),
        name: `avatar.${fileType}`,
        type: `image/${fileType}`,
      } as any);

      formData.append('upload_preset', uploadPreset);

      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (!response.ok) {
        throw new Error('Cloudinary response was not OK');
      }

      const data = await response.json();
      const secureUrl = data.secure_url;

      if (secureUrl) {
        useAuthStore.getState().updateUser({ avatarUrl: secureUrl });
        alert('Profile picture updated successfully!');
      } else {
        throw new Error('Secure URL not found in Cloudinary response');
      }
    } catch (err) {
      console.error('Cloudinary upload error:', err);
      alert('Failed to upload image. Please try again.');
    } finally {
      setIsUploading(false);
    }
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
        mediaTypes: ImagePicker ? ImagePicker.MediaTypeOptions.Images : 'images',
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (pickerResult.canceled) {
        return;
      }

      const uri = pickerResult.assets[0].uri;
      await uploadToCloudinary(uri);
    } catch (err) {
      console.error('Error selecting image:', err);
      alert('Failed to select image');
    }
  }, []);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleMenuPress = useCallback(() => {
    useUIStore.getState().openDrawer();
  }, []);

  const handleNavigate = useCallback(
    (path: string) => {
      router.push(path as any);
    },
    [router],
  );

  const handleLogout = useCallback(() => {
    logout();
    router.replace('/login' as any);
  }, [logout, router]);

  const handleDeleteAccount = useCallback(() => {
    setIsDeleteModalVisible(false);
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
        showMenu
        showNotification
        notificationCount={2}
        onMenuPress={handleMenuPress}
        onNotificationPress={() => console.log('notifs')}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Profile Overview & Avatar ── */}
        <Card variant="default" style={styles.profileCard}>
          <View style={{ position: 'relative' }}>
            <Avatar
              name={user?.name ?? 'Guest User'}
              uri={user?.avatarUrl}
              size="xl"
              style={styles.avatar}
              showEditBadge={user !== null && !isUploading}
              onEditPress={handlePickImage}
            />
            {isUploading && (
              <View style={styles.avatarLoadingOverlay}>
                <ActivityIndicator color={Colors.neutral.white} size="small" />
              </View>
            )}
          </View>
          <Text style={styles.userName}>{user?.name ?? 'Welcome, Guest'}</Text>
          <Text style={styles.userPhone}>{user?.phone ?? 'Sign in to access options'}</Text>
          {user?.city && (
            <View style={styles.locationContainer}>
              <Text style={styles.locationText}>{user.city}</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.editProfileLink}
            onPress={() => handleNavigate('/edit-profile')}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={t('editProfile')}
          >
            <MaterialCommunityIcons name="pencil-outline" size={14} color={colors.brand.primary} style={{ marginRight: 4 }} />
            <Text style={styles.editProfileLinkText}>{t('editProfile')}</Text>
          </TouchableOpacity>
        </Card>

        {/* ── My Details Card ── */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>{t('myDetails')}</Text>
          <Card variant="default" style={styles.menuCard}>
            {/* Contact & Address */}
            <MenuItem
              label={t('contactAddress')}
              subtitle={user?.address ? `${user.city || ''}, ${user.state || ''}` : "Email, Address, Pincode"}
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
              <View style={[styles.detailsContent, { backgroundColor: colors.background.muted }]}>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Email</Text>
                  <Text style={styles.detailsValue}>{user?.email || 'Not Provided'}</Text>
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Address</Text>
                  <Text style={[styles.detailsValue, { maxWidth: '70%', textAlign: 'right' }]}>
                    {user?.address || 'Not Provided'}
                  </Text>
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>City & State</Text>
                  <Text style={styles.detailsValue}>
                    {user?.city ? `${user.city}, ` : ''}{user?.state || 'Not Provided'}
                  </Text>
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Pincode</Text>
                  <Text style={styles.detailsValue}>{user?.pincode || 'Not Provided'}</Text>
                </View>
              </View>
            )}

            {expandedSection === 'contact' && <View style={[styles.detailsDivider, { backgroundColor: colors.border.default }]} />}

            {/* Personal Dates */}
            <MenuItem
              label={t('personalDates')}
              subtitle={user?.dob ? `DOB: ${user.dob}` : "Date of Birth & Anniversary"}
              icon={{ name: 'cake-variant-outline', library: 'MCI' }}
              showChevron={false}
              rightElement={
                <MaterialCommunityIcons
                  name={expandedSection === 'dates' ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={colors.text.secondary}
                />
              }
              onPress={() => setExpandedSection(prev => prev === 'dates' ? null : 'dates')}
              showDivider={expandedSection !== 'dates'}
            />
            {expandedSection === 'dates' && (
              <View style={[styles.detailsContent, { backgroundColor: colors.background.muted }]}>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Date of Birth</Text>
                  <Text style={styles.detailsValue}>{user?.dob || 'Not Provided'}</Text>
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Anniversary Date</Text>
                  <Text style={styles.detailsValue}>{user?.anniversaryDate || 'Not Provided'}</Text>
                </View>
              </View>
            )}

            {expandedSection === 'dates' && <View style={[styles.detailsDivider, { backgroundColor: colors.border.default }]} />}

            {/* KYC Details */}
            <MenuItem
              label={t('kycDetails')}
              subtitle={user?.aadhaarNumber ? "Aadhaar & PAN Card Verified" : "Aadhaar & PAN card verification"}
              icon={{ name: 'shield-check-outline', library: 'MCI' }}
              showChevron={false}
              rightElement={
                <MaterialCommunityIcons
                  name={expandedSection === 'kyc' ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={colors.text.secondary}
                />
              }
              onPress={() => setExpandedSection(prev => prev === 'kyc' ? null : 'kyc')}
              showDivider={expandedSection !== 'kyc'}
            />
            {expandedSection === 'kyc' && (
              <View style={[styles.detailsContent, { backgroundColor: colors.background.muted }]}>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Aadhaar Card</Text>
                  <Text style={styles.detailsValue}>
                    {user?.aadhaarNumber ? `•••• •••• ${user.aadhaarNumber.slice(-4)}` : 'Not Provided'}
                  </Text>
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>PAN Card</Text>
                  <Text style={styles.detailsValue}>
                    {user?.panNumber ? `••••••••${user.panNumber.slice(-2)}` : 'Not Provided'}
                  </Text>
                </View>
              </View>
            )}

            {expandedSection === 'kyc' && <View style={[styles.detailsDivider, { backgroundColor: colors.border.default }]} />}

            {/* Nominee Details */}
            <MenuItem
              label={t('nomineeDetails')}
              subtitle={user?.nomineeName ? `Nominee: ${user.nomineeName}` : "Nominee name & relationship"}
              icon={{ name: 'account-multiple-outline', library: 'MCI' }}
              showChevron={false}
              rightElement={
                <MaterialCommunityIcons
                  name={expandedSection === 'nominee' ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={colors.text.secondary}
                />
              }
              onPress={() => setExpandedSection(prev => prev === 'nominee' ? null : 'nominee')}
              showDivider={expandedSection !== 'nominee'}
            />
            {expandedSection === 'nominee' && (
              <View style={[styles.detailsContent, { backgroundColor: colors.background.muted }]}>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Nominee Name</Text>
                  <Text style={styles.detailsValue}>{user?.nomineeName || 'Not Provided'}</Text>
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Relationship</Text>
                  <Text style={styles.detailsValue}>{user?.nomineeRelationship || 'Not Provided'}</Text>
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Nominee Phone</Text>
                  <Text style={styles.detailsValue}>{user?.nomineePhone || 'Not Provided'}</Text>
                </View>
              </View>
            )}

            {expandedSection === 'nominee' && <View style={[styles.detailsDivider, { backgroundColor: colors.border.default }]} />}

            {/* Bank Details */}
            <MenuItem
              label={t('bankPayoutDetails')}
              subtitle={user?.bankName ? `${user.bankName} - ${user.bankBranch || ''}` : "Account holder, branch, IFSC"}
              icon={{ name: 'bank-outline', library: 'MCI' }}
              showChevron={false}
              rightElement={
                <MaterialCommunityIcons
                  name={expandedSection === 'bank' ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={colors.text.secondary}
                />
              }
              onPress={() => setExpandedSection(prev => prev === 'bank' ? null : 'bank')}
            />
            {expandedSection === 'bank' && (
              <View style={[styles.detailsContent, { backgroundColor: colors.background.muted, paddingBottom: Spacing[4] }]}>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Holder Name</Text>
                  <Text style={styles.detailsValue}>{user?.bankHolderName || 'Not Provided'}</Text>
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Bank Name</Text>
                  <Text style={styles.detailsValue}>{user?.bankName || 'Not Provided'}</Text>
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Branch Name</Text>
                  <Text style={styles.detailsValue}>{user?.bankBranch || 'Not Provided'}</Text>
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>Account Number</Text>
                  <Text style={styles.detailsValue}>
                    {user?.bankAccountNumber ? `••••••••${user.bankAccountNumber.slice(-4)}` : 'Not Provided'}
                  </Text>
                </View>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsLabel}>IFSC Code</Text>
                  <Text style={styles.detailsValue}>{user?.bankIfscCode || 'Not Provided'}</Text>
                </View>
              </View>
            )}
          </Card>
        </View>

        {/* ── Premium Membership Card ── */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Membership Status</Text>
          <Card
            variant="default"
            style={styles.membershipCard}
            accessibilityLabel="Premium Membership Card. Member ID: AGS-MEMBER-9882. Tier: AGS Gold Select. Joined January 2025. Status: Active Elite."
          >
            <View style={styles.membershipHeader}>
              <View>
                <Text style={styles.memberCardSubtitle}>SAVINGS PASS</Text>
                <Text style={styles.memberCardTitle}>AGS GOLD SELECT</Text>
              </View>
              <MaterialCommunityIcons name="crown" size={32} color={Colors.gold.gold} />
            </View>

            <View style={styles.membershipBody}>
              <Text style={styles.memberIdLabel}>Member ID</Text>
              <Text style={styles.memberIdValue}>AGS-MEMBER-9882</Text>
            </View>

            <View style={styles.membershipFooter}>
              <View>
                <Text style={styles.memberDateLabel}>MEMBERSHIP SINCE</Text>
                <Text style={styles.memberDateValue}>JAN 2025</Text>
              </View>
              <Badge label="Active Elite" variant="success" />
            </View>
          </Card>
        </View>

        {/* ── Settings: Account Preferences ── */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>{t('accountPreferences')}</Text>
          <Card variant="default" style={styles.menuCard}>
            <MenuItem
              label={t('paymentLedger')}
              subtitle="View all transactions"
              icon={{ name: 'receipt', library: 'MI' }}
              onPress={() => handleNavigate('/payment-history')}
              showDivider
            />
            <MenuItem
              label={t('selectLanguage')}
              subtitle={language}
              icon={{ name: 'translate', library: 'MI' }}
              onPress={() => setIsLanguageModalVisible(true)}
              showDivider
            />
            <MenuItem
              label={t('updateSecurityPin')}
              subtitle="Change your login PIN"
              icon={{ name: 'lock-outline', library: 'MI' }}
              onPress={() => handleNavigate('/change-pin')}
              showDivider
            />
            {/* Fingerprint Toggle Row */}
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
            />
          </Card>
        </View>

        {/* ── Settings: Legal & Info ── */}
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
            />
          </Card>
        </View>

        {/* ── Account Management: Log Out & Delete ── */}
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
              label={t('deleteAccount')}
              subtitle="Permanently remove your profile data"
              icon={{ name: 'delete-outline', library: 'MI' }}
              variant="destructive"
              showChevron={false}
              onPress={() => {
                setConfirmInputText('');
                setIsDeleteModalVisible(true);
              }}
            />
          </Card>
        </View>
      </ScrollView>

      {/* ── Delete Confirmation Modal ── */}
      <Modal
        visible={isDeleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalContentWrapper}
          >
            <View
              style={styles.modalContent}
              accessible
              accessibilityRole="alert"
              accessibilityLabel="Delete Account Confirmation dialog"
            >
              <View style={styles.warningIconContainer}>
                <MaterialIcons name="warning" size={40} color={Colors.semantic.error} />
              </View>
              <Text style={styles.modalTitle}>Delete Your Account?</Text>
              <Text style={styles.modalDescription}>
                This action is permanent and cannot be undone. You will lose access to all active gold saving schemes, accumulated gold weights, and payment history.
              </Text>
              <Text style={styles.confirmPrompt}>
                Please type <Text style={styles.deleteToken}>DELETE</Text> below to confirm:
              </Text>
              <TextInput
                style={styles.textInput}
                placeholder="Type DELETE"
                placeholderTextColor={colors.text.muted}
                value={confirmInputText}
                onChangeText={setConfirmInputText}
                autoCapitalize="characters"
                autoCorrect={false}
                accessibilityLabel="Account deletion confirmation token input"
                accessibilityHint="Type DELETE to enable the delete button"
              />
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setIsDeleteModalVisible(false)}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel="Cancel account deletion"
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.modalButton,
                    styles.deleteButton,
                    confirmInputText !== 'DELETE' && styles.disabledDeleteButton,
                  ]}
                  disabled={confirmInputText !== 'DELETE'}
                  onPress={handleDeleteAccount}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: confirmInputText !== 'DELETE' }}
                  accessibilityLabel="Permanently delete account"
                >
                  <Text style={styles.deleteButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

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
    borderWidth: 1,
    borderColor: colors.border.muted,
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
  avatarLoadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: Spacing[3],
    borderRadius: Layout.avatarXl / 2,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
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
  membershipCard: {
    backgroundColor: isDark ? '#1E1E1E' : colors.gold.goldSurface,
    borderColor: colors.gold.goldBorder,
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing[5],
  },
  membershipHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing[4],
  },
  memberCardSubtitle: {
    fontFamily: FontFamily.medium,
    fontSize: 9,
    fontWeight: FontWeight.medium,
    color: colors.text.muted,
    letterSpacing: 1.5,
  },
  memberCardTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: isDark ? Colors.neutral.white : colors.text.primary,
    marginTop: 2,
  },
  membershipBody: {
    marginBottom: Spacing[5],
  },
  memberIdLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    fontWeight: FontWeight.medium,
    color: colors.text.muted,
    textTransform: 'uppercase',
  },
  memberIdValue: {
    fontFamily: FontFamily.mono || FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: isDark ? Colors.gold.goldLight : colors.gold.gold,
    marginTop: 2,
    letterSpacing: 1,
  },
  membershipFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: colors.border.default,
    paddingTop: Spacing[3.5],
  },
  memberDateLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 9,
    fontWeight: FontWeight.medium,
    color: colors.text.muted,
  },
  memberDateValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: isDark ? Colors.neutral.white : colors.text.primary,
    marginTop: 1,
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
    paddingBottom: Spacing[3],
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing[1.5],
  },
  detailsLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: colors.text.secondary,
  },
  detailsValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: colors.text.primary,
  },
  detailsDivider: {
    height: 1,
    marginVertical: Spacing[1],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    padding: Spacing[5],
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
});
