/**
 * AGS Thangamaligai — Screen: Forgot Security MPIN
 *
 * Route: /(auth)/forgot-mpin
 *
 * Allows users to reset their 4-digit login Security MPIN:
 *   1. Enter registered mobile number and verify via OTP.
 *   2. Enter new 4-digit MPIN.
 *   3. Confirm the new MPIN.
 *   4. Show success page and navigate to login.
 */

import React, { useState, useRef } from 'react';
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

import { FontFamily, FontSize, Spacing, Radius } from '@/constants';
import { useTranslation } from '@/utils/i18n';
import { AuthFormHeader } from '@/components/ui/AuthFormHeader';
import { AuthButton } from '@/components/ui/AuthButton';
import { OtpVerifyModal } from '@/components/ui/OtpVerifyModal';
import { MpinDots } from '@/components/ui/MpinDots';
import { NumPad } from '@/components/ui/NumPad';
import { SuccessCard } from '@/components/ui/SuccessCard';
import { saveSecureItem } from '@/utils/storage';

const GOLD      = '#C89B3C';
const GOLD_MUTE = '#E2C396';
const MPIN_LEN  = 4;

type Phase = 'mobile' | 'mpin' | 'confirm' | 'success';

export default function ForgotMpinScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const phoneRef = useRef<TextInput>(null);

  const [phase, setPhase] = useState<Phase>('mobile');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isPhoneFocused, setIsPhoneFocused] = useState(false);

  // OTP Modal states
  const [isOtpVisible, setIsOtpVisible] = useState(false);
  const [otpError, setOtpError]         = useState('');
  const [otpLoading, setOtpLoading]     = useState(false);
  const [otpResetKey, setOtpResetKey]   = useState(0);

  // MPIN states
  const [newMpin, setNewMpin]         = useState('');
  const [confirmMpin, setConfirmMpin] = useState('');

  const isPhoneValid = phone.length === 10;

  const currentMpinDigit = phase === 'mpin' ? newMpin : confirmMpin;

  const handlePhoneChange = (val: string) => {
    setPhone(val);
    if (error) setError('');
  };

  const handleSendOtp = async () => {
    if (!isPhoneValid) {
      setError(t('enterValid10Digit'));
      return;
    }
    setError('');
    setLoading(true);
    // Simulate sending OTP API
    setTimeout(() => {
      setLoading(false);
      setIsOtpVisible(true);
    }, 800);
  };

  const handleVerifyOtp = async (otpCode: string) => {
    setOtpLoading(true);
    setOtpError('');
    // Simulate verifying OTP API
    setTimeout(() => {
      if (otpCode === '000000') {
        setOtpError('Invalid OTP code. Please try again.');
        setOtpLoading(false);
      } else {
        setOtpLoading(false);
        setIsOtpVisible(false);
        setPhase('mpin');
      }
    }, 1200);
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
      } else {
        setConfirmMpin((p) => p.slice(0, -1));
      }
    }
  };

  const handleResetMpin = async () => {
    if (confirmMpin.length < MPIN_LEN) {
      setError('Please confirm your 4-digit MPIN.');
      return;
    }
    if (newMpin !== confirmMpin) {
      setError('MPINs do not match. Please try again.');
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
        setError('Failed to update MPIN. Please try again.');
        setLoading(false);
      }
    }, 1000);
  };

  const allFilled = phase === 'confirm' && confirmMpin.length === MPIN_LEN;

  // Header Title & Subtitle based on phase
  const getHeaderInfo = () => {
    switch (phase) {
      case 'mobile':
        return {
          title: t('forgotMpinTitle'),
          subtitle: 'Enter your registered mobile number to receive a verification OTP.',
        };
      case 'mpin':
        return {
          title: 'Set New MPIN',
          subtitle: 'Create a new 4-digit MPIN for quick, secure login.',
        };
      case 'confirm':
        return {
          title: 'Confirm New MPIN',
          subtitle: 'Enter the new MPIN again to confirm.',
        };
      default:
        return { title: '', subtitle: '' };
    }
  };

  const headerInfo = getHeaderInfo();

  if (phase === 'success') {
    return (
      <SafeAreaView style={styles.root}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <SuccessCard
          title={t('resetSuccessTitle')}
          subtitle={t('resetSuccessMessage')}
          ctaLabel="Back to Login"
          onCta={() => router.replace('/(auth)/login' as Href)}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Back button */}
      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => {
          if (phase === 'confirm') {
            setPhase('mpin');
          } else if (phase === 'mpin') {
            setPhase('mobile');
          } else {
            router.back();
          }
        }}
        activeOpacity={0.7}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <MaterialCommunityIcons name="arrow-left" size={24} color="#C89B3C" />
      </TouchableOpacity>

      {phase === 'mobile' ? (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={0}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Logo */}
            <View style={styles.logoBox}>
              <Image
                source={require('../../assets/icon.png')}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>

            {/* Header */}
            <AuthFormHeader
              badge="SECURITY RESET"
              title={headerInfo.title}
              subtitle={headerInfo.subtitle}
              align="center"
            />

            {/* Mobile Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>{t('mobileNumber').toUpperCase()}</Text>
              <View style={[styles.customInputContainer, isPhoneFocused && styles.customInputFocused, !!error && styles.customInputError]}>
                <View style={styles.phonePrefixContainer}>
                  <MaterialCommunityIcons name="cellphone" size={20} color="#9CA3AF" style={styles.phoneIcon} />
                  <View style={styles.dividerLine} />
                  <Text style={styles.prefixCode}>+91</Text>
                </View>
                <TextInput
                  ref={phoneRef}
                  style={styles.customTextInput}
                  placeholder={t('phonePlaceholder')}
                  placeholderTextColor="#C4C4C4"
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
              {!!error && <Text style={styles.errorText}>{error}</Text>}
            </View>

            {/* Send OTP button */}
            <AuthButton
              label={t('sendOtp')}
              onPress={handleSendOtp}
              loading={loading}
              disabled={false}
              backgroundColor={isPhoneValid ? GOLD : GOLD_MUTE}
              shadowColor="transparent"
              style={styles.btn}
            />

            {/* Help footer */}
            <Text style={styles.helpFooter}>
              {t('forgotMpinFooter')}
            </Text>
          </ScrollView>
        </KeyboardAvoidingView>
      ) : (
        <View style={styles.inner}>
          {/* Lock icon */}
          <View style={styles.iconBox}>
            <MaterialCommunityIcons name="lock-outline" size={36} color={GOLD} />
          </View>

          {/* Title */}
          <Text style={styles.title}>{headerInfo.title}</Text>

          {/* Subtitle */}
          <Text style={styles.subtitle}>{headerInfo.subtitle}</Text>

          {/* MPIN Dots */}
          <MpinDots
            length={MPIN_LEN}
            filled={currentMpinDigit.length}
            hasError={!!error}
          />

          {/* Error */}
          {error ? <Text style={styles.errorTextMpin}>{error}</Text> : null}

          {/* Keypad */}
          <View style={styles.padWrapper}>
            <NumPad
              onPress={handleDigit}
              onBackspace={handleBackspace}
            />
          </View>

          {/* Action button */}
          <View style={styles.btnWrapper}>
            <AuthButton
              label="Reset MPIN"
              onPress={handleResetMpin}
              loading={loading}
              disabled={!allFilled && phase === 'confirm'}
              backgroundColor={allFilled || phase === 'mpin' ? GOLD : 'rgba(200,155,60,0.45)'}
              shadowColor={GOLD}
            />
          </View>
        </View>
      )}

      {/* OTP verification */}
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
    </SafeAreaView>
  );
}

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
    paddingBottom: Spacing[10],
    alignItems: 'center',
  },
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
  logoBox: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing[8],
    marginBottom: Spacing[6],
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  inputGroup: {
    width: '100%',
    marginBottom: Spacing[6],
    marginTop: Spacing[4],
  },
  inputLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: '#888888',
    marginBottom: Spacing[2],
  },
  customInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#F0E6D2',
    borderRadius: Radius.md,
    backgroundColor: '#FDFDFD',
    height: 52,
    paddingHorizontal: Spacing[4],
  },
  customInputFocused: {
    borderColor: GOLD,
    backgroundColor: '#FFFFFF',
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  customInputError: {
    borderColor: '#E53935',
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
    backgroundColor: '#E0E0E0',
    marginRight: Spacing[2],
  },
  prefixCode: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: '#1A1A1A',
    marginRight: Spacing[2],
  },
  customTextInput: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: '#1A1A1A',
    height: '100%',
    padding: 0,
  },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: '#E53935',
    marginTop: Spacing[2],
  },
  btn: {
    width: '100%',
    marginTop: Spacing[4],
    marginBottom: Spacing[6],
  },
  helpFooter: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: '#888888',
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: Spacing[6],
    marginTop: Spacing[8],
  },

  // MPIN phase styles
  inner: {
    flex: 1,
    alignItems: 'center',
    paddingTop: Spacing[12],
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
    lineHeight: 34,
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
    marginTop: Spacing[6],
    flex: 1,
    justifyContent: 'center',
  },
  btnWrapper: {
    width: '100%',
    paddingHorizontal: Spacing[6],
    marginTop: Spacing[4],
  },
});
