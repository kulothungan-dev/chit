/**
 * AGS Thangamaligai — Component: SideDrawer
 *
 * Sliding side navigation panel overlay.
 * Managed statefully via uiStore and authStore, fully compatible with Expo Router.
 */

import React, { memo, useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Animated,
  Easing,
  useWindowDimensions,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ScrollView,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

// ── Shared UI ────────────────────────────────────────────────────────────────
import { Avatar } from './Avatar';
import { MenuItem } from './MenuItem';
import { ConfirmationModal } from './ConfirmationModal';

// ── State Stores ─────────────────────────────────────────────────────────────
import { useUIStore } from '@/stores/uiStore';
import { useAuthStore } from '@/stores/authStore';

// ── Constants ─────────────────────────────────────────────────────────────────
import { Colors, FontFamily, FontSize, FontWeight, Radius, Spacing } from '@/constants';
import { useTheme } from '../../hooks/useTheme';
import { useTranslation } from '@/utils/i18n';

// ─── Component ────────────────────────────────────────────────────────────────

export const SideDrawer = memo(() => {
  const router = useRouter();
  const { isDrawerOpen, closeDrawer } = useUIStore();
  const { user, logout } = useAuthStore();
  const { width: screenWidth } = useWindowDimensions();
  const { colors, themeMode } = useTheme();
  const { t } = useTranslation();

  const drawerWidth = Math.min(300, screenWidth * 0.78);

  const [visible, setVisible] = useState(isDrawerOpen);
  const [isLogoutModalVisible, setIsLogoutModalVisible] = useState(false);

  // Animations
  const animSlide = useRef(new Animated.Value(-drawerWidth)).current;
  const animFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isDrawerOpen) {
      setVisible(true);
      Animated.parallel([
        Animated.timing(animFade, {
          toValue: 1,
          duration: 350,
          easing: Easing.bezier(0.25, 1, 0.5, 1),
          useNativeDriver: true,
        }),
        Animated.timing(animSlide, {
          toValue: 0,
          duration: 350,
          easing: Easing.bezier(0.16, 1, 0.3, 1),
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(animFade, {
          toValue: 0,
          duration: 280,
          easing: Easing.bezier(0.25, 1, 0.5, 1),
          useNativeDriver: true,
        }),
        Animated.timing(animSlide, {
          toValue: -drawerWidth,
          duration: 280,
          easing: Easing.bezier(0.25, 1, 0.5, 1),
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) {
          setVisible(false);
        }
      });
    }
  }, [isDrawerOpen, drawerWidth, animSlide, animFade]);

  // ── Navigation Wrapper ──────────────────────────────────────────────────────

  const handleNavigate = (path: string) => {
    closeDrawer();
    // Tiny timeout to let the drawer sliding animation finish smoothly before navigating
    setTimeout(() => {
      router.push(path as any);
    }, 250);
  };

  const handleLogout = () => {
    setIsLogoutModalVisible(true);
  };

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      onRequestClose={closeDrawer}
      animationType="none"
    >
      <View style={styles.container}>
        {/* StatusBar alignment */}
        <StatusBar style={themeMode === 'light' ? 'dark' : 'light'} />

        {/* ── Scrim Background ── */}
        <TouchableWithoutFeedback onPress={closeDrawer}>
          <Animated.View style={[styles.scrim, { opacity: animFade }]} />
        </TouchableWithoutFeedback>

        {/* ── Sliding Panel ── */}
        <Animated.View
          style={[
            styles.panel,
            {
              width: drawerWidth,
              transform: [{ translateX: animSlide }],
              backgroundColor: colors.background.elevated,
            },
          ]}
        >
          <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
            {/* Header Block: User Section */}
            <View style={styles.userSection}>
              <View style={styles.userRow}>
                <Avatar
                  name={user?.name ?? 'Guest User'}
                  uri={user?.avatarUrl}
                  size="md"
                />
                <View style={styles.userInfo}>
                  <Text style={[styles.userName, { color: colors.text.primary }]} numberOfLines={1}>
                    {user?.name ?? 'Welcome, Guest'}
                  </Text>
                  <Text style={[styles.userPhone, { color: colors.text.secondary }]} numberOfLines={1}>
                    {user?.phone ?? 'Sign in to accumulate gold'}
                  </Text>
                </View>
              </View>

              {user && (
                <TouchableOpacity
                  style={styles.editProfileButton}
                  onPress={() => handleNavigate('/edit-profile')}
                  activeOpacity={0.8}
                >
                  <MaterialCommunityIcons name="account-edit-outline" size={16} color={Colors.gold.goldLight} />
                  <Text style={styles.editProfileText}>{t('editProfile')}</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border.default }]} />

            {/* Middle Block: Navigation Links */}
            <ScrollView
              style={styles.scrollContainer}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.sectionHeading}>Gold Accumulation</Text>
              <MenuItem
                label={t('home')}
                icon={{ name: 'home', library: 'MI' }}
                variant="drawer"
                showChevron={false}
                onPress={() => handleNavigate('/')}
              />
              <MenuItem
                label={t('mySchemes')}
                icon={{ name: 'calendar-check', library: 'MCI' }}
                variant="drawer"
                showChevron={false}
                onPress={() => handleNavigate('/schemes')}
              />
              <MenuItem
                label={t('rateChart')}
                icon={{ name: 'chart-line', library: 'MCI' }}
                variant="drawer"
                showChevron={false}
                onPress={() => handleNavigate('/rate-chart')}
              />

              <View style={[styles.sectionDivider, { backgroundColor: colors.border.default }]} />

              <Text style={styles.sectionHeading}>Financial Ledger</Text>
              <MenuItem
                label={t('paymentHistory')}
                icon={{ name: 'receipt', library: 'MI' }}
                variant="drawer"
                showChevron={false}
                onPress={() => handleNavigate('/payment-history')}
              />

              <View style={[styles.sectionDivider, { backgroundColor: colors.border.default }]} />

              <Text style={styles.sectionHeading}>Support & Security</Text>
              <MenuItem
                label={t('updateSecurityPin')}
                icon={{ name: 'lock-outline', library: 'MI' }}
                variant="drawer"
                showChevron={false}
                onPress={() => handleNavigate('/change-pin')}
              />
              <MenuItem
                label={t('selectLanguage')}
                icon={{ name: 'translate', library: 'MI' }}
                variant="drawer"
                showChevron={false}
                onPress={() => handleNavigate('/language')}
              />

              <View style={[styles.sectionDivider, { backgroundColor: colors.border.default }]} />

              <Text style={styles.sectionHeading}>About AGS</Text>
              <MenuItem
                label={t('aboutAgs')}
                icon={{ name: 'information-outline', library: 'MCI' }}
                variant="drawer"
                showChevron={false}
                onPress={() => handleNavigate('/static/about')}
              />
              <MenuItem
                label={t('termsConditions')}
                icon={{ name: 'file-document-outline', library: 'MCI' }}
                variant="drawer"
                showChevron={false}
                onPress={() => handleNavigate('/static/terms')}
              />

              {user && (
                <>
                  <View style={[styles.sectionDivider, { backgroundColor: colors.border.default }]} />
                  <MenuItem
                    label={t('logout')}
                    icon={{ name: 'logout', library: 'MCI' }}
                    variant="destructive"
                    showChevron={false}
                    onPress={handleLogout}
                  />
                </>
              )}
            </ScrollView>

            {/* Bottom Block: Version & Brand */}
            <View style={[styles.footer, { borderTopColor: colors.border.default }]}>
              <Text style={[styles.footerBrand, { color: colors.text.muted }]}>AGS Thangamaligai Jewellers</Text>
              <Text style={[styles.footerVersion, { color: colors.text.secondary }]}>Version 1.0.0 (Expo Router)</Text>
            </View>
          </SafeAreaView>
        </Animated.View>
      </View>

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
          closeDrawer();
          setTimeout(() => {
            logout();
            router.replace('/login' as any);
          }, 250);
        }}
        onCancel={() => setIsLogoutModalVisible(false)}
      />
    </Modal>
  );
});

SideDrawer.displayName = 'SideDrawer';

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  scrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: Colors.background.overlay,
  },
  panel: {
    height: '100%',
    backgroundColor: Colors.background.elevated,
    shadowColor: Colors.neutral.black,
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 16,
  },
  safeArea: {
    flex: 1,
  },
  userSection: {
    paddingHorizontal: Spacing[5],
    paddingTop: Spacing[4],
    paddingBottom: Spacing[4],
    gap: Spacing[3],
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[3],
  },
  userInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  userName: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.neutral.white,
    marginBottom: 2,
  },
  userPhone: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.text.muted,
  },
  editProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.gold.goldBorder,
    borderRadius: Radius.md,
    paddingVertical: Spacing[2],
    backgroundColor: 'rgba(201, 146, 10, 0.08)',
  },
  editProfileText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semiBold,
    color: Colors.gold.goldLight,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border.dark,
    marginHorizontal: Spacing[5],
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: Spacing[4],
    paddingHorizontal: Spacing[2.5],
  },
  sectionHeading: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    fontWeight: FontWeight.bold,
    color: Colors.gold.goldLight,
    textTransform: 'uppercase',
    letterSpacing: 1.0,
    paddingHorizontal: Spacing[2],
    marginBottom: Spacing[1.5],
  },
  sectionDivider: {
    height: 1,
    backgroundColor: Colors.border.dark,
    marginVertical: Spacing[3.5],
    marginHorizontal: Spacing[2],
  },
  footer: {
    paddingHorizontal: Spacing[5],
    paddingVertical: Spacing[4],
    borderTopWidth: 1,
    borderTopColor: Colors.border.dark,
    alignItems: 'center',
  },
  footerBrand: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    color: Colors.text.muted,
    marginBottom: 2,
  },
  footerVersion: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.text.secondary,
  },
});

export default SideDrawer;
