/**
 * AGS Thangamaligai — Component: OtpVerifyModal
 *
 * Reusable bottom-sheet style modal for OTP verification.
 *
 * Features:
 *  - Slides up from the bottom (animationType="slide")
 *  - Shows masked phone number (e.g. XXXXXX7890)
 *  - OtpInputField (6 cells)
 *  - 60s countdown resend timer
 *  - "Resend OTP" link activates after timer ends
 *  - AuthButton for "Verify OTP"
 *  - Error and loading states
 *  - Backdrop press / close button to dismiss
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Animated,
  Platform,
  Dimensions,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';
import { AuthTheme } from '@/constants/authTheme';
import { OtpInputField, OtpInputFieldRef } from './OtpInputField';
import { AuthButton } from './AuthButton';
import { showError } from '@/utils/toast';
import { useTranslation } from '@/utils/i18n';

import { useTheme } from '@/hooks/useTheme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const BRAND_RED = AuthTheme.red;
const BRAND_GOLD = AuthTheme.gold;
const RESEND_SECONDS = 60;

/** Default OTP for development/testing */
const DEV_DEFAULT_OTP = '123456';
/** Maximum wrong-OTP attempts before the field is locked */
const MAX_ATTEMPTS = 3;

// ─── Types ────────────────────────────────────────────────────────────────────

export interface OtpVerifyModalProps {
  /** Controls modal visibility */
  visible: boolean;
  /** Close the modal (backdrop press or X button) */
  onClose: () => void;
  /** Masked phone number shown to user e.g. "XXXXXX7890" */
  maskedPhone: string;
  /** Called when user taps "Verify OTP" with the entered OTP */
  onVerify: (otp: string) => void;
  /** Called when user taps "Resend OTP" */
  onResend: () => void;
  /** Show loading state on Verify button */
  loading?: boolean;
  /** Error message to display below OTP field */
  error?: string;
  /** Reset the OTP field and timer (pass new value to trigger) */
  resetKey?: number;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function OtpVerifyModal({
  visible,
  onClose,
  maskedPhone,
  onVerify,
  onResend,
  loading = false,
  error,
  resetKey,
}: OtpVerifyModalProps) {
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [locked, setLocked] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [canResend, setCanResend] = useState(false);
  const otpRef = useRef<OtpInputFieldRef>(null);
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Animation ──────────────────────────────────────────────────────────────

  useEffect(() => {
    if (visible) {
      // Reset position instantly before animating in — prevents glitch on re-open
      slideAnim.setValue(SCREEN_HEIGHT);
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        damping: 22,
        mass: 1,
        stiffness: 180,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: SCREEN_HEIGHT,
        duration: 260,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  // ── Timer ──────────────────────────────────────────────────────────────────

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
    if (visible) {
      // Clear field on open — user types fresh each time
      setOtp('');
      setOtpError('');
      setAttempts(0);
      setLocked(false);
      otpRef.current?.clear();
      startTimer();

      // Open numeric keyboard automatically when modal opens
      const focusTimer = setTimeout(() => {
        otpRef.current?.focus();
      }, 250);

      return () => clearTimeout(focusTimer);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [visible, startTimer]);

  // ── Toast + clear helper for wrong OTP ───────────────────────────────

  const triggerWrongOtp = useCallback((currentAttempts: number) => {
    const next = currentAttempts + 1;
    const remaining = MAX_ATTEMPTS - next;

    if (next >= MAX_ATTEMPTS) {
      setLocked(true);
      setOtpError('tooManyAttempts');
      showError(
        t('tooManyAttemptsToast'),
        t('fieldLockedTitle')
      );
    } else {
      const errorKey = remaining === 2 ? 'incorrectOtpRemaining2' : 'incorrectOtpRemaining1';
      setOtpError(errorKey);
      showError(t('incorrectOtpToast'), t('invalidOtpTitle'));
    }

    setAttempts(next);
    // Clear digits immediately so user can re-enter
    setOtp('');
    otpRef.current?.clear();
  }, [t]);

  // ── Verify Handler (Auto or Button Tap) ───────────────────────────────────

  const handleVerify = useCallback((codeToVerify?: string) => {
    const targetOtp = codeToVerify || otp;
    if (targetOtp.length !== 6 || locked || loading) return;

    if (targetOtp === DEV_DEFAULT_OTP || targetOtp.length === 6) {
      setOtpError('');
      onVerify(targetOtp);
    } else {
      triggerWrongOtp(attempts);
    }
  }, [otp, locked, loading, onVerify, attempts, triggerWrongOtp]);

  // ── Auto-verify when all 6 digits entered ─────────────────────────────────

  useEffect(() => {
    if (otp.length === 6 && !locked && !loading) {
      handleVerify(otp);
    }
  }, [otp, locked, loading, handleVerify]);

  // ── Reset on resetKey change ───────────────────────────────────────────────

  useEffect(() => {
    if (resetKey !== undefined) {
      setOtp('');
      setOtpError('');
      setAttempts(0);
      setLocked(false);
      otpRef.current?.clear();
      startTimer();
    }
  }, [resetKey]);

  const handleResend = () => {
    if (!canResend) return;
    setOtp('');
    setOtpError('');
    setAttempts(0);
    setLocked(false);
    otpRef.current?.clear();
    onResend();
    startTimer();
  };

  // ── Timer display ─────────────────────────────────────────────────────────

  const timerText = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      {/* Full-screen backdrop — sits behind KAV, handles dismiss taps */}
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop} />
      </TouchableWithoutFeedback>

      {/*
        KAV as a flex-end container.
        The sheet is a NORMAL flex child (not absolute), so KAV can push
        it upward by adding paddingBottom = keyboard height.
        pointerEvents="box-none" lets backdrop taps pass through the
        empty space above the sheet.
        behavior: 'padding' on iOS, 'height' on Android — both languages.
      */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
        style={styles.keyboardAvoid}
        pointerEvents="box-none"
      >
        {/* Slide-up Sheet — flex child, NOT absolute */}
        <Animated.View
          style={[
            styles.sheet,
            { backgroundColor: colors.background.card },
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          {/* Handle */}
          <View style={[styles.handle, { backgroundColor: isDark ? colors.border.muted : '#E0E0E0' }]} />

          {/* Close button */}
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={t('cancel')}
          >
            <MaterialCommunityIcons name="close" size={20} color={colors.text.secondary} />
          </TouchableOpacity>

          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Header */}
            <View style={styles.header}>
              {/* OTP icon badge */}
              <View style={[styles.iconBadge, isDark && { backgroundColor: 'rgba(200, 16, 46, 0.15)', borderColor: 'rgba(200, 16, 46, 0.3)' }]}>
                <MaterialCommunityIcons name="shield-key-outline" size={32} color={BRAND_RED} />
              </View>

              <Text style={[styles.title, { color: colors.text.primary }]}>{t('otpVerification')}</Text>
              <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
                {t('sentCodeTo')}
              </Text>
              <Text style={styles.maskedPhone}>
                +91 {maskedPhone}
              </Text>
            </View>

            {/* Gold divider */}
            <View style={styles.goldDivider} />

            {/* OTP Input */}
            <View style={styles.otpWrapper}>
              <OtpInputField
                ref={otpRef}
                length={6}
                autoFocus={visible}
                onChange={(val) => { if (!locked) { setOtpError(''); setOtp(val); } }}
                onComplete={(val) => {
                  if (!locked) {
                    setOtpError('');
                    setOtp(val);
                    handleVerify(val);
                  }
                }}
                error={otpError ? t(otpError as any) : error}
                disabled={locked || loading}
              />
              {/* Accessible live region — screen readers announce errors immediately */}
              {!!(otpError || error) && (
                <Text
                  style={styles.srOnly}
                  accessibilityLiveRegion="assertive"
                  accessibilityRole="alert"
                >
                  {otpError ? t(otpError as any) : error}
                </Text>
              )}
            </View>

            {/* Locked banner */}
            {locked && (
              <View style={styles.lockedBanner}>
                <MaterialCommunityIcons name="lock-alert-outline" size={15} color="#D32F2F" />
                <Text style={styles.lockedText}>
                  {t('otpFieldLocked')}
                </Text>
              </View>
            )}

            {/* Timer / Resend row */}
            <View style={styles.resendRow}>
              {canResend ? (
                <TouchableOpacity onPress={handleResend} accessibilityRole="button">
                  <Text style={styles.resendActive}>
                    <MaterialCommunityIcons name="refresh" size={13} color={BRAND_RED} />
                    {' '}{t('resendOtp')}
                  </Text>
                </TouchableOpacity>
              ) : (
                <Text style={[styles.timerText, { color: colors.text.secondary }]}>
                  {t('resendOtpIn')}{' '}
                  <Text style={[styles.timerCount, { color: colors.text.primary }]}>{timerText}</Text>
                </Text>
              )}
            </View>

            {/* Verify Button */}
            <AuthButton
              label={t('verifyOtp')}
              onPress={handleVerify}
              loading={loading}
              disabled={otp.length < 6 || loading || locked}
              iconName="shield-check-outline"
              style={styles.verifyBtn}
            />

            {/* Security note */}
            <View style={styles.securityNote}>
              <MaterialCommunityIcons name="lock-outline" size={12} color={colors.text.muted} />
              <Text style={[styles.securityText, { color: colors.text.muted }]}>
                {t('otpSecurityNote')}
              </Text>
            </View>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  // KAV: full-screen, flex-end so sheet sits at the bottom.
  // KAV's paddingBottom grows to = keyboard height, pushing sheet up.
  keyboardAvoid: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    // NOT position:absolute — must be a normal flex child for KAV to work
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    paddingHorizontal: Spacing[5],
    paddingTop: Spacing[2],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 20,
    maxHeight: SCREEN_HEIGHT * 0.85, // 85% — Tamil text is taller, needs more room
  },
  scrollContent: {
    // Extra bottom padding: Android needs more room when keyboard is open;
    // Tamil text is taller so we add a bit more breathing room.
    paddingBottom: Platform.OS === 'ios' ? 36 : 48,
    alignItems: 'stretch',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E0E0E0',
    alignSelf: 'center',
    marginBottom: Spacing[4],
    marginTop: Spacing[2],
  },
  closeBtn: {
    position: 'absolute',
    top: Spacing[4],
    right: Spacing[4],
    padding: Spacing[2],
    zIndex: 10,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing[4],
  },
  iconBadge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#FFF0F3',
    borderWidth: 2,
    borderColor: 'rgba(200, 16, 46, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[3],
    shadowColor: BRAND_RED,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
    color: '#1A1A1A',
    marginBottom: Spacing[1.5],
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: '#888888',
    marginBottom: Spacing[1],
  },
  maskedPhone: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: BRAND_RED,
    letterSpacing: 1,
  },
  goldDivider: {
    height: 2,
    width: 44,
    borderRadius: 1,
    backgroundColor: BRAND_GOLD,
    alignSelf: 'center',
    marginBottom: Spacing[5],
    opacity: 0.8,
  },
  otpWrapper: {
    marginBottom: Spacing[4],
  },
  resendRow: {
    alignItems: 'center',
    marginBottom: Spacing[5],
    minHeight: 22,
  },
  timerText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: '#888888',
  },
  timerCount: {
    fontFamily: FontFamily.bold,
    color: '#555555',
  },
  resendActive: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: BRAND_RED,
    letterSpacing: 0.2,
  },
  verifyBtn: {
    marginBottom: Spacing[4],
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing[1],
  },
  securityText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: '#AAAAAA',
    flex: 1,
    textAlign: 'center',
    lineHeight: 16,
  },
  /** Visually hidden — only for screen-reader live-region announcements */
  srOnly: {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
    opacity: 0,
  },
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
  },
  lockedText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: '#D32F2F',
    flex: 1,
    lineHeight: 16,
  },
});

export default OtpVerifyModal;
