/**
 * AGS Thangamaligai — Screen: Sign Up
 *
 * Route: /(auth)/signup
 * Premium registration form that collects user details and updates the Zustand authStore.
 */

import React, { useState } from 'react';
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
import { useRouter } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { Input, PrimaryButton, Card } from '@/components/ui';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';
import { useUIStore } from '@/stores/uiStore';
import { Colors, FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function SignUpScreen() {
  const router = useRouter();
  const { login } = useAuthStore();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { t, language } = useTranslation();
  const setLanguage = useUIStore((state) => state.setLanguage);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [mpin, setMpin] = useState('');
  const [confirmMpin, setConfirmMpin] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isLanguageModalVisible, setIsLanguageModalVisible] = useState(false);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    const cleanName = name.trim();
    if (!cleanName) {
      newErrors.name = 'Full Name is required';
    } else if (cleanName.length < 3) {
      newErrors.name = 'Name must be at least 3 characters';
    }

    const cleanPhone = phone.trim();
    if (!cleanPhone) {
      newErrors.phone = 'Mobile number is required';
    } else if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      newErrors.phone = 'Enter a valid 10-digit mobile number';
    }

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      newErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      newErrors.email = 'Enter a valid email address';
    }

    const cleanMpin = mpin.trim();
    if (!cleanMpin) {
      newErrors.mpin = 'Security MPIN is required';
    } else if (cleanMpin.length !== 4 || isNaN(Number(cleanMpin))) {
      newErrors.mpin = 'MPIN must be a 4-digit number';
    }

    const cleanConfirm = confirmMpin.trim();
    if (!cleanConfirm) {
      newErrors.confirmMpin = 'Please confirm your MPIN';
    } else if (cleanConfirm !== cleanMpin) {
      newErrors.confirmMpin = 'Security MPINs do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignUp = () => {
    if (!validate()) return;

    setIsLoading(true);

    // Simulate API registration latency
    setTimeout(() => {
      setIsLoading(false);

      // Successfully sign in user directly with their newly registered profile
      login('mock-jwt-token-xyz', {
        id: `user-${Date.now()}`,
        name: name.trim(),
        phone: `+91 ${phone.trim()}`,
        email: email.trim().toLowerCase(),
        city: '',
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

          {/* Registration Form Card */}
          <Card variant="default" style={StyleSheet.flatten([styles.card, { borderColor: colors.border.muted }])}>
            <Text style={[styles.signUpHeading, { color: colors.text.primary }]}>{t('signUp')}</Text>
            <Text style={[styles.signUpSubheading, { color: colors.text.secondary }]}>
              {t('signUpSubtitle')}
            </Text>

            {/* Name Input */}
            <Input
              label={t('fullName')}
              placeholder={t('namePlaceholder')}
              value={name}
              onChangeText={(txt) => {
                setName(txt);
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: '' }));
                }
              }}
              error={errors.name}
              autoCapitalize="words"
              leftIcon="person-outline"
              leftIconLibrary="MI"
              required
            />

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

            {/* Email Input */}
            <Input
              label={t('emailAddress')}
              placeholder={t('emailPlaceholder')}
              value={email}
              onChangeText={(txt) => {
                setEmail(txt);
                if (errors.email) {
                  setErrors((prev) => ({ ...prev, email: '' }));
                }
              }}
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon="mail-outline"
              leftIconLibrary="MI"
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

            {/* MPIN Input */}
            <Input
              label={t('securityMpin')}
              placeholder={t('setMpinPlaceholder')}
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

            {/* Confirm MPIN Input */}
            <Input
              label={t('confirmSecurityMpin')}
              placeholder={t('reenterMpinPlaceholder')}
              value={confirmMpin}
              onChangeText={(txt) => {
                const numeric = txt.replace(/[^0-9]/g, '');
                setConfirmMpin(numeric.slice(0, 4));
                if (errors.confirmMpin) {
                  setErrors((prev) => ({ ...prev, confirmMpin: '' }));
                }
              }}
              error={errors.confirmMpin}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              leftIcon="lock-outline"
              leftIconLibrary="MI"
              required
            />

            {/* Create Account Button */}
            <PrimaryButton
              label={t('signUp')}
              onPress={handleSignUp}
              loading={isLoading}
              fullWidth
              style={styles.signUpButton}
            />

            {/* Back to Login Link */}
            <TouchableOpacity
              onPress={() => {
                router.replace('/(auth)/login');
              }}
              style={styles.signInLinkButton}
              activeOpacity={0.7}
            >
              <Text style={[styles.signInLinkText, { color: colors.text.secondary }]}>
                {t('alreadyHaveAccount')}{' '}
                <Text style={{ color: colors.brand.primary, fontFamily: FontFamily.bold, fontWeight: FontWeight.bold }}>
                  {t('signIn')}
                </Text>
              </Text>
            </TouchableOpacity>
          </Card>

          {/* Bottom Footer Info */}
          <View style={styles.footerContainer}>
            <Text style={[styles.footerText, { color: colors.text.muted }]}>
              {t('registerAgreement')}{' '}
              <Text 
                style={{ color: colors.brand.primary, fontFamily: FontFamily.medium, fontWeight: FontWeight.medium }}
                onPress={() => router.push('/static/terms' as any)}
              >
                {t('termsConditions')}
              </Text>
              {' '}{t('andWord')}{' '}
              <Text 
                style={{ color: colors.brand.primary, fontFamily: FontFamily.medium, fontWeight: FontWeight.medium }}
                onPress={() => router.push('/static/privacy' as any)}
              >
                {t('privacyPolicy')}
              </Text>
              .
            </Text>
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
    paddingTop: Spacing[4],
    paddingBottom: Spacing[8],
    justifyContent: 'center',
  },
  headerContainer: {
    alignItems: 'center',
    marginTop: Spacing[2],
    marginBottom: Spacing[4],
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
  signUpHeading: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing[1],
  },
  signUpSubheading: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    lineHeight: 18,
    marginBottom: Spacing[5],
  },
  signUpButton: {
    marginTop: Spacing[4],
  },
  signInLinkButton: {
    alignItems: 'center',
    marginTop: Spacing[4],
    paddingVertical: Spacing[1],
  },
  signInLinkText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
  footerContainer: {
    alignItems: 'center',
    marginTop: Spacing[6],
  },
  footerText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    textAlign: 'center',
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
