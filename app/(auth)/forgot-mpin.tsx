/**
 * AGS Thangamaligai — Screen: Forgot Security MPIN
 *
 * Route: /(auth)/forgot-mpin
 *
 * Multi-step flow to reset the user's login Security MPIN:
 *   1. Enter registered mobile number → trigger OTP
 *   2. Verify OTP (OtpVerifyModal bottom sheet)
 *   3. Enter new 4-digit MPIN
 *   4. Confirm new MPIN → save securely
 *   5. Show success and navigate back to login
 */

import React, { useState, useRef, useCallback, useMemo } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Href } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { FontFamily, FontSize, Spacing } from '@/constants';
import { useTranslation } from '@/utils/i18n';
import { AuthFormHeader } from '@/components/ui/AuthFormHeader';
import { AuthButton } from '@/components/ui/AuthButton';
import { OtpVerifyModal } from '@/components/ui/OtpVerifyModal';
import { MpinDots } from '@/components/ui/MpinDots';
import { NumPad } from '@/components/ui/NumPad';
import { SuccessCard } from '@/components/ui/SuccessCard';
import { saveSecureItem } from '@/utils/storage';

import { useTheme } from '@/hooks/useTheme';

const GOLD      = '#C89B3C';
const GOLD_MUTE = '#E2C396';
const MPIN_LEN  = 4;

type Phase = 'mobile' | 'mpin' | 'confirm' | 'success';

export default function ForgotMpinScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();
  const phoneRef = useRef<TextInput>(null);

  const [phase, setPhase] = useState<Phase>('mobile');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isPhoneFocused, setIsPhoneFocused] = useState(false);

  // OTP Modal
  const [isOtpVisible, setIsOtpVisible] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpResetKey, setOtpResetKey] = useState(0);

  // MPIN
  const [newMpin, setNewMpin] = useState('');
  const [confirmMpin, setConfirmMpin] = useState('');

  const isPhoneValid = phone.length === 10;
  const currentDigit = phase === 'mpin' ? newMpin : confirmMpin;
  const allFilled = phase === 'confirm' && confirmMpin.length === MPIN_LEN;

  // ── Handlers ────────────────────────────────────────────────────────────────

  // Stable ref so useCallback below can always read the latest error value
  // without listing it as a dependency (which would recreate the function and
  // hand a fresh onChangeText to TextInput on every render).
  const errorRef = useRef(error);
  errorRef.current = error;

  const handlePhoneChange = useCallback((val: string) => {
    const cleaned = val.replace(/\D/g, '').slice(0, 10);
    setPhone(cleaned);
    if (errorRef.current) setError('');
  }, []); // stable — never recreated

  const handlePhoneFocus = useCallback(() => setIsPhoneFocused(true), []);
  const handlePhoneBlur  = useCallback(() => setIsPhoneFocused(false), []);

  const handleSendOtp = useCallback(() => {
    if (!isPhoneValid) {
      setError(t('enterValid10Digit'));
      return;
    }
    setError('');
    setLoading(true);
    // TODO: call send-OTP API
    setTimeout(() => {
      setLoading(false);
      setIsOtpVisible(true);
    }, 800);
  }, [isPhoneValid, t]);

  const handleVerifyOtp = (_otp: string) => {
    setOtpLoading(true);
    setOtpError('');
    // TODO: call verify-OTP API
    setTimeout(() => {
      setOtpLoading(false);
      setIsOtpVisible(false);
      router.replace('/(auth)/create-mpin?mode=reset' as Href);
    }, 1000);
  };

  const handleResendOtp = () => {
    setOtpError('');
    setOtpResetKey((k) => k + 1);
  };

  const handleDigit = (digit: string) => {
    if (phase === 'mpin') {
      if (newMpin.length >= MPIN_LEN) return;
      setError('');
      const next = newMpin + digit;
      setNewMpin(next);
      if (next.length === MPIN_LEN) {
        setTimeout(() => setPhase('confirm'), 300);
      }
    } else if (phase === 'confirm') {
      if (confirmMpin.length >= MPIN_LEN) return;
      setError('');
      const next = confirmMpin + digit;
      setConfirmMpin(next);
    }
  };

  const handleBackspace = () => {
    setError('');
    if (phase === 'mpin') {
      setNewMpin((p) => p.slice(0, -1));
    } else if (phase === 'confirm') {
      if (confirmMpin.length === 0) {
        setPhase('mpin');
        setNewMpin('');
      } else {
        setConfirmMpin((p) => p.slice(0, -1));
      }
    }
  };

  const handleReset = () => {
    if (confirmMpin.length < MPIN_LEN) {
      setError(t('pleaseConfirmMpin'));
      return;
    }
    if (newMpin !== confirmMpin) {
      setError(t('mpinMismatchError'));
      setConfirmMpin('');
      setPhase('confirm');
      return;
    }
    setLoading(true);
    setTimeout(async () => {
      try {
        await saveSecureItem('user_mpin', confirmMpin);
        setLoading(false);
        setPhase('success');
      } catch (err) {
        console.error('Failed to reset MPIN:', err);
        setError(t('failedUpdateMpin'));
        setLoading(false);
      }
    }, 1000);
  };

  const handleBack = () => {
    if (phase === 'confirm') { setPhase('mpin'); setConfirmMpin(''); }
    else if (phase === 'mpin') { setPhase('mobile'); setNewMpin(''); }
    else router.back();
  };

  // ── Titles ──────────────────────────────────────────────────────────────────

  const TITLES: Record<string, { title: string; subtitle: string }> = {
    mobile: {
      title: t('forgotMpinTitle'),
      subtitle: t('forgotMpinMobileSubtitle'),
    },
    mpin: {
      title: t('setNewMpinTitle'),
      subtitle: t('setNewMpinSubtitle'),
    },
    confirm: {
      title: t('confirmNewMpinTitle'),
      subtitle: t('confirmNewMpinSubtitle'),
    },
  };

  // ── Success ──────────────────────────────────────────────────────────────────

  if (phase === 'success') {
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: colors.background.app }]}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background.app} />
        <SuccessCard
          title={t('resetSuccessTitle')}
          subtitle={t('resetSuccessMessage')}
          ctaLabel={t('backToLoginBtn')}
          onCta={() => router.replace('/(auth)/login' as Href)}
        />
      </SafeAreaView>
    );
  }

  // ── Mobile phase ─────────────────────────────────────────────────────────────

  if (phase === 'mobile') {
    return (
      <SafeAreaView style={[styles.root, { backgroundColor: colors.background.app }]}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background.app} />

        {/* Back */}
        <TouchableOpacity style={[styles.backBtn, { backgroundColor: colors.background.card }]} onPress={handleBack} activeOpacity={0.7} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={GOLD} />
        </TouchableOpacity>

        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={0}>
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

            {/* Logo */}
            <View style={styles.logoBox}>
              <Image source={require('../../assets/icon.png')} style={styles.logoImage} resizeMode="contain" />
            </View>

            {/* Badge + Title */}
            <AuthFormHeader
              badge={t('securityResetBadge')}
              title={TITLES.mobile.title}
              subtitle={TITLES.mobile.subtitle}
              align="center"
            />

            {/* Mobile input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>{t('mobileNumber').toUpperCase()}</Text>
              <View style={useMemo(() => [
                styles.inputContainer,
                { backgroundColor: colors.background.card, borderColor: colors.border.default },
                isPhoneFocused && styles.inputFocused,
                !!error && styles.inputError,
              ], [isPhoneFocused, error, colors])}>
                <View style={styles.phonePrefixContainer}>
                  <MaterialCommunityIcons name="cellphone" size={20} color="#9CA3AF" style={styles.phoneIcon} />
                  <View style={[styles.divider, { backgroundColor: colors.border.default }]} />
                  <Text style={[styles.prefix, { color: colors.text.primary }]}>+91</Text>
                </View>
                <TextInput
                  ref={phoneRef}
                  style={[
                    styles.textInput,
                    { color: colors.text.primary, letterSpacing: phone ? 1.2 : 0 }
                  ]}
                  placeholder={t('phonePlaceholder')}
                  placeholderTextColor={colors.text.muted}
                  keyboardType="number-pad"
                  maxLength={10}
                  value={phone}
                  onChangeText={handlePhoneChange}
                  onFocus={handlePhoneFocus}
                  onBlur={handlePhoneBlur}
                  autoCorrect={false}
                  autoComplete="tel"
                />
              </View>
              {!!error && <Text style={styles.errorText}>{error}</Text>}
            </View>

            {/* CTA */}
            <AuthButton
              label={t('sendOtp')}
              onPress={handleSendOtp}
              loading={loading}
              disabled={false}
              backgroundColor={isPhoneValid ? GOLD : GOLD_MUTE}
              shadowColor={isPhoneValid ? GOLD : 'transparent'}
              style={styles.btn}
            />

            <Text style={[styles.helpFooter, { color: colors.text.secondary }]}>{t('forgotMpinFooter')}</Text>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* OTP verification sheet — only mounted when visible to prevent
            Android Modal from stealing TextInput keyboard focus */}
        {isOtpVisible && (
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
        )}
      </SafeAreaView>
    );
  }

  // ── MPIN / Confirm phase ─────────────────────────────────────────────────────

  const headerInfo = TITLES[phase];

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background.app }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background.app} />

      {/* Back */}
      <TouchableOpacity style={[styles.backBtn, { backgroundColor: colors.background.card }]} onPress={handleBack} activeOpacity={0.7} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
        <MaterialCommunityIcons name="arrow-left" size={24} color={GOLD} />
      </TouchableOpacity>

      <View style={styles.mpinInner}>
        {/* Lock icon */}
        <View style={[styles.iconBox, isDark && { backgroundColor: 'rgba(200,155,60,0.15)' }]}>
          <MaterialCommunityIcons name="lock-outline" size={36} color={GOLD} />
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: colors.text.primary }]}>{headerInfo.title}</Text>
        <Text style={[styles.subtitle, { color: colors.text.secondary }]}>{headerInfo.subtitle}</Text>

        {/* Dots */}
        <MpinDots length={MPIN_LEN} filled={currentDigit.length} hasError={!!error} />

        {/* Error */}
        {error ? <Text style={styles.errorTextMpin}>{error}</Text> : null}

        {/* Numpad */}
        <View style={styles.padWrapper}>
          <NumPad onPress={handleDigit} onBackspace={handleBackspace} />
        </View>

        {/* CTA */}
        <View style={styles.btnWrapper}>
          <AuthButton
            label={t('resetMpinCta')}
            onPress={handleReset}
            loading={loading}
            disabled={!allFilled}
            backgroundColor={allFilled ? GOLD : 'rgba(200,155,60,0.45)'}
            shadowColor={allFilled ? GOLD : 'transparent'}
          />
        </View>
      </View>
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

  backBtn: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 20,
    left: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F9F9F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Mobile phase ──
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing[6],
    paddingTop: Spacing[12],
    paddingBottom: Spacing[10],
  },
  logoBox: {
    width: 90,
    height: 90,
    marginBottom: Spacing[6],
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: { width: '100%', height: '100%' },
  inputGroup: {
    width: '100%',
    marginTop: Spacing[4],
    marginBottom: Spacing[6],
  },
  inputLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs - 1,
    fontWeight: '600',
    color: '#8E9AA6',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: Spacing[1.5],
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    borderWidth: 1,
    borderColor: '#E5D5C5',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: Spacing[4],
  },
  inputFocused: {
    borderColor: GOLD,
    borderWidth: 1.5,
  },
  inputError: {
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
  divider: {
    width: 1,
    height: 20,
    backgroundColor: '#E5D5C5',
    marginRight: Spacing[3],
  },
  prefix: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginRight: Spacing[3],
  },
  textInput: {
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
  btn: { width: '100%', marginTop: Spacing[5] },
  helpFooter: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: '#888888',
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: Spacing[6],
    marginTop: Spacing[8],
  },

  // ── MPIN phase ──
  mpinInner: {
    flex: 1,
    alignItems: 'center',
    paddingTop: Spacing[14],
    paddingBottom: Spacing[6],
  },
  iconBox: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: '#FBF3E0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[5],
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 4,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 26,
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: Spacing[2],
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: '#888888',
    textAlign: 'center',
    paddingHorizontal: Spacing[8],
    marginBottom: Spacing[5],
  },
  errorTextMpin: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: '#E53935',
    textAlign: 'center',
    marginTop: Spacing[2],
    paddingHorizontal: Spacing[6],
  },
  padWrapper: {
    width: '100%',
    flex: 1,
    justifyContent: 'center',
    marginTop: Spacing[4],
  },
  btnWrapper: {
    width: '100%',
    paddingHorizontal: Spacing[6],
    marginTop: Spacing[4],
  },
});
