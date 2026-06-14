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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

// ── Shared UI ────────────────────────────────────────────────────────────────
import { AppHeader, Avatar, MenuItem, Card, Toggle, PrimaryButton, Badge } from '@/components/ui';

// ── State Stores ─────────────────────────────────────────────────────────────
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';

// ── Constants ─────────────────────────────────────────────────────────────────
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';

// ─────────────────────────────────────────────────────────────────────────────
// Screen Component
// ─────────────────────────────────────────────────────────────────────────────

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  // ── States ──────────────────────────────────────────────────────────────────
  const [isFingerprintEnabled, setIsFingerprintEnabled] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [confirmInputText, setConfirmInputText] = useState('');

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
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* ── AppHeader ── */}
      <AppHeader
        title="My Profile"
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
          <Avatar
            name={user?.name ?? 'Guest User'}
            uri={user?.avatarUrl}
            size="xl"
            style={styles.avatar}
          />
          <Text style={styles.userName}>{user?.name ?? 'Welcome, Guest'}</Text>
          <Text style={styles.userPhone}>{user?.phone ?? 'Sign in to access options'}</Text>
          {user?.city && (
            <View style={styles.locationContainer}>
              <Text style={styles.locationText}>{user.city}</Text>
            </View>
          )}
        </Card>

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
          <Text style={styles.sectionTitle}>Account Preferences</Text>
          <Card variant="default" style={styles.menuCard}>
            <MenuItem
              label="Payment Ledger"
              subtitle="View all transactions"
              icon={{ name: 'receipt', library: 'MI' }}
              onPress={() => handleNavigate('/payment-history')}
              showDivider
            />
            <MenuItem
              label="Select Language"
              subtitle="English, Tamil, and more"
              icon={{ name: 'translate', library: 'MI' }}
              onPress={() => handleNavigate('/language')}
              showDivider
            />
            <MenuItem
              label="Update Security PIN"
              subtitle="Change your login PIN"
              icon={{ name: 'lock-outline', library: 'MI' }}
              onPress={() => handleNavigate('/change-pin')}
              showDivider
            />
            {/* Fingerprint Toggle Row */}
            <MenuItem
              label="Biometric Login"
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
          <Text style={styles.sectionTitle}>Legal & Info</Text>
          <Card variant="default" style={styles.menuCard}>
            <MenuItem
              label="About AGS"
              icon={{ name: 'information-outline', library: 'MCI' }}
              onPress={() => handleNavigate('/static/about')}
              showDivider
            />
            <MenuItem
              label="Terms & Conditions"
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
                label="Log Out"
                icon={{ name: 'logout', library: 'MCI' }}
                showChevron={false}
                onPress={handleLogout}
                showDivider
              />
            )}
            <MenuItem
              label="Delete Account"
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
                placeholderTextColor={Colors.text.muted}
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
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background.app,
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
    borderColor: Colors.border.muted,
  },
  avatar: {
    marginBottom: Spacing[3],
  },
  userName: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text.primary,
    marginBottom: 2,
  },
  userPhone: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing[2],
  },
  locationContainer: {
    backgroundColor: Colors.background.muted,
    paddingHorizontal: Spacing[3],
    paddingVertical: Spacing[1],
    borderRadius: Radius.full,
  },
  locationText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semiBold,
    color: Colors.brand.primary,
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
    backgroundColor: '#1E1E1E',
    borderColor: Colors.gold.goldBorder,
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
    color: Colors.text.muted,
    letterSpacing: 1.5,
  },
  memberCardTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.neutral.white,
    marginTop: 2,
  },
  membershipBody: {
    marginBottom: Spacing[5],
  },
  memberIdLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    fontWeight: FontWeight.medium,
    color: Colors.text.muted,
    textTransform: 'uppercase',
  },
  memberIdValue: {
    fontFamily: FontFamily.mono || FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.gold.goldLight,
    marginTop: 2,
    letterSpacing: 1,
  },
  membershipFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: Colors.border.dark,
    paddingTop: Spacing[3.5],
  },
  memberDateLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 9,
    fontWeight: FontWeight.medium,
    color: Colors.text.muted,
  },
  memberDateValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    color: Colors.neutral.white,
    marginTop: 1,
  },
  menuCard: {
    padding: 0,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border.muted,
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
    backgroundColor: Colors.background.card,
    borderRadius: Radius.lg,
    padding: Spacing[6],
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border.muted,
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
    color: Colors.text.primary,
    marginBottom: Spacing[2],
  },
  modalDescription: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing[4],
  },
  confirmPrompt: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.text.primary,
    marginBottom: Spacing[2],
  },
  deleteToken: {
    fontFamily: FontFamily.bold,
    fontWeight: FontWeight.bold,
    color: Colors.semantic.error,
  },
  textInput: {
    width: '100%',
    height: 48,
    borderWidth: 1,
    borderColor: Colors.border.muted,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing[3],
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.text.primary,
    textAlign: 'center',
    backgroundColor: Colors.background.app,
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
    borderColor: Colors.border.muted,
    backgroundColor: Colors.background.card,
  },
  cancelButtonText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semiBold,
    color: Colors.text.secondary,
  },
  deleteButton: {
    backgroundColor: Colors.semantic.error,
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
});
