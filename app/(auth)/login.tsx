/**
 * AGS Thangamaligai — Screen: Login
 *
 * Route: /(auth)/login
 * Premium login interface that handles phone and 4-digit MPIN validation,
 * setting the authenticated state in the Zustand authStore.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Image,
  Modal,
  TouchableWithoutFeedback,
  FlatList,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { Input, PrimaryButton, Card, ConfirmationModal } from '@/components/ui';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';
import { useUIStore } from '@/stores/uiStore';
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ loggedOut?: string }>();
  const { login } = useAuthStore();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { t, language } = useTranslation();
  const setLanguage = useUIStore((state) => state.setLanguage);

  const [phone, setPhone] = useState('');
  const [mpin, setMpin] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isLanguageModalVisible, setIsLanguageModalVisible] = useState(false);
  const [isLogoutSuccessToastVisible, setIsLogoutSuccessToastVisible] = useState(false);

  useEffect(() => {
    if (params.loggedOut === 'true') {
      setIsLogoutSuccessToastVisible(true);
      const timer = setTimeout(() => {
        setIsLogoutSuccessToastVisible(false);
        router.setParams({ loggedOut: undefined });
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [params.loggedOut]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    const cleanPhone = phone.trim();
    if (!cleanPhone) {
      newErrors.phone = 'Mobile number is required';
    } else if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      newErrors.phone = 'Enter a valid 10-digit mobile number';
    }

    const cleanMpin = mpin.trim();
    if (!cleanMpin) {
      newErrors.mpin = 'Security MPIN is required';
    } else if (cleanMpin.length !== 4 || isNaN(Number(cleanMpin))) {
      newErrors.mpin = 'MPIN must be a 4-digit number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = () => {
    if (!validate()) return;

    setIsLoading(true);

    // Simulate API authorization latency
    setTimeout(() => {
      setIsLoading(false);

      // Successfully sign in user using mock details matching the store format
      login('mock-jwt-token-xyz', {
        id: 'user-1',
        name: 'Venkatesh Prasad',
        phone: `+91 ${phone}`,
        email: 'venkatesh.prasad@example.com',
        city: 'Chennai',
      });

      // Redirect user to the app dashboard
      router.replace('/(app)/(tabs)');
    }, 1500);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background.app }]}>
      {/* Language Selector Button */}
      <TouchableOpacity
        style={[styles.languageButton, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(192, 0, 30, 0.05)', borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(192, 0, 30, 0.1)', top: insets.top + Spacing[1] }]}
        onPress={() => setIsLanguageModalVisible(true)}
        activeOpacity={0.7}
        accessibilityLabel="Select Language"
      >
        <MaterialCommunityIcons name="translate" size={22} color={colors.brand.primary} />
      </TouchableOpacity>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header Branding Container */}
          <View style={styles.headerContainer}>
            {/* Brand Logo Image */}
            <Image
              source={require('../../assets/icon.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />

            <Text style={[styles.brandTitle, { color: colors.brand.primary }]}>AGS</Text>
            <Text style={[styles.brandSubtitle, { color: colors.text.secondary }]}>
              {t('homeSubtitle')}
            </Text>
            <View style={[styles.brandDivider, { backgroundColor: Colors.gold.gold }]} />
            <Text style={[styles.brandTagline, { color: colors.text.muted }]}>
              {t('brandTagline')}
            </Text>
          </View>

          {/* Form Card */}
          <Card variant="default" style={StyleSheet.flatten([styles.card, { borderColor: colors.border.muted }])}>
            <Text style={[styles.loginHeading, { color: colors.text.primary }]}>{t('signIn')}</Text>
            <Text style={[styles.loginSubheading, { color: colors.text.secondary }]}>
              {t('signInSubtitle')}
            </Text>

            {/* Mobile Input */}
            <Input
              label={t('mobileNumber')}
              placeholder={t('phonePlaceholder')}
              value={phone}
              onChangeText={(txt) => {
                const numeric = txt.replace(/[^0-9]/g, '');
                setPhone(numeric.slice(0, 10));
                if (errors.phone) {
                  setErrors((prev) => ({ ...prev, phone: '' }));
                }
              }}
              error={errors.phone}
              keyboardType="number-pad"
              maxLength={10}
              leftIcon="phone-iphone"
              leftIconLibrary="MI"
              required
            />

            {/* MPIN Input */}
            <Input
              label={t('securityMpin')}
              placeholder={t('mpinPlaceholder')}
              value={mpin}
              onChangeText={(txt) => {
                const numeric = txt.replace(/[^0-9]/g, '');
                setMpin(numeric.slice(0, 4));
                if (errors.mpin) {
                  setErrors((prev) => ({ ...prev, mpin: '' }));
                }
              }}
              error={errors.mpin}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              leftIcon="lock-outline"
              leftIconLibrary="MI"
              required
            />

            {/* Forgot MPIN Option */}
            <TouchableOpacity
              onPress={() => {
                router.push('/(auth)/forgot-mpin');
              }}
              style={styles.forgotMpinButton}
              activeOpacity={0.7}
            >
              <Text style={[styles.forgotMpinText, { color: colors.brand.primary }]}>
                {t('forgotMpin')}
              </Text>
            </TouchableOpacity>

            {/* Sign In Button */}
            <PrimaryButton
              label={t('signIn')}
              onPress={handleLogin}
              loading={isLoading}
              fullWidth
              style={styles.signInButton}
            />

            {/* Redirect to Sign Up */}
            <TouchableOpacity
              onPress={() => {
                router.replace('/(auth)/signup');
              }}
              style={styles.signUpLinkButton}
              activeOpacity={0.7}
            >
              <Text style={[styles.signUpLinkText, { color: colors.text.secondary }]}>
                {t('dontHaveAccount')}{' '}
                <Text style={{ color: colors.brand.primary, fontFamily: FontFamily.bold, fontWeight: FontWeight.bold }}>
                  {t('signUp')}
                </Text>
              </Text>
            </TouchableOpacity>
          </Card>

          {/* Bottom Footer Info */}
          <View style={styles.footerContainer}>
            <Text style={[styles.footerText, { color: colors.text.muted }]}>
              {t('secureLoginNote')}
            </Text>
            <View style={styles.footerLinksRow}>
              <TouchableOpacity onPress={() => router.push('/static/privacy' as any)} activeOpacity={0.7}>
                <Text style={[styles.footerLink, { color: colors.brand.primary }]}>{t('privacyPolicy')}</Text>
              </TouchableOpacity>
              <Text style={[styles.footerLinkDivider, { color: colors.text.muted }]}>•</Text>
              <TouchableOpacity onPress={() => router.push('/static/terms' as any)} activeOpacity={0.7}>
                <Text style={[styles.footerLink, { color: colors.brand.primary }]}>{t('termsConditions')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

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
              <View style={[styles.sheetContent, { backgroundColor: colors.background.elevated }]}>
                {/* Header */}
                <View style={[styles.sheetHeader, { borderBottomColor: colors.border.default }]}>
                  <Text style={[styles.sheetTitle, { color: colors.text.primary }]}>{t('selectLanguage')}</Text>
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
                          { borderBottomColor: colors.border.muted },
                          isSelected && [styles.selectedOptionItem, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)' }],
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            { color: colors.text.secondary },
                            isSelected && [styles.selectedOptionText, { color: colors.brand.primary }],
                          ]}
                        >
                          {item.label}
                        </Text>
                        {isSelected && (
                          <MaterialCommunityIcons
                            name="check"
                            size={20}
                            color={colors.brand.primary}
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

      {/* ── Logout Success Toast ── */}
      <ConfirmationModal
        visible={isLogoutSuccessToastVisible}
        title="Logged Out"
        message="You have been logged out successfully."
        confirmVariant="success"
        iconName="logout"
        iconLibrary="MCI"
        isToast
        showConfirmButton={false}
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
    flexGrow: 1,
    paddingHorizontal: Spacing[5],
    paddingBottom: Spacing[8],
    justifyContent: 'center',
  },
  headerContainer: {
    alignItems: 'center',
    marginTop: Spacing[4],
    marginBottom: Spacing[6],
  },
  logoImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: Spacing[4],
  },
  brandTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 34,
    fontWeight: FontWeight.bold,
    letterSpacing: 2,
    lineHeight: 38,
  },
  brandSubtitle: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    letterSpacing: 6,
    marginTop: 2,
  },
  brandDivider: {
    width: 40,
    height: 1.5,
    marginVertical: Spacing[3],
  },
  brandTagline: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    fontStyle: 'italic',
  },
  card: {
    borderRadius: Radius.xl,
    padding: Spacing[5],
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  loginHeading: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing[1],
  },
  loginSubheading: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    lineHeight: 18,
    marginBottom: Spacing[5],
  },
  forgotMpinButton: {
    alignSelf: 'flex-end',
    marginBottom: Spacing[5],
    paddingVertical: Spacing[1],
  },
  forgotMpinText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semiBold,
  },
  signInButton: {
    marginTop: Spacing[2],
  },
  signUpLinkButton: {
    alignItems: 'center',
    marginTop: Spacing[4],
    paddingVertical: Spacing[1],
  },
  signUpLinkText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
  footerContainer: {
    alignItems: 'center',
    marginTop: Spacing[8],
    gap: Spacing[2],
  },
  footerText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    textAlign: 'center',
  },
  footerLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[3],
  },
  footerLink: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
  footerLinkDivider: {
    fontSize: FontSize.xs,
  },
  languageButton: {
    position: 'absolute',
    right: Spacing[4],
    zIndex: 10,
    padding: Spacing[2.5],
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheetContent: {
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
  },
  sheetTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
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
  },
  selectedOptionItem: {},
  optionText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
  },
  selectedOptionText: {
    fontFamily: FontFamily.bold,
    fontWeight: FontWeight.bold,
  },
});
