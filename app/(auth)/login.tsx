/**
 * AGS Thangamaligai — Screen: Login (Mobile Number Entry)
 *
 * Route: /(auth)/login
 *
 * First screen after onboarding. User enters their registered
 * 10-digit mobile number → taps "Request OTP" → OTP modal appears
 * → after verification → navigates to /(auth)/mpin-login
 */

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { StatusBar } from 'react-native';

import { AuthLayoutWrapper } from '@/components/ui/AuthLayoutWrapper';
import { PhoneInputField } from '@/components/ui/PhoneInputField';
import { AuthButton } from '@/components/ui/AuthButton';
import { OtpVerifyModal } from '@/components/ui/OtpVerifyModal';
import { FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';
import { AuthTheme } from '@/constants/authTheme';

const BRAND_RED  = AuthTheme.red;
const BRAND_GOLD = AuthTheme.gold;

export default function LoginScreen() {
  const router = useRouter();

  // ── State ────────────────────────────────────────────────────────────────────

  const [phone, setPhone]               = useState('');
  const [phoneError, setPhoneError]     = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);

  // OTP modal state
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [maskedPhone, setMaskedPhone]         = useState('');
  const [isVerifyingOtp, setIsVerifyingOtp]   = useState(false);
  const [otpError, setOtpError]               = useState('');
  const [resetKey, setResetKey]               = useState(0);

  // ── Validation ───────────────────────────────────────────────────────────────

  const validatePhone = (): boolean => {
    if (!phone || phone.trim().length === 0) {
      setPhoneError('Please enter your mobile number');
      return false;
    }
    if (phone.length !== 10) {
      setPhoneError('Enter a valid 10-digit mobile number');
      return false;
    }
    setPhoneError('');
    return true;
  };

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const handleRequestOtp = async () => {
    if (!validatePhone()) return;

    setIsSendingOtp(true);
    try {
      // TODO: Replace with actual API call → POST /auth/send-otp
      // const response = await apiClient.post(Endpoints.auth.sendOtp, {
      //   phone, purpose: 'LOGIN'
      // });
      // setMaskedPhone(response.data.maskedPhone);

      // Simulate API
      await new Promise((r) => setTimeout(r, 1200));
      const masked = 'XXXXXX' + phone.slice(-4);
      setMaskedPhone(masked);
      setOtpModalVisible(true);
      setOtpError('');
    } catch (err: any) {
      const code = err?.response?.data?.code;
      if (code === 'PHONE_NOT_REGISTERED') {
        setPhoneError('This number is not registered. Contact your branch.');
      } else if (code === 'TOO_MANY_OTP_REQUESTS') {
        setPhoneError('Too many requests. Please try again later.');
      } else {
        Alert.alert('Error', 'Unable to send OTP. Please try again.');
      }
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async (otp: string) => {
    setIsVerifyingOtp(true);
    setOtpError('');
    try {
      // TODO: Replace with actual API call → POST /auth/verify-otp
      // const response = await apiClient.post(Endpoints.auth.verifyOtp, {
      //   phone, otp, purpose: 'LOGIN'
      // });
      // store verificationToken if needed

      // Simulate API verification
      await new Promise((r) => setTimeout(r, 1200));

      // On success: close modal and go to MPIN login
      setOtpModalVisible(false);
      router.replace('/(auth)/mpin-login');
    } catch (err: any) {
      const code = err?.response?.data?.code;
      if (code === 'INVALID_OTP') {
        setOtpError('Invalid OTP. Please check and try again.');
      } else if (code === 'EXPIRED_OTP') {
        setOtpError('OTP has expired. Please request a new one.');
      } else if (code === 'TOO_MANY_ATTEMPTS') {
        setOtpError('Too many attempts. Please request a new OTP.');
      } else {
        setOtpError('Verification failed. Please try again.');
      }
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      setOtpError('');
      // TODO: Call POST /auth/send-otp again
      await new Promise((r) => setTimeout(r, 800));
      // Trigger OtpInputField reset via resetKey
      setResetKey((prev) => prev + 1);
    } catch {
      setOtpError('Failed to resend OTP. Please try again.');
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <AuthLayoutWrapper showBackButton={false}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardView}
        >
          {/* ── Welcome Section ─────────────────────────────────────── */}
          <View style={styles.welcomeSection}>
            <Text style={styles.welcomeTitle}>Welcome Back</Text>
            <Text style={styles.welcomeSubtitle}>
              Sign in to your AGS Jewellers account
            </Text>
          </View>

          {/* ── Gold divider ─────────────────────────────────────────── */}
          <View style={styles.divider} />

          {/* ── Section Label ────────────────────────────────────────── */}
          <View style={styles.sectionLabelRow}>
            <MaterialCommunityIcons
              name="cellphone"
              size={14}
              color={BRAND_RED}
            />
            <Text style={styles.sectionLabel}>MOBILE NUMBER</Text>
          </View>

          {/* ── Phone Input ──────────────────────────────────────────── */}
          <PhoneInputField
            value={phone}
            onChangeText={(text) => {
              setPhone(text.replace(/[^0-9]/g, ''));
              if (phoneError) setPhoneError('');
            }}
            placeholder="Enter 10-digit mobile number"
            error={phoneError}
            containerStyle={styles.phoneInput}
          />

          {/* ── Info row ─────────────────────────────────────────────── */}
          <View style={styles.infoRow}>
            <MaterialCommunityIcons
              name="information-outline"
              size={13}
              color="#AAAAAA"
            />
            <Text style={styles.infoText}>
              Use your registered number with AGS Jewellers
            </Text>
          </View>

          {/* ── Request OTP Button ───────────────────────────────────── */}
          <AuthButton
            label="Request OTP"
            onPress={handleRequestOtp}
            loading={isSendingOtp}
            disabled={phone.length !== 10 || isSendingOtp}
            iconName="shield-key-outline"
            style={styles.otpButton}
          />

          {/* ── Divider row ──────────────────────────────────────────── */}
          <View style={styles.orRow}>
            <View style={styles.orLine} />
            <Text style={styles.orText}>or</Text>
            <View style={styles.orLine} />
          </View>

          {/* ── New Member Row ───────────────────────────────────────── */}
          <View style={styles.newMemberRow}>
            <MaterialCommunityIcons
              name="account-plus-outline"
              size={16}
              color="#BBBBBB"
            />
            <Text style={styles.newMemberText}>
              New member?{' '}
              <Text
                style={styles.newMemberLink}
                onPress={() => router.push('/(auth)/signup')}
              >
                Register here
              </Text>
            </Text>
          </View>

          {/* ── Help row ─────────────────────────────────────────────── */}
          <View style={styles.helpRow}>
            <MaterialCommunityIcons
              name="store-outline"
              size={14}
              color="#BBBBBB"
            />
            <Text style={styles.helpText}>
              Visit your nearest AGS Jewellers showroom for account assistance
            </Text>
          </View>

          {/* ── Terms row ────────────────────────────────────────────── */}
          <Text style={styles.termsText}>
            By continuing, you agree to our{' '}
            <Text
              style={styles.termsLink}
              onPress={() => router.push('/static/terms')}
            >
              Terms of Service
            </Text>{' '}
            &{' '}
            <Text
              style={styles.termsLink}
              onPress={() => router.push('/static/privacy')}
            >
              Privacy Policy
            </Text>
          </Text>
        </KeyboardAvoidingView>
      </AuthLayoutWrapper>

      {/* ── OTP Verification Modal ───────────────────────────────────── */}
      <OtpVerifyModal
        visible={otpModalVisible}
        onClose={() => setOtpModalVisible(false)}
        maskedPhone={maskedPhone}
        onVerify={handleVerifyOtp}
        onResend={handleResendOtp}
        loading={isVerifyingOtp}
        error={otpError}
        resetKey={resetKey}
      />
    </>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
  },

  // ── Welcome ────────────────────────────────────────────────────────────────
  welcomeSection: {
    marginBottom: Spacing[4],
    marginTop: Spacing[2],
  },
  welcomeTitle: {
    fontFamily: FontFamily.displayBold,
    fontSize: FontSize['4xl'],
    fontWeight: FontWeight.bold,
    color: AuthTheme.headline,
    letterSpacing: -0.5,
    marginBottom: Spacing[1],
  },
  welcomeSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: AuthTheme.subtitle,
    lineHeight: 18,
  },

  // ── Divider ────────────────────────────────────────────────────────────────
  divider: {
    height: 2,
    width: 40,
    backgroundColor: BRAND_GOLD,
    borderRadius: 1,
    marginBottom: Spacing[5],
    opacity: 0.8,
  },

  // ── Section label ──────────────────────────────────────────────────────────
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[1.5],
    marginBottom: Spacing[2],
  },
  sectionLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: '#888888',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },

  // ── Phone ──────────────────────────────────────────────────────────────────
  phoneInput: {
    marginBottom: Spacing[2],
  },

  // ── Info ───────────────────────────────────────────────────────────────────
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[1.5],
    marginBottom: Spacing[5],
  },
  infoText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: '#AAAAAA',
    flex: 1,
    lineHeight: 16,
  },

  // ── Button ─────────────────────────────────────────────────────────────────
  otpButton: {
    marginBottom: Spacing[5],
  },

  // ── OR row ─────────────────────────────────────────────────────────────────
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[3],
    marginBottom: Spacing[4],
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#EEEEEE',
  },
  orText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: '#CCCCCC',
  },

  // ── New member ─────────────────────────────────────────────────────────────
  newMemberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing[1.5],
    marginBottom: Spacing[4],
  },
  newMemberText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: '#888888',
  },
  newMemberLink: {
    fontFamily: FontFamily.semiBold,
    color: BRAND_RED,
  },

  // ── Help ───────────────────────────────────────────────────────────────────
  helpRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing[1.5],
    backgroundColor: '#FFF8F0',
    borderWidth: 1,
    borderColor: 'rgba(227, 168, 44, 0.3)',
    borderRadius: Radius.md,
    paddingVertical: Spacing[2.5],
    paddingHorizontal: Spacing[3],
    marginBottom: Spacing[5],
  },
  helpText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: '#888888',
    flex: 1,
    lineHeight: 16,
  },

  // ── Terms ──────────────────────────────────────────────────────────────────
  termsText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: '#AAAAAA',
    textAlign: 'center',
    lineHeight: 16,
  },
  termsLink: {
    fontFamily: FontFamily.semiBold,
    color: BRAND_RED,
  },
});
