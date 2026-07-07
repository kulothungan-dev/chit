/**
 * AGS Thangamaligai — Screen: Forgot MPIN
 *
 * Route: /(auth)/forgot-mpin
 */

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, KeyboardAvoidingView, Platform, Alert,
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

export default function ForgotMpinScreen() {
  const router = useRouter();
  const [phone, setPhone]               = useState('');
  const [phoneError, setPhoneError]     = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [otpVisible, setOtpVisible]     = useState(false);
  const [maskedPhone, setMaskedPhone]   = useState('');
  const [isVerifying, setIsVerifying]   = useState(false);
  const [otpError, setOtpError]         = useState('');
  const [resetKey, setResetKey]         = useState(0);

  const validate = () => {
    if (!phone || phone.length !== 10) {
      setPhoneError('Enter a valid 10-digit mobile number');
      return false;
    }
    setPhoneError('');
    return true;
  };

  const handleSendOtp = async () => {
    if (!validate()) return;
    setIsSendingOtp(true);
    try {
      await new Promise((r) => setTimeout(r, 1200));
      setMaskedPhone('XXXXXX' + phone.slice(-4));
      setOtpVisible(true);
      setOtpError('');
    } catch {
      Alert.alert('Error', 'Unable to send OTP. Please try again.');
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerify = async (otp: string) => {
    setIsVerifying(true);
    setOtpError('');
    try {
      await new Promise((r) => setTimeout(r, 1200));
      setOtpVisible(false);
      Alert.alert('OTP Verified', 'Set your new MPIN to continue.', [
        { text: 'OK', onPress: () => router.replace('/(auth)/login') },
      ]);
    } catch {
      setOtpError('Verification failed. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    try {
      await new Promise((r) => setTimeout(r, 800));
      setResetKey((k) => k + 1);
    } catch {
      setOtpError('Failed to resend OTP.');
    }
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <AuthLayoutWrapper showBackButton onBackPress={() => router.back()}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <View style={styles.welcomeSection}>
            <Text style={styles.title}>Reset MPIN</Text>
            <Text style={styles.subtitle}>Enter your registered mobile number to receive an OTP</Text>
          </View>
          <View style={styles.goldDivider} />
          <View style={styles.infoBadge}>
            <MaterialCommunityIcons name="lock-reset" size={18} color={BRAND_RED} />
            <Text style={styles.infoBadgeText}>After OTP verification you'll be prompted to set a new MPIN</Text>
          </View>
          <View style={styles.sectionLabelRow}>
            <MaterialCommunityIcons name="cellphone" size={14} color={BRAND_RED} />
            <Text style={styles.sectionLabel}>MOBILE NUMBER</Text>
          </View>
          <PhoneInputField
            value={phone}
            onChangeText={(t) => { setPhone(t.replace(/[^0-9]/g, '')); if (phoneError) setPhoneError(''); }}
            placeholder="Enter registered mobile number"
            error={phoneError}
            containerStyle={{ marginBottom: Spacing[5] }}
          />
          <AuthButton
            label="Send OTP"
            onPress={handleSendOtp}
            loading={isSendingOtp}
            disabled={phone.length !== 10 || isSendingOtp}
            iconName="shield-key-outline"
            style={{ marginBottom: Spacing[5] }}
          />
          <View style={styles.backRow}>
            <Text style={styles.backText}>
              Remember your MPIN?{' '}
              <Text style={styles.backLink} onPress={() => router.replace('/(auth)/mpin-login')}>
                Login here
              </Text>
            </Text>
          </View>
        </KeyboardAvoidingView>
      </AuthLayoutWrapper>
      <OtpVerifyModal
        visible={otpVisible}
        onClose={() => setOtpVisible(false)}
        maskedPhone={maskedPhone}
        onVerify={handleVerify}
        onResend={handleResend}
        loading={isVerifying}
        error={otpError}
        resetKey={resetKey}
      />
    </>
  );
}

const styles = StyleSheet.create({
  welcomeSection: { marginBottom: Spacing[4], marginTop: Spacing[2] },
  title: {
    fontFamily: FontFamily.displayBold,
    fontSize: FontSize['4xl'],
    fontWeight: FontWeight.bold,
    color: AuthTheme.headline,
    letterSpacing: -0.5,
    marginBottom: Spacing[1],
  },
  subtitle: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: AuthTheme.subtitle, lineHeight: 18 },
  goldDivider: { height: 2, width: 40, backgroundColor: BRAND_GOLD, borderRadius: 1, marginBottom: Spacing[5], opacity: 0.8 },
  infoBadge: {
    flexDirection: 'row', alignItems: 'flex-start', gap: Spacing[2],
    backgroundColor: '#FFF5F7', borderWidth: 1, borderColor: 'rgba(200, 16, 46, 0.15)',
    borderRadius: Radius.md, paddingVertical: Spacing[3], paddingHorizontal: Spacing[3], marginBottom: Spacing[5],
  },
  infoBadgeText: { fontFamily: FontFamily.regular, fontSize: FontSize.xs, color: '#888888', flex: 1, lineHeight: 16 },
  sectionLabelRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing[1.5], marginBottom: Spacing[2] },
  sectionLabel: { fontFamily: FontFamily.semiBold, fontSize: FontSize.xs, color: '#888888', letterSpacing: 1.2, textTransform: 'uppercase' },
  backRow: { alignItems: 'center', justifyContent: 'center' },
  backText: { fontFamily: FontFamily.regular, fontSize: FontSize.sm, color: '#888888' },
  backLink: { fontFamily: FontFamily.semiBold, color: BRAND_RED },
});
