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
} from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { FontFamily, FontSize, FontWeight, Spacing, Radius } from '@/constants';
import { AuthTheme } from '@/constants/authTheme';
import { OtpInputField, OtpInputFieldRef } from './OtpInputField';
import { AuthButton } from './AuthButton';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const BRAND_RED = AuthTheme.red;
const BRAND_GOLD = AuthTheme.gold;
const RESEND_SECONDS = 60;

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
  const [otp, setOtp] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [canResend, setCanResend] = useState(false);
  const otpRef = useRef<OtpInputFieldRef>(null);
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Animation ──────────────────────────────────────────────────────────────

  useEffect(() => {
    if (visible) {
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
      setOtp('');
      otpRef.current?.clear();
      startTimer();
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [visible, startTimer]);

  // ── Reset on resetKey change ───────────────────────────────────────────────

  useEffect(() => {
    if (resetKey !== undefined) {
      setOtp('');
      otpRef.current?.clear();
      startTimer();
    }
  }, [resetKey]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleVerify = () => {
    if (otp.length === 6) {
      onVerify(otp);
    }
  };

  const handleResend = () => {
    if (!canResend) return;
    setOtp('');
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
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        {/* Backdrop */}
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>

        {/* Slide-up Sheet */}
        <Animated.View
          style={[
            styles.sheet,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          {/* Handle */}
          <View style={styles.handle} />

          {/* Close button */}
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Close OTP verification"
          >
            <MaterialCommunityIcons name="close" size={20} color="#999" />
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            {/* OTP icon badge */}
            <View style={styles.iconBadge}>
              <MaterialCommunityIcons name="shield-key-outline" size={32} color={BRAND_RED} />
            </View>

            <Text style={styles.title}>OTP Verification</Text>
            <Text style={styles.subtitle}>
              We've sent a 6-digit code to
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
              onChange={setOtp}
              onComplete={setOtp}
              error={error}
              disabled={loading}
            />
          </View>

          {/* Timer / Resend row */}
          <View style={styles.resendRow}>
            {canResend ? (
              <TouchableOpacity onPress={handleResend} accessibilityRole="button">
                <Text style={styles.resendActive}>
                  <MaterialCommunityIcons name="refresh" size={13} color={BRAND_RED} />
                  {' '}Resend OTP
                </Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.timerText}>
                Resend OTP in{' '}
                <Text style={styles.timerCount}>{timerText}</Text>
              </Text>
            )}
          </View>

          {/* Verify Button */}
          <AuthButton
            label="Verify OTP"
            onPress={handleVerify}
            loading={loading}
            disabled={otp.length < 6 || loading}
            iconName="shield-check-outline"
            style={styles.verifyBtn}
          />

          {/* Security note */}
          <View style={styles.securityNote}>
            <MaterialCommunityIcons name="lock-outline" size={12} color="#AAAAAA" />
            <Text style={styles.securityText}>
              Don't share this OTP with anyone. AGS will never ask for it.
            </Text>
          </View>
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
  keyboardAvoid: {
    flex: 1,
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    paddingHorizontal: Spacing[5],
    paddingBottom: Platform.OS === 'ios' ? 36 : Spacing[6],
    paddingTop: Spacing[2],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 20,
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
});

export default OtpVerifyModal;
