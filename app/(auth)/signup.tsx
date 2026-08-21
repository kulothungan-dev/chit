/**
 * AGS Thangamaligai — Screen: Sign Up
 *
 * Route: /(auth)/signup
 *
 * Clean white form screen for new user registration.
 * Collects mobile number and sends OTP.
 *
 * Components used:
 *   <AuthFormHeader />  — badge + title + subtitle
 *   Custom Mobile input — flag+91 input with gold focus border
 *   <AuthButton />      — gold CTA button
 */

import React, { useRef, useState } from 'react';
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
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, Href } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { FontFamily, FontSize, Spacing, Radius } from '@/constants';
import { useUIStore } from '@/stores/uiStore';
import { useTranslation } from '@/utils/i18n';
import { AuthFormHeader } from '@/components/ui/AuthFormHeader';
import { AuthButton } from '@/components/ui/AuthButton';
import { OtpVerifyModal } from '@/components/ui/OtpVerifyModal';

import { useAuthStore } from '@/stores/authStore';

import { useTheme } from '@/hooks/useTheme';
import { useAppSafeArea } from '@/hooks/useAppSafeArea';

const GOLD      = '#C89B3C';
const GOLD_MUTE = '#E2C396'; // soft beige/gold matching mockup inactive state

export default function SignupScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const phoneRef = useRef<TextInput>(null);

  const { colors, isDark } = useTheme();
  const { scrollBottom } = useAppSafeArea();
  const { t, language } = useTranslation();
  const setLanguage = useUIStore((state) => state.setLanguage);
  const [isLanguageModalVisible, setIsLanguageModalVisible] = useState(false);

  const [phone, setPhone]     = useState('');
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [isPhoneFocused, setIsPhoneFocused] = useState(false);

  // OTP Modal states
  const [isOtpVisible, setIsOtpVisible] = useState(false);
  const [otpError, setOtpError]         = useState('');
  const [otpLoading, setOtpLoading]     = useState(false);
  const [otpResetKey, setOtpResetKey]   = useState(0);

  const isValid = phone.length === 10;

  const handleSendOtp = async () => {
    if (!isValid) {
      setError(t('enterValid10Digit'));
      return;
    }
    setError('');
    setLoading(true);
    // TODO: call OTP API
    setTimeout(() => {
      setLoading(false);
      setIsOtpVisible(true);
    }, 800);
  };

  const handleVerifyOtp = async (otpCode: string) => {
    setOtpLoading(true);
    setOtpError('');
    // TODO: verify OTP via API
    setTimeout(() => {
      if (otpCode === '000000') {
        setOtpError('Invalid OTP code. Please try again.');
        setOtpLoading(false);
      } else {
        setOtpLoading(false);
        setIsOtpVisible(false);
        useAuthStore.getState().updateUser({ phone });
        router.push('/(auth)/personal-details' as Href);
      }
    }, 1200);
  };

  const handleResendOtp = () => {
    setOtpError('');
    setOtpResetKey((k) => k + 1);
    // TODO: call resend OTP API
  };

  const handleChange = (val: string) => {
    const cleaned = val.replace(/\D/g, '').slice(0, 10);
    setPhone(cleaned);
    if (error) setError('');
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background.app }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background.app} />

      {/* Settings / Language Button */}
      <TouchableOpacity
        style={[styles.settingsBtn, { backgroundColor: isDark ? '#262626' : '#F3F4F6' }]}
        onPress={() => setIsLanguageModalVisible(true)}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons name="cog-outline" size={22} color={isDark ? '#D1D5DB' : '#9CA3AF'} />
      </TouchableOpacity>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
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
            badge={t('getStarted')}
            title={t('createYourAccount')}
            subtitle={t('enterMobileOtpDesc')}
            align="center"
          />

          {/* ── Phone input ── */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{t('mobileNumber').toUpperCase()}</Text>
            <View style={[
              styles.customInputContainer,
              { backgroundColor: colors.background.card, borderColor: colors.border.default },
              isPhoneFocused && styles.customInputFocused,
              !!error && styles.customInputError
            ]}>
              <View style={styles.phonePrefixContainer}>
                <MaterialCommunityIcons
                  name="cellphone"
                  size={20}
                  color="#9CA3AF"
                  style={styles.phoneIcon}
                />
                <View style={[styles.dividerLine, { backgroundColor: colors.border.default }]} />
                <Text style={[styles.prefixCode, { color: colors.text.primary }]}>+91</Text>
              </View>
              <TextInput
                ref={phoneRef}
                style={[
                  styles.customTextInput,
                  { color: colors.text.primary, letterSpacing: phone ? 1.2 : 0 }
                ]}
                placeholder={t('phonePlaceholder')}
                placeholderTextColor={colors.text.muted}
                keyboardType="number-pad"
                maxLength={10}
                value={phone}
                onChangeText={handleChange}
                onFocus={() => setIsPhoneFocused(true)}
                onBlur={() => setIsPhoneFocused(false)}
                autoCorrect={false}
                autoComplete="tel"
              />
            </View>
            {!!error && <Text style={styles.errorText}>{error}</Text>}
          </View>

          {/* ── Helper text (always visible when no error) ── */}
          {!error && (
            <Text style={[styles.helperText, { color: colors.text.secondary }]}>
              {t('enterValid10Digit')}
            </Text>
          )}

          {/* ── Send OTP button ── */}
          <AuthButton
            label={t('sendOtp')}
            onPress={handleSendOtp}
            loading={loading}
            disabled={false}
            backgroundColor={isValid ? GOLD : GOLD_MUTE}
            shadowColor="transparent"
            style={styles.btn}
          />

          {/* ── Login link ── */}
          <View style={styles.loginRow}>
            <Text style={[styles.loginText, { color: colors.text.secondary }]}>{t('alreadyHaveAccount')} </Text>
            <TouchableOpacity
              onPress={() => router.replace('/(auth)/login')}
              activeOpacity={0.7}
            >
              <Text style={styles.loginLink}>{t('signIn')}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <OtpVerifyModal
        visible={isOtpVisible}
        onClose={() => setIsOtpVisible(false)}
        maskedPhone={`XXXXXX${phone.slice(6)}`}
        onVerify={handleVerifyOtp}
        onResend={handleResendOtp}
        loading={otpLoading}
        error={otpError}
        resetKey={otpResetKey}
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
                            { color: colors.text.secondary },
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
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing[6],
    paddingTop: Spacing[8],
    paddingBottom: Spacing[8],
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
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: '#E53935',
    marginTop: Spacing[1],
    paddingLeft: Spacing[1],
  },

  // Helper text
  helperText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: '#AAAAAA',
    marginTop: Spacing[2],
    marginBottom: Spacing[1],
    paddingLeft: Spacing[1],
  },

  // Button spacing
  btn: {
    marginTop: Spacing[5],
  },

  // Login link row
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing[5],
  },
  loginText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: '#888888',
  },
  loginLink: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    color: GOLD,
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
