/**
 * AGS Thangamaligai — Screen: Login
 *
 * Route: /(auth)/login
 *
 * Returning user login via mobile number + 4-digit MPIN.
 *
 * Components used:
 *   <AuthFormHeader />  — "WELCOME BACK" badge + title
 *   Custom Mobile input — flag + +91 prefix
 *   Custom MPIN input   — secure 4-digit MPIN field with visibility toggle
 *   <AuthButton />      — gold "Login" CTA
 */

import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Image,
  Modal,
  FlatList,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, Href } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { FontFamily, FontSize, Spacing, Radius } from '@/constants';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';
import { useAppSafeArea } from '@/hooks/useAppSafeArea';
import { AuthFormHeader } from '@/components/ui/AuthFormHeader';
import { AuthButton } from '@/components/ui/AuthButton';
import { AppKeyboardAvoidingView } from '@/components/ui/AppKeyboardAvoidingView';
import { getSecureItem } from '@/utils/storage';

const GOLD      = '#C89B3C';
const GOLD_MUTE = '#E2C396';

export default function LoginScreen() {
  const router      = useRouter();
  const insets      = useSafeAreaInsets();
  const storeLogin  = useAuthStore((s) => s.login);
  const mpinRef     = useRef<TextInput>(null);
  const { colors, isDark, toggleThemeMode, themeMode } = useTheme();
  const { scrollBottom } = useAppSafeArea();

  const { t, language } = useTranslation();
  const setLanguage = useUIStore((state) => state.setLanguage);
  const [isLanguageModalVisible, setIsLanguageModalVisible] = useState(false);

  const [phone, setPhone]   = useState('');
  const [mpin, setMpin]     = useState('');
  const [errors, setErrors] = useState<{ phone?: string; mpin?: string }>({});
  const [loading, setLoading] = useState(false);

  const [isMpinVisible, setIsMpinVisible] = useState(false);
  const [isPhoneFocused, setIsPhoneFocused] = useState(false);
  const [isMpinFocused, setIsMpinFocused] = useState(false);

  const [storedMpin, setStoredMpin] = useState<string | null>(null);

  useEffect(() => {
    const loadMpin = async () => {
      const pin = await getSecureItem('user_mpin');
      setStoredMpin(pin);
    };
    loadMpin();
  }, []);

  const isReady = phone.length === 10 && mpin.length === 4;

  const handlePhoneChange = (val: string) => {
    const cleaned = val.replace(/\D/g, '').slice(0, 10);
    setPhone(cleaned);
    if (errors.phone) setErrors((e) => ({ ...e, phone: '' }));
    if (cleaned.length === 10) mpinRef.current?.focus();
  };

  const validate = () => {
    const e: typeof errors = {};
    if (phone.length !== 10) e.phone = t('errorPhoneInvalid');
    if (mpin.length !== 4)   e.mpin  = t('errorMpinRequired');
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = () => {
    if (!validate()) {
      return;
    }
    setLoading(true);

    const targetPin = storedMpin || '1234';
    if (mpin !== targetPin) {
      setErrors((e) => ({ ...e, mpin: 'Incorrect MPIN. Please try again.' }));
      setLoading(false);
      return;
    }

    // TODO: authenticate via API — replace stub token with real JWT
    setTimeout(() => {
      storeLogin('stub-token', {
        id: '1',
        name: 'User',
        phone,
        email: '',
        preferredLanguage: useUIStore.getState().language,
      });
      setLoading(false);
      router.replace('/(app)/(tabs)' as Href);
    }, 1000);
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background.app }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />

      {/* Settings / Language Button */}
      <TouchableOpacity
        style={[styles.settingsBtn, { backgroundColor: isDark ? '#262626' : '#F3F4F6' }]}
        onPress={() => setIsLanguageModalVisible(true)}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons name="cog-outline" size={22} color={isDark ? '#D1D5DB' : '#9CA3AF'} />
      </TouchableOpacity>

      <AppKeyboardAvoidingView style={styles.flex}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: scrollBottom },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Brand logo ── */}
          <View style={[styles.iconBox, { backgroundColor: colors.background.card }]}>
            <Image
              source={require('../../assets/icon.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>

          {/* ── Header ── */}
          <AuthFormHeader
            badge={t('welcomeBack')}
            title={t('loginToAgs')}
            align="center"
          />

          {/* ── Mobile number ── */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('mobileNumber').toUpperCase()}</Text>
            <View style={[
              styles.customInputContainer,
              { backgroundColor: colors.background.card, borderColor: colors.border.default },
              isPhoneFocused && styles.customInputFocused,
              !!errors.phone && styles.customInputError
            ]}>
              <View style={styles.phonePrefixContainer}>
                <MaterialCommunityIcons
                  name="cellphone"
                  size={20}
                  color={isDark ? '#9CA3AF' : '#9CA3AF'}
                  style={styles.phoneIcon}
                />
                <View style={[styles.dividerLine, { backgroundColor: colors.border.default }]} />
                <Text style={[styles.prefixCode, { color: colors.text.primary }]}>+91</Text>
              </View>
              <TextInput
                style={[
                  styles.customTextInput,
                  { color: colors.text.primary, letterSpacing: phone ? 1.2 : 0 }
                ]}
                placeholder={t('phonePlaceholder')}
                placeholderTextColor={colors.text.muted}
                keyboardType="number-pad"
                maxLength={10}
                value={phone}
                onChangeText={handlePhoneChange}
                onFocus={() => setIsPhoneFocused(true)}
                onBlur={() => setIsPhoneFocused(false)}
                autoCorrect={false}
                autoComplete="tel"
              />
            </View>
            {!!errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
          </View>

          {/* ── 4-digit MPIN ── */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('securityMpin').toUpperCase()}</Text>
            <View style={[
              styles.customInputContainer,
              { backgroundColor: colors.background.card, borderColor: colors.border.default },
              isMpinFocused && styles.customInputFocused,
              !!errors.mpin && styles.customInputError
            ]}>
              <MaterialCommunityIcons
                name="lock-outline"
                size={20}
                color="#9CA3AF"
                style={styles.inputLeftIcon}
              />
              <View style={{ flex: 1, height: '100%', justifyContent: 'center', position: 'relative' }}>
                <Text
                  style={[
                    styles.customTextInput,
                    {
                      color: mpin ? colors.text.primary : colors.text.muted,
                      textAlignVertical: 'center',
                      lineHeight: 56,
                    }
                  ]}
                  pointerEvents="none"
                >
                  {mpin
                    ? (!isMpinVisible ? '\u2022'.repeat(mpin.length) : mpin)
                    : t('mpinPlaceholder')}
                </Text>
                <TextInput
                  ref={mpinRef}
                  style={[
                    styles.customTextInput,
                    {
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      opacity: 0,
                    }
                  ]}
                  placeholder=""
                  placeholderTextColor="transparent"
                  keyboardType="number-pad"
                  maxLength={4}
                  secureTextEntry={false}
                  value={mpin}
                  onChangeText={(v) => {
                    setMpin(v.replace(/\D/g, '').slice(0, 4));
                    if (errors.mpin) setErrors((e) => ({ ...e, mpin: '' }));
                  }}
                  onFocus={() => setIsMpinFocused(true)}
                  onBlur={() => setIsMpinFocused(false)}
                  autoCorrect={false}
                />
              </View>
              <TouchableOpacity
                onPress={() => setIsMpinVisible(!isMpinVisible)}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons
                  name={isMpinVisible ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="#9CA3AF"
                />
              </TouchableOpacity>
            </View>
            {!!errors.mpin && <Text style={styles.errorText}>{errors.mpin}</Text>}

            {/* Forgot MPIN link — right-aligned */}
            <TouchableOpacity
              style={styles.forgotBtn}
              onPress={() => {
                Keyboard.dismiss();
                router.push('/(auth)/forgot-mpin' as Href);
              }}
              activeOpacity={0.7}
            >
              <Text style={styles.forgotText}>{t('forgotMpinLink')}</Text>
            </TouchableOpacity>
          </View>

          {/* ── Login button ── */}
          <AuthButton
            label={t('loginCta')}
            onPress={handleLogin}
            loading={loading}
            disabled={false}
            backgroundColor={isReady ? GOLD : GOLD_MUTE}
            shadowColor="transparent"
            style={styles.loginBtn}
          />

          {/* ── Signup link ── */}
          <View style={styles.signupRow}>
            <Text style={[styles.signupText, { color: colors.text.secondary }]}>{t('dontHaveAccount')} </Text>
            <TouchableOpacity
              onPress={() => router.replace('/(auth)/signup' as Href)}
              activeOpacity={0.7}
            >
              <Text style={styles.signupLink}>{t('signUpBtn')}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </AppKeyboardAvoidingView>

      {/* ── Settings & Language Modal ── */}
      <Modal
        visible={isLanguageModalVisible}
        transparent
        statusBarTranslucent
        hardwareAccelerated
        animationType="slide"
        onRequestClose={() => setIsLanguageModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsLanguageModalVisible(false)}>
          <View style={styles.backdrop}>
            <TouchableWithoutFeedback>
              <View style={[styles.sheetContent, { backgroundColor: colors.background.card }]}>
                {/* Header */}
                <View style={[styles.sheetHeader, { borderBottomColor: colors.border.muted }]}>
                  <Text style={[styles.sheetTitle, { color: colors.text.primary }]}>{t('selectLanguage')}</Text>
                  <TouchableOpacity
                    onPress={() => setIsLanguageModalVisible(false)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <MaterialCommunityIcons name="close" size={22} color={colors.text.secondary} />
                  </TouchableOpacity>
                </View>

                {/* Theme Mode Toggle Row */}
                <TouchableOpacity
                  style={[
                    styles.optionItem,
                    { borderBottomColor: colors.border.muted }
                  ]}
                  onPress={toggleThemeMode}
                  activeOpacity={0.7}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <MaterialCommunityIcons
                      name={isDark ? 'weather-night' : 'white-balance-sunny'}
                      size={22}
                      color={GOLD}
                    />
                    <Text style={[styles.optionText, { color: colors.text.primary, fontFamily: FontFamily.medium }]}>
                      {isDark ? 'Dark Mode' : 'Light Mode'}
                    </Text>
                  </View>
                  <MaterialCommunityIcons
                    name={isDark ? 'toggle-switch' : 'toggle-switch-off-outline'}
                    size={32}
                    color={isDark ? GOLD : colors.text.muted}
                  />
                </TouchableOpacity>

                {/* Options List */}
                <FlatList
                  data={[
                    { label: 'English', value: 'English' },
                    { label: 'Tamil (தமிழ்)', value: 'Tamil' },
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
                          isSelected && styles.selectedOptionItem,
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            { color: colors.text.primary },
                            isSelected && styles.selectedOptionText,
                          ]}
                        >
                          {item.label}
                        </Text>
                        {isSelected && (
                          <MaterialCommunityIcons
                            name="check"
                            size={20}
                            color={GOLD}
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

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  flex: { flex: 1 },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing[6],
    paddingTop: Spacing[8],
    paddingBottom: Spacing[10],
    alignItems: 'center',
  },

  // Settings Button
  settingsBtn: {
    position: 'absolute',
    top: Spacing[8] + 20, // Align vertically with center of the brand logo
    right: Spacing[6],
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },

  // Brand logo — white container with gold border
  iconBox: {
    width: 80,
    height: 80,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[6],
    shadowColor: '#9B7520',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
    alignSelf: 'center',
  },
  logoImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },

  // Custom Input Styles matching mockup
  inputGroup: {
    width: '100%',
    marginBottom: Spacing[4],
  },
  inputLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs - 1, // 11px
    fontWeight: '600',
    color: '#8E9AA6',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: Spacing[1.5],
  },
  customInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    borderWidth: 1,
    borderColor: '#E5D5C5', // warm beige border matching mockup
    borderRadius: 14, // rounded corners matching mockup
    backgroundColor: '#FFFFFF',
    paddingHorizontal: Spacing[4],
  },
  customInputFocused: {
    borderColor: GOLD,
    borderWidth: 1.5,
  },
  customInputError: {
    borderColor: '#E53935',
    borderWidth: 1.5,
  },
  phonePrefixContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  phoneIcon: {
    marginRight: Spacing[2],
  },
  dividerLine: {
    width: 1,
    height: 20,
    backgroundColor: '#E5D5C5',
    marginRight: Spacing[3],
  },
  prefixCode: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginRight: Spacing[3],
  },
  customTextInput: {
    flex: 1,
    height: '100%',
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    color: '#1A1A1A',
  },
  inputLeftIcon: {
    marginRight: Spacing[3],
  },
  inputRightIconBtn: {
    padding: Spacing[1],
  },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: '#E53935',
    marginTop: Spacing[1],
    paddingLeft: Spacing[1],
  },

  // Forgot MPIN button and text
  forgotBtn: {
    alignSelf: 'flex-end',
    marginTop: Spacing[2.5],
    marginBottom: Spacing[5],
  },
  forgotText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    color: GOLD,
    fontWeight: 'bold',
  },

  // Login button
  loginBtn: {
    width: '100%',
  },

  // Signup link row
  signupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing[5],
  },
  signupText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: '#8E9AA6',
  },
  signupLink: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    color: GOLD,
    fontWeight: 'bold',
  },

  // Modal / Language Sheet Styles
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheetContent: {
    backgroundColor: '#FFFFFF',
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
    borderBottomColor: '#E5E7EB',
  },
  sheetTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  listContent: {
    paddingVertical: Spacing[2],
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing[4],
    paddingHorizontal: Spacing[5],
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  selectedOptionItem: {
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
  },
  optionText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    color: '#4B5563',
  },
  selectedOptionText: {
    fontFamily: FontFamily.bold,
    fontWeight: 'bold',
    color: GOLD,
  },
});
