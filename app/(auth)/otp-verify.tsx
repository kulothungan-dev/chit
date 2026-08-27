/**
 * AGS Thangamaligai — Screen: OTP Verification
 *
 * Route: /(auth)/otp-verify
 *
 * Query params:
 *   phone        — full 10-digit number
 *   maskedPhone  — display string e.g. "XXXXXX7890"
 *   context      — "signup" | "forgot-mpin"
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams, Href } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';
import { AuthTheme } from '@/constants/authTheme';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/utils/i18n';
import { useAppSafeArea } from '@/hooks/useAppSafeArea';
import { useAuthStore } from '@/stores/authStore';
import { AppKeyboardAvoidingView } from '@/components/ui/AppKeyboardAvoidingView';
import { OtpInputField, OtpInputFieldRef } from '@/components/ui/OtpInputField';
import { AuthButton } from '@/components/ui/AuthButton';
import { showError } from '@/utils/toast';

const BRAND_RED      = AuthTheme.red;
const BRAND_GOLD     = AuthTheme.gold;
const RESEND_SECONDS = 60;
const MAX_ATTEMPTS   = 3;

export default function OtpVerifyScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();
  const { scrollBottom } = useAppSafeArea();

  const {
    phone       = '',
    maskedPhone = '******',
    context     = 'signup',
  } = useLocalSearchParams<{ phone: string; maskedPhone: string; context: string }>();

  const [otp, setOtp]           = useState('');
  const [otpError, setOtpError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [locked, setLocked]     = useState(false);
  const [loading, setLoading]   = useState(false);

  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [canResend, setCanResend]     = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const otpRef   = useRef<OtpInputFieldRef>(null);

  const startTimer = useCallback(() => {
    setSecondsLeft(RESEND_SECONDS);
    setCanResend(false);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    startTimer();
    const focusTimer = setTimeout(() => otpRef.current?.focus(), 300);
    return () => {
      clearTimeout(focusTimer);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [startTimer]);

  const timerText = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`;

  const triggerWrongOtp = useCallback((currentAttempts: number) => {
    const next      = currentAttempts + 1;
    const remaining = MAX_ATTEMPTS - next;
    if (next >= MAX_ATTEMPTS) {
      setLocked(true);
      setOtpError(t('tooManyAttempts'));
      showError(t('tooManyAttemptsToast'), t('fieldLockedTitle'));
    } else {
      const key = remaining === 2 ? 'incorrectOtpRemaining2' : 'incorrectOtpRemaining1';
      setOtpError(t(key as any));
      showError(t('incorrectOtpToast'), t('invalidOtpTitle'));
    }
    setAttempts(next);
    setOtp('');
    otpRef.current?.clear();
  }, [t]);

  const handleVerify = useCallback((codeToVerify?: string) => {
    const code = codeToVerify ?? otp;
    if (code.length !== 6 || locked || loading) return;
    setLoading(true);
    setOtpError('');
    // TODO: replace with real API call
    setTimeout(() => {
      setLoading(false);
      if (code === '000000') {
        triggerWrongOtp(attempts);
        return;
      }
      if (context === 'signup') {
        useAuthStore.getState().updateUser({ phone });
        router.replace('/(auth)/personal-details' as Href);
      } else {
        router.replace('/(auth)/create-mpin?mode=reset' as Href);
      }
    }, 1000);
  }, [otp, locked, loading, attempts, context, phone, router, triggerWrongOtp]);

  useEffect(() => {
    if (otp.length === 6 && !locked && !loading) {
      handleVerify(otp);
    }
  }, [otp, locked, loading, handleVerify]);

  const handleResend = () => {
    if (!canResend) return;
    setOtp('');
    setOtpError('');
    setAttempts(0);
    setLocked(false);
    otpRef.current?.clear();
    startTimer();
    // TODO: call resend-OTP API
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background.app }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background.app}
        translucent
      />

      <TouchableOpacity
        style={[styles.backBtn, { backgroundColor: colors.background.card }]}
        onPress={() => router.back()}
        activeOpacity={0.7}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <MaterialCommunityIcons name="arrow-left" size={22} color={BRAND_GOLD} />
      </TouchableOpacity>

      <AppKeyboardAvoidingView style={styles.flex}>
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottom + 24 }]}
          keyboardShouldPersistTaps="always"
          showsVerticalScrollIndicator={false}
        >
          <View style={[
            styles.iconBadge,
            isDark && { backgroundColor: 'rgba(200, 16, 46, 0.15)', borderColor: 'rgba(200, 16, 46, 0.3)' },
          ]}>
            <MaterialCommunityIcons name="shield-key-outline" size={36} color={BRAND_RED} />
          </View>

          <Text style={[styles.title, { color: colors.text.primary }]}>
            {t('otpVerification')}
          </Text>
          <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
            {t('sentCodeTo')}
          </Text>
          <Text style={styles.maskedPhone}>+91 {maskedPhone}</Text>

          <View style={styles.goldDivider} />

          <View style={styles.otpWrapper}>
            <OtpInputField
              ref={otpRef}
              length={6}
              autoFocus
              onChange={(val) => { if (!locked) { setOtpError(''); setOtp(val); } }}
              onComplete={(val) => {
                if (!locked) { setOtpError(''); setOtp(val); handleVerify(val); }
              }}
              error={otpError || undefined}
              disabled={locked || loading}
            />
          </View>

          {locked && (
            <View style={styles.lockedBanner}>
              <MaterialCommunityIcons name="lock-alert-outline" size={15} color="#D32F2F" />
              <Text style={styles.lockedText}>{t('otpFieldLocked')}</Text>
            </View>
          )}

          <View style={styles.resendRow}>
            {canResend ? (
              <TouchableOpacity onPress={handleResend} accessibilityRole="button">
                <Text style={styles.resendActive}>
                  {t('resendOtp')}
                </Text>
              </TouchableOpacity>
            ) : (
              <Text style={[styles.timerText, { color: colors.text.secondary }]}>
                {t('resendOtpIn')}{' '}
                <Text style={[styles.timerCount, { color: colors.text.primary }]}>{timerText}</Text>
              </Text>
            )}
          </View>

          <AuthButton
            label={t('verifyOtp')}
            onPress={() => handleVerify()}
            loading={loading}
            disabled={otp.length < 6 || loading || locked}
            iconName="shield-check-outline"
            style={styles.verifyBtn}
          />

          <View style={styles.securityNote}>
            <MaterialCommunityIcons name="lock-outline" size={12} color={colors.text.muted} />
            <Text style={[styles.securityText, { color: colors.text.muted }]}>
              {t('otpSecurityNote')}
            </Text>
          </View>
        </ScrollView>
      </AppKeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root:          { flex: 1 },
  flex:          { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing[6],
    paddingTop: Spacing[16],
  },
  backBtn: {
    position: 'absolute',
    top: 60,
    left: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF0F3',
    borderWidth: 2,
    borderColor: 'rgba(200, 16, 46, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[5],
    shadowColor: BRAND_RED,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
    textAlign: 'center',
    letterSpacing: -0.3,
    marginBottom: Spacing[2],
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    textAlign: 'center',
    marginBottom: Spacing[1],
  },
  maskedPhone: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: BRAND_RED,
    letterSpacing: 1,
    marginBottom: Spacing[5],
  },
  goldDivider: {
    height: 2,
    width: 44,
    borderRadius: 1,
    backgroundColor: BRAND_GOLD,
    marginBottom: Spacing[6],
    opacity: 0.8,
  },
  otpWrapper:   { width: '100%', marginBottom: Spacing[4] },
  lockedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
    backgroundColor: 'rgba(211,47,47,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(211,47,47,0.25)',
    borderRadius: Radius.sm,
    paddingVertical: Spacing[2],
    paddingHorizontal: Spacing[3],
    marginBottom: Spacing[3],
    width: '100%',
  },
  lockedText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: '#D32F2F',
    flex: 1,
    lineHeight: 16,
  },
  resendRow:   { alignItems: 'center', marginBottom: Spacing[6], minHeight: 24 },
  timerText:   { fontFamily: FontFamily.regular, fontSize: FontSize.sm },
  timerCount:  { fontFamily: FontFamily.bold },
  resendActive: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: BRAND_RED,
    letterSpacing: 0.2,
  },
  verifyBtn:    { width: '100%', marginBottom: Spacing[4] },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing[1],
  },
  securityText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    flex: 1,
    textAlign: 'center',
    lineHeight: 16,
  },
});
