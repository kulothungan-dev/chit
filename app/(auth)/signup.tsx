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
 *   <PhoneInputField /> — flag+91 input with gold focus border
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Href } from 'expo-router';

import { FontFamily, FontSize, Spacing } from '@/constants';
import { AuthFormHeader } from '@/components/ui/AuthFormHeader';
import { PhoneInputField } from '@/components/ui/PhoneInputField';
import { AuthButton } from '@/components/ui/AuthButton';
import { OtpVerifyModal } from '@/components/ui/OtpVerifyModal';

const GOLD      = '#C89B3C';
const GOLD_MUTE = 'rgba(200,155,60,0.55)'; // disabled button tint

export default function SignupScreen() {
  const router = useRouter();
  const phoneRef = useRef<TextInput>(null);

  const [phone, setPhone]     = useState('');
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  // OTP Modal states
  const [isOtpVisible, setIsOtpVisible] = useState(false);
  const [otpError, setOtpError]         = useState('');
  const [otpLoading, setOtpLoading]     = useState(false);
  const [otpResetKey, setOtpResetKey]   = useState(0);

  const isValid = phone.length === 10;

  const handleSendOtp = async () => {
    if (!isValid) {
      setError('Enter a valid 10-digit number to continue');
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
    setPhone(val);
    if (error) setError('');
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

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
          {/* ── Header ── */}
          <AuthFormHeader
            badge="GET STARTED"
            title={"Create your\nAGS account"}
            subtitle="Enter your mobile number to receive a verification code."
          />

          {/* ── Phone input ── */}
          <PhoneInputField
            label="MOBILE NUMBER"
            placeholder="98765 43210"
            value={phone}
            onChangeText={handleChange}
            ref={phoneRef}
            error={error}
          />

          {/* ── Helper text (always visible when no error) ── */}
          {!error && (
            <Text style={styles.helperText}>
              Enter a valid 10-digit number to continue
            </Text>
          )}

          {/* ── Send OTP button ── */}
          <AuthButton
            label="Send OTP"
            onPress={handleSendOtp}
            loading={loading}
            disabled={false}
            backgroundColor={isValid ? GOLD : GOLD_MUTE}
            shadowColor={isValid ? '#9B7520' : 'transparent'}
            style={styles.btn}
          />

          {/* ── Login link ── */}
          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity
              onPress={() => router.replace('/(auth)/login')}
              activeOpacity={0.7}
            >
              <Text style={styles.loginLink}>Login</Text>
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
    paddingTop: Spacing[10],
    paddingBottom: Spacing[8],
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
});
